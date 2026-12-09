import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { hostedMediaBudgetErrors } from "./hosted-media-budget.ts";
import { HOSTED_VIDEO_MAX_BYTES, POSTER_MAX_BYTES } from "./media.ts";

const limits = { videoMax: HOSTED_VIDEO_MAX_BYTES, posterMax: POSTER_MAX_BYTES };

function withPublic(run: (dir: string) => void) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gca-media-"));
  try {
    run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("local webp poster and short mp4 pass", () => {
  withPublic((dir) => {
    fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
    fs.writeFileSync(path.join(dir, "assets", "poster.webp"), Buffer.alloc(32));
    fs.writeFileSync(path.join(dir, "assets", "clip.mp4"), Buffer.alloc(32));
    fs.writeFileSync(path.join(dir, "assets", "speech.vtt"), "WEBVTT\n");
    const errors = hostedMediaBudgetErrors({
      "/locations/palm-beach": {
        video: { kind: "file", src: "/assets/clip.mp4", poster: "/assets/poster.webp", speech: true, captions: "/assets/speech.vtt" },
      },
    }, dir, limits);
    assert.deepEqual(errors, []);
  });
});

test("jpg posters, oversized files and speech without captions fail", () => {
  withPublic((dir) => {
    fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
    const poster = path.join(dir, "assets", "big.webp");
    fs.writeFileSync(poster, Buffer.alloc(1));
    fs.truncateSync(poster, POSTER_MAX_BYTES + 1);
    const video = path.join(dir, "assets", "big.mp4");
    fs.writeFileSync(video, Buffer.alloc(1));
    fs.truncateSync(video, HOSTED_VIDEO_MAX_BYTES + 1);
    const errors = hostedMediaBudgetErrors({
      "/a": { video: { kind: "file", src: "/assets/big.mp4", poster: "/assets/cover.jpg" } },
      "/b": { video: { kind: "file", src: "/assets/big.mp4", poster: "/assets/big.webp", speech: true } },
      "/c": { video: { kind: "instagram", poster: "/assets/reel.png" } },
      "/d": { video: { kind: "youtube" } },
    }, dir, limits);
    assert.ok(errors.some((error) => error.includes("/a") && error.includes("WebP")));
    assert.ok(errors.some((error) => error.includes("/b") && error.includes("poster") && error.includes(String(POSTER_MAX_BYTES + 1))));
    assert.ok(errors.some((error) => error.includes("/b") && error.includes("video")));
    assert.ok(errors.some((error) => error.includes("/b") && error.includes("speech")));
    assert.ok(errors.some((error) => error.includes("/c") && error.includes("WebP")));
    assert.equal(errors.some((error) => error.startsWith("/d")), false);
  });
});

test("a poster path cannot leave public/", () => {
  withPublic((dir) => {
    const errors = hostedMediaBudgetErrors({
      "/a": { video: { kind: "file", src: "https://example.public.blob.vercel-storage.com/clip.mp4", poster: "/../package.json" } },
    }, dir, limits);
    assert.ok(errors.some((error) => error.includes("WebP")));
    assert.equal(errors.some((error) => error.includes("not found")), false);
  });
});
