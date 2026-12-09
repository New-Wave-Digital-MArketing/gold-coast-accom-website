import assert from "node:assert/strict";
import test from "node:test";
import {
  cronAuthorized,
  describeInstagramToken,
  instagramCronMissingConfig,
  fetchInstagramPosts,
  INSTAGRAM_TOKEN_WARNING_DAYS,
  instagramImageRemotePatterns,
  isInstagramCdnHost,
} from "./instagram-api.ts";

const TOKEN = "test-token";
const CDN = "https://scontent-syd2-1.cdninstagram.com/v/t51.82787-15/photo.jpg?oe=abc";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

test("media read sends the token in a header and not the query", async () => {
  let seen = "";
  let authorization: string | null = null;
  const fetchImpl: typeof fetch = async (input, init) => {
    seen = String(input);
    authorization = new Headers(init?.headers).get("authorization");
    return jsonResponse({
      data: [{ id: "1", media_type: "IMAGE", media_url: CDN, permalink: "https://www.instagram.com/p/abc/" }],
    });
  };
  const posts = await fetchInstagramPosts(TOKEN, fetchImpl);
  assert.equal(posts.length, 1);
  assert.equal(posts[0].src, CDN);
  assert.equal(authorization, `Bearer ${TOKEN}`);
  assert.equal(seen.includes("access_token"), false);
  assert.equal(seen.includes(TOKEN), false);
});

test("a failed Instagram response is logged by status and the feed is empty", async () => {
  const logs: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { logs.push(args.map(String).join(" ")); };
  try {
    const fetchImpl: typeof fetch = async () => jsonResponse({
      error: { type: "OAuthException", code: 190, message: `bad ${TOKEN}` },
    }, 401);
    const posts = await fetchInstagramPosts(TOKEN, fetchImpl);
    assert.deepEqual(posts, []);
  } finally {
    console.error = original;
  }
  assert.equal(logs.length, 1);
  assert.match(logs[0], /HTTP 401/);
  assert.match(logs[0], /OAuthException 190/);
  assert.equal(logs[0].includes(TOKEN), false);
});

test("a network failure is logged without the token and the feed is empty", async () => {
  const logs: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { logs.push(args.map(String).join(" ")); };
  try {
    const fetchImpl: typeof fetch = async () => { throw new Error(`connect ${TOKEN}`); };
    const posts = await fetchInstagramPosts(TOKEN, fetchImpl);
    assert.deepEqual(posts, []);
  } finally {
    console.error = original;
  }
  assert.deepEqual(logs, ["Instagram feed request failed: network error"]);
});

test("video tiles use the thumbnail and unknown hosts are dropped", async () => {
  const logs: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { logs.push(args.map(String).join(" ")); };
  const thumb = "https://instagram.fsyd1-1.fna.fbcdn.net/v/t51/thumb.jpg";
  try {
    const fetchImpl: typeof fetch = async () => jsonResponse({
      data: [
        { id: "v", media_type: "VIDEO", media_url: CDN, thumbnail_url: thumb, permalink: "https://www.instagram.com/reel/v/" },
        { id: "bad", media_type: "IMAGE", media_url: "https://evil.example/pic.jpg", permalink: "https://www.instagram.com/p/bad/" },
        { id: "ok", media_type: "IMAGE", media_url: CDN, permalink: "https://www.instagram.com/p/ok/", caption: "Morning\n#goldcoast" },
      ],
    });
    const posts = await fetchInstagramPosts(TOKEN, fetchImpl);
    assert.equal(posts.length, 2);
    assert.equal(posts[0].src, thumb);
    assert.equal(posts[0].mediaType, "VIDEO");
    assert.equal(posts[1].caption, "Morning\n#goldcoast");
  } finally {
    console.error = original;
  }
  assert.deepEqual(logs, ["Instagram feed image host is not allowed: evil.example"]);
});

test("cdn host check matches the next/image patterns", () => {
  const samples = [
    ["scontent-sjc6-1.cdninstagram.com", true],
    ["scontent.cdninstagram.com", true],
    ["instagram.fsyd1-1.fna.fbcdn.net", true],
    ["video.xx.fbcdn.net", true],
    ["cdninstagram.com", false],
    ["fbcdn.net", false],
    ["cdninstagram.com.evil.com", false],
    ["notcdninstagram.com", false],
    ["evil.com", false],
  ] as const;
  for (const [host, allowed] of samples) {
    assert.equal(isInstagramCdnHost(host), allowed, host);
    const patternAllowed = instagramImageRemotePatterns.some((pattern) => {
      const suffix = pattern.hostname.slice(1);
      return host.length > suffix.length && host.endsWith(suffix);
    });
    assert.equal(patternAllowed, allowed, host);
  }
});

test("token warning stays inside 14 days and never needs the token", () => {
  const now = new Date("2026-06-01T00:00:00Z");
  assert.equal(describeInstagramToken(undefined, now).level, "unset");
  assert.equal(describeInstagramToken("not-a-date", now).level, "invalid");
  assert.equal(describeInstagramToken("2026-07-01T00:00:00Z", now).level, "ok");
  const soon = describeInstagramToken("2026-06-15T00:00:00Z", now);
  assert.equal(soon.level, "soon");
  assert.match(soon.message ?? "", new RegExp(`${INSTAGRAM_TOKEN_WARNING_DAYS} days`));
  assert.match(describeInstagramToken("2026-06-01T12:00:00Z", now).message ?? "", /expires today/);
  const expired = describeInstagramToken("2026-05-01T00:00:00Z", now);
  assert.equal(expired.level, "expired");
  for (const report of [describeInstagramToken(undefined, now), soon, expired, describeInstagramToken("nope", now)]) {
    assert.equal((report.message ?? "").includes(TOKEN), false);
    assert.equal((report.message ?? "").includes("access_token"), false);
  }
});

test("missing cron settings are logged by name and not by value", () => {
  const secret = "not-a-real-secret";
  const missing = instagramCronMissingConfig({ cronSecret: "", expiresAt: "  " });
  assert.equal(missing.length, 2);
  assert.match(missing[0], /CRON_SECRET is not set/);
  assert.match(missing[1], /INSTAGRAM_TOKEN_EXPIRES_AT is not set/);
  const expiryOnly = instagramCronMissingConfig({ cronSecret: secret, expiresAt: undefined });
  assert.equal(expiryOnly.length, 1);
  assert.equal(expiryOnly[0].includes(secret), false);
  assert.deepEqual(instagramCronMissingConfig({ cronSecret: secret, expiresAt: "2026-08-01T00:00:00Z" }), []);
});

test("cron authorization compares the bearer secret", () => {
  assert.equal(cronAuthorized(null, undefined), false);
  assert.equal(cronAuthorized("Bearer secret", undefined), false);
  assert.equal(cronAuthorized(null, "secret"), false);
  assert.equal(cronAuthorized("Bearer other", "secret"), false);
  assert.equal(cronAuthorized("Bearer secret", "secret"), true);
});
