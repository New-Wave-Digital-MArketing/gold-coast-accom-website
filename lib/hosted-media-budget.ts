import fs from "node:fs";
import path from "node:path";

type BudgetLimits = { videoMax: number; posterMax: number };

type BudgetVideo =
  | { kind: "file"; src: string; poster: string; speech?: boolean; captions?: string }
  | { kind: "instagram"; poster?: string }
  | { kind: "youtube" };

export function hostedMediaBudgetErrors(
  media: Record<string, { video: BudgetVideo } | undefined>,
  publicDir: string,
  limits: BudgetLimits,
): string[] {
  const errors: string[] = [];
  for (const [page, feature] of Object.entries(media)) {
    if (!feature) continue;
    const video = feature.video;
    if (video.kind === "file") {
      checkPoster(page, video.poster, publicDir, limits, errors);
      checkFile(page, "video", video.src, publicDir, limits.videoMax, ".mp4", "an H.264 MP4 at or under 5 MB", errors);
      if (video.speech && !video.captions) {
        errors.push(`${page}: footage with speech needs a WebVTT captions file`);
      }
      if (video.captions) {
        checkFile(page, "captions", video.captions, publicDir, Number.POSITIVE_INFINITY, ".vtt", "a WebVTT (.vtt) file", errors);
      }
    } else if (video.kind === "instagram" && video.poster) {
      checkPoster(page, video.poster, publicDir, limits, errors);
    }
  }
  return errors;
}

function checkPoster(page: string, poster: string, publicDir: string, limits: BudgetLimits, errors: string[]): void {
  const bare = stripQuery(poster);
  if (!bare.toLowerCase().endsWith(".webp")) {
    errors.push(`${page}: poster must be a WebP image under 100 KB (${poster})`);
  }
  checkFile(page, "poster", poster, publicDir, limits.posterMax, ".webp", "a WebP image under 100 KB", errors, false);
}

function checkFile(
  page: string,
  label: string,
  urlPath: string,
  publicDir: string,
  maxBytes: number,
  extension: string,
  expectation: string,
  errors: string[],
  checkExtension = true,
): void {
  const bare = stripQuery(urlPath);
  if (checkExtension && !bare.toLowerCase().endsWith(extension)) {
    errors.push(`${page}: ${label} must be ${expectation} (${urlPath})`);
  }
  const file = localPublicFile(publicDir, urlPath);
  if (!file) return;
  if (!fs.existsSync(file)) {
    errors.push(`${page}: ${label} was not found in public (${urlPath})`);
    return;
  }
  const size = fs.statSync(file).size;
  if (size > maxBytes) {
    errors.push(`${page}: ${label} is ${size} bytes; keep it ${expectation}`);
  }
}

function stripQuery(urlPath: string): string {
  return urlPath.split("?")[0].split("#")[0];
}

export function localPublicFile(publicDir: string, urlPath: string): string | null {
  if (!urlPath.startsWith("/") || urlPath.startsWith("//")) return null;
  let pathname: string;
  try {
    pathname = decodeURIComponent(stripQuery(urlPath));
  } catch {
    return null;
  }
  if (!pathname.startsWith("/") || pathname.includes("\0")) return null;
  const relative = pathname.replace(/^\/+/, "");
  if (!relative || relative.split("/").some((part) => part === "" || part === "." || part === "..")) return null;
  const root = path.resolve(publicDir);
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}
