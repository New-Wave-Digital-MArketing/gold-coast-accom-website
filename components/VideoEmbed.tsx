"use client";

import { useState } from "react";
import type { VideoSource } from "../lib/media";

type Gtag = (...args: unknown[]) => void;

function trackStart(video: VideoSource) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", "video_start", { video_provider: video.kind, video_title: video.title, page_path: window.location.pathname });
}

// Third-party players (YouTube, Instagram) load only after the guest presses play,
// so they add nothing to page weight or tracking until then.
export default function VideoEmbed({ video }: { video: VideoSource }) {
  const [active, setActive] = useState(false);
  const start = () => { setActive(true); trackStart(video); };

  if (video.kind === "file") {
    return <div className="gv-frame gv-landscape">
      <video className="gv-media" controls playsInline preload="none" poster={video.poster} onPlay={() => { if (!active) start(); }}>
        <source src={video.src} type="video/mp4" />
        {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
      </video>
    </div>;
  }

  if (video.kind === "youtube") {
    return <div className="gv-frame gv-landscape">
      {active
        ? <iframe className="gv-media" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : <button className="gv-facade" type="button" onClick={start} aria-label={`Play video: ${video.title}`}>
            <img src={`https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="gv-play" aria-hidden="true">▶</span>
          </button>}
    </div>;
  }

  const permalink = `https://www.instagram.com/reel/${encodeURIComponent(video.shortcode)}/`;
  return <div className="gv-reel">
    <div className="gv-frame gv-portrait">
      {active
        ? <iframe className="gv-media" src={`${permalink}embed/`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" loading="lazy" />
        : <button className="gv-facade gv-facade-reel" type="button" onClick={start} aria-label={`Play Instagram Reel: ${video.title}`}>
            {video.poster && <img src={video.poster} alt="" loading="lazy" decoding="async" />}
            <span className="gv-play" aria-hidden="true">▶</span>
            <span className="gv-reel-label">Play Reel</span>
          </button>}
    </div>
    <a className="gv-link" href={permalink} target="_blank" rel="noopener noreferrer">Watch on Instagram ↗<span className="pb-sr-only"> (opens in a new tab)</span></a>
  </div>;
}
