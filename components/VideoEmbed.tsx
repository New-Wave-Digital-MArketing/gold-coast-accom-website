"use client";

import { useEffect, useRef, useState } from "react";
import type { VideoSource } from "../lib/media";

type Gtag = (...args: unknown[]) => void;

function trackStart(video: VideoSource) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", "video_start", { video_provider: video.kind, video_title: video.title, page_path: window.location.pathname });
}

// Third-party players (YouTube, Instagram) load only after the guest presses play,
// so they add nothing to page weight or tracking until then.
// A hosted poster is omitted from the first render and attached only once the
// frame intersects the viewport. The poster attribute otherwise downloads immediately,
// even with preload="none", and was competing with LCP on pages where the video
// sits below the booking embed.
export default function VideoEmbed({ video }: { video: VideoSource }) {
  const [active, setActive] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const embedRef = useRef<HTMLIFrameElement>(null);
  const start = () => { setActive(true); trackStart(video); };

  useEffect(() => {
    if (!active || video.kind === "file") return;
    embedRef.current?.focus();
  }, [active, video]);

  useEffect(() => {
    if (video.kind !== "file") return;
    const frame = frameRef.current;
    const media = frame?.querySelector("video");
    if (!frame || !(media instanceof HTMLVideoElement)) return;
    const poster = video.poster;
    const show = () => {
      media.poster = poster;
      media.classList.remove("gv-await-poster");
    };
    if (typeof IntersectionObserver === "undefined") {
      show();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        show();
        observer.disconnect();
      }
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [video]);

  if (video.kind === "file") {
    return <div className="gv-frame gv-landscape" ref={frameRef}>
      <video className="gv-media gv-await-poster" controls playsInline preload="none" aria-label={video.title} onPlay={() => { if (!active) start(); }}>
        <source src={video.src} type="video/mp4" />
        {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
      </video>
    </div>;
  }

  if (video.kind === "youtube") {
    return <div className="gv-frame gv-landscape">
      {active
        ? <iframe ref={embedRef} className="gv-media" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen tabIndex={-1} />
        : <button className="gv-facade" type="button" onClick={start} aria-label={`Play video: ${video.title}`}>
            <img src={`https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="gv-play" aria-hidden="true">▶</span>
          </button>}
    </div>;
  }

  const permalink = `https://www.instagram.com/reel/${encodeURIComponent(video.shortcode)}/`;
  return <div className="gv-reel">
    <div className={`gv-frame gv-portrait${active ? " gv-reel-embed" : ""}`}>
      {active
        ? <iframe ref={embedRef} className="gv-media" src={`${permalink}embed/`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" loading="lazy" tabIndex={-1} />
        : <button className="gv-facade gv-facade-reel" type="button" onClick={start}>
            <img src={video.poster} alt="" loading="lazy" decoding="async" />
            <span className="gv-play" aria-hidden="true">▶</span>
            <span className="gv-reel-title">{video.title}</span>
            <span className="gv-reel-label">Play Reel</span>
          </button>}
    </div>
    <a className="gv-link" href={permalink} target="_blank" rel="noopener noreferrer">Watch on Instagram ↗<span className="pb-sr-only"> (opens in a new tab)</span></a>
  </div>;
}
