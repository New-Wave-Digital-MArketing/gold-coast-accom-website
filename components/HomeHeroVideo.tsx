"use client";

import { useEffect, useRef, useState } from "react";

export default function HomeHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      const video = videoRef.current;
      if (!video) return;
      if (motion.matches) video.pause();
      else void video.play().catch(() => setPlaying(false));
    };

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => motion.removeEventListener("change", syncMotion);
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setPlaying(false));
    else video.pause();
  };

  return <>
    <video
      ref={videoRef}
      className={`gh-hero-video${playing ? " is-playing" : ""}`}
      poster="/assets/gca-hero-poster.webp"
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }}
    >
      <source src="/assets/gca-hero.mp4" type="video/mp4" />
    </video>
    {!failed && <button className="gh-video-control" type="button" onClick={togglePlayback}>
      {playing ? "Pause background video" : "Play background video"}
    </button>}
  </>;
}
