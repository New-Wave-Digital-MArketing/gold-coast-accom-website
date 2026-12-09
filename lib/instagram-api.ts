import { timingSafeEqual } from "node:crypto";

// Hosts the Instagram media API actually returns for media_url and thumbnail_url:
// regional edges such as scontent-sjc6-1.cdninstagram.com, and Meta's shared CDN
// (*.fbcdn.net, including *.fna.fbcdn.net). Keep these in step with
// instagramImageRemotePatterns, which next/image uses to resize the same URLs.
const INSTAGRAM_CDN_SUFFIXES = [".cdninstagram.com", ".fbcdn.net"] as const;

export const instagramImageRemotePatterns = [
  { protocol: "https" as const, hostname: "*.cdninstagram.com" },
  { protocol: "https" as const, hostname: "*.fbcdn.net" },
];

export function isInstagramCdnHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return INSTAGRAM_CDN_SUFFIXES.some((suffix) => host.length > suffix.length && host.endsWith(suffix));
}

export type InstagramTile = {
  id: string;
  caption?: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  permalink: string;
  src: string;
};

type RawPost = {
  id?: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
};

const MEDIA_ENDPOINT = "https://graph.instagram.com/me/media";
const TILE_COUNT = 6;

// Graph accepts the token as a bearer header. Sending it there keeps it out of
// the URL, the Next fetch cache key and access logs. The published refresh sample
// still puts access_token in the query string; this read does not.
export async function fetchInstagramPosts(token: string, fetchImpl: typeof fetch = fetch): Promise<InstagramTile[]> {
  const url = new URL(MEDIA_ENDPOINT);
  url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink");
  url.searchParams.set("limit", String(TILE_COUNT * 2));
  let response: Response;
  try {
    response = await fetchImpl(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 3600, tags: ["instagram"] },
    });
  } catch {
    console.error("Instagram feed request failed: network error");
    return [];
  }
  if (!response.ok) {
    const detail = await instagramErrorDetail(response);
    console.error(`Instagram feed request failed: HTTP ${response.status}${detail}`);
    return [];
  }
  let payload: { data?: RawPost[] };
  try {
    payload = (await response.json()) as { data?: RawPost[] };
  } catch {
    console.error(`Instagram feed request failed: HTTP ${response.status} unreadable body`);
    return [];
  }
  const tiles: InstagramTile[] = [];
  for (const post of payload.data ?? []) {
    if (tiles.length >= TILE_COUNT) break;
    const tile = toTile(post);
    if (tile) tiles.push(tile);
  }
  return tiles;
}

async function instagramErrorDetail(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || !("error" in body)) return "";
    const error = (body as { error?: { type?: unknown; code?: unknown } }).error;
    if (!error) return "";
    const type = typeof error.type === "string" && /^[A-Za-z0-9_]{1,40}$/.test(error.type) ? error.type : "";
    const code = typeof error.code === "number" && Number.isFinite(error.code) ? String(error.code) : "";
    if (type && code) return ` ${type} ${code}`;
    if (type) return ` ${type}`;
    if (code) return ` code ${code}`;
    return "";
  } catch {
    return "";
  }
}

function toTile(post: RawPost): InstagramTile | undefined {
  if (!post.id || !post.permalink) return undefined;
  const mediaType = post.media_type === "VIDEO" || post.media_type === "CAROUSEL_ALBUM" ? post.media_type : "IMAGE";
  const raw = mediaType === "VIDEO" ? post.thumbnail_url ?? post.media_url : post.media_url;
  const src = allowedImageUrl(raw);
  if (!src) return undefined;
  return { id: post.id, caption: post.caption, mediaType, permalink: post.permalink, src };
}

function allowedImageUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" || !isInstagramCdnHost(url.hostname)) {
    if (url.protocol === "https:" || url.protocol === "http:") {
      console.error(`Instagram feed image host is not allowed: ${url.hostname}`);
    }
    return undefined;
  }
  return raw;
}

export const INSTAGRAM_TOKEN_WARNING_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export type InstagramTokenReport = {
  level: "ok" | "soon" | "expired" | "unset" | "invalid";
  message?: string;
};

// There is no Blob, KV or Edge Config store in this project, so a refreshed token
// cannot be saved. The cron warns from INSTAGRAM_TOKEN_EXPIRES_AT instead.
// Callers must not pass the token into this function or its message.
export function describeInstagramToken(expiresAt: string | undefined, now: Date): InstagramTokenReport {
  if (!expiresAt?.trim()) {
    return {
      level: "unset",
      message: "Instagram token expiry is not set. Set INSTAGRAM_TOKEN_EXPIRES_AT to a UTC ISO date about 60 days after the token was issued. Refresh steps are in HANDOVER.md.",
    };
  }
  const expiry = new Date(expiresAt);
  if (Number.isNaN(expiry.getTime())) {
    return {
      level: "invalid",
      message: "INSTAGRAM_TOKEN_EXPIRES_AT is not a valid date. Set a UTC ISO date. Refresh steps are in HANDOVER.md.",
    };
  }
  const ms = expiry.getTime() - now.getTime();
  if (ms < 0) {
    const daysAgo = Math.max(1, Math.ceil(-ms / DAY_MS));
    return {
      level: "expired",
      message: `Instagram token expired ${daysAgo} day${daysAgo === 1 ? "" : "s"} ago. The feed stays hidden until the token is refreshed. See HANDOVER.md.`,
    };
  }
  const daysLeft = Math.ceil(ms / DAY_MS);
  if (daysLeft <= INSTAGRAM_TOKEN_WARNING_DAYS) {
    const when = daysLeft <= 1 ? "today" : `in ${daysLeft} days`;
    return {
      level: "soon",
      message: `Instagram token expires ${when}. Refresh it before it lapses or the feed will hide. See HANDOVER.md.`,
    };
  }
  return { level: "ok" };
}

// Names the missing settings. The messages never include the secret or the token.
export function instagramCronMissingConfig(env: { cronSecret?: string; expiresAt?: string }): string[] {
  const messages: string[] = [];
  if (!env.cronSecret?.trim()) {
    messages.push("Instagram token cron: CRON_SECRET is not set. The daily check returns 401 until it is set in Vercel. See HANDOVER.md.");
  }
  if (!env.expiresAt?.trim()) {
    messages.push("Instagram token cron: INSTAGRAM_TOKEN_EXPIRES_AT is not set. The daily check cannot warn before the 60-day token lapses. See HANDOVER.md.");
  }
  return messages;
}

export function cronAuthorized(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization) return false;
  const expected = `Bearer ${secret}`;
  const given = Buffer.from(authorization);
  const want = Buffer.from(expected);
  if (given.length !== want.length) return false;
  return timingSafeEqual(given, want);
}
