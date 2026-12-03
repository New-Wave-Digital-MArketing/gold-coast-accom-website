"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push?: Pixel;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Pixel;
    _fbq?: Pixel;
    gcaPixelPath?: string;
  }
}

// Reuse the active GCA/ABMGC dataset already configured in PropertyStack.
// Its legacy display name is “Hostaway Booking Engine”; its identity is retained.
export default function MetaPixel() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hostname !== "goldcoast-accom.com.au") return;
    if (!window.fbq) {
      const pixel = function (...args: unknown[]) {
        if (pixel.callMethod) pixel.callMethod(...args);
        else pixel.queue.push(args);
      } as Pixel;
      pixel.queue = [];
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = "2.0";
      window.fbq = pixel;
      window._fbq = pixel;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
      pixel("init", "1508650386491858");
    }
    if (window.gcaPixelPath !== pathname) {
      window.fbq("track", "PageView");
      window.gcaPixelPath = pathname;
    }
  }, [pathname]);

  return null;
}
