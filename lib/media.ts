// Hosted MP4s stay at or under 5 MB. The homepage hero is already 3.8 MB, so a
// second file near the old 15 MB note would dominate the page once footage is added.
export const HOSTED_VIDEO_MAX_BYTES = 5 * 1024 * 1024;

// Posters are WebP and under 100 KB. They are lazy-loaded, and a heavy poster
// still costs the guest as soon as the section scrolls into view.
export const POSTER_MAX_BYTES = 100 * 1024;

// Video sources for location, experience and property pages.
// Only add real footage that Gold Coast Accom owns or has permission to use,
// and record where it came from in the comment next to each entry.
//
// Hosted files (kind: "file"):
// - H.264 MP4 in public/ or a Vercel Blob URL, at or under 5 MB (HOSTED_VIDEO_MAX_BYTES).
// - poster: WebP, under 100 KB (POSTER_MAX_BYTES). The player does not request it until
//   the frame is in view. npm run dev and npm run build run scripts/check-hosted-media.ts
//   and reject local files over these limits.
// - Footage with spoken words sets speech: true and a WebVTT captions file.
//   Silent or music-only footage leaves speech unset and may omit captions.
type HostedVideo = { kind: "file"; title: string; src: string; poster: string };

export type VideoSource =
  | (HostedVideo & { speech: true; captions: string })
  | (HostedVideo & { speech?: false; captions?: string })
  // The 11-character YouTube video ID, e.g. "dQw4w9WgXcQ".
  | { kind: "youtube"; title: string; id: string }
  // Reel or post shortcode from its URL, e.g. instagram.com/reel/<shortcode>/.
  // poster is required so the facade is not only a gradient and the words "Play Reel".
  // Use the same WebP poster budget as hosted video.
  | { kind: "instagram"; title: string; shortcode: string; poster: string };

export type MediaFeature = {
  label: string;
  title: string;
  copy?: string;
  video: VideoSource;
};

// Video sections keyed by page path, e.g. "/locations/palm-beach". Empty until footage
// is supplied: a page without an entry shows no video section.
// Example entry:
// "/locations/palm-beach": { label: "See Palm Beach", title: "A morning in Palm Beach.",
//   video: { kind: "youtube", title: "Palm Beach morning", id: "VIDEO_ID" } },
export const pageMedia: Record<string, MediaFeature | undefined> = {};

export const INSTAGRAM_HANDLE = "goldcoastaccom";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
