// Video sources for location, experience and property pages.
// Only add real footage that Gold Coast Accom owns or has permission to use,
// and record where it came from in the comment next to each entry.
export type VideoSource =
  // A file we host: in public/ (e.g. "/assets/videos/palm-beach.mp4") or a Vercel Blob URL.
  // Keep it short and compressed (H.264 MP4, ideally under 15 MB) and always supply a poster image.
  | { kind: "file"; title: string; src: string; poster: string; captions?: string }
  // The 11-character YouTube video ID, e.g. "dQw4w9WgXcQ".
  | { kind: "youtube"; title: string; id: string }
  // The Reel or post shortcode from its URL, e.g. instagram.com/reel/<shortcode>/.
  | { kind: "instagram"; title: string; shortcode: string; poster?: string };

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
