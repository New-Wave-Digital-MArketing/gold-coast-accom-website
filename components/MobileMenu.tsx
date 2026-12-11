"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

type Item = readonly [string, string];

function focusHashTarget(href: string) {
  const hashIndex = href.indexOf("#");
  if (hashIndex < 0) return false;
  const id = decodeURIComponent(href.slice(hashIndex + 1));
  if (!id) return false;
  const target = document.getElementById(id);
  if (!target) return false;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  return true;
}

export default function MobileMenu({ links }: { links: readonly Item[] }) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const summary = () => menu.querySelector("summary");

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.open) return;
      event.preventDefault();
      menu.open = false;
      summary()?.focus();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!menu.open) return;
      if (event.target instanceof Node && menu.contains(event.target)) return;
      menu.open = false;
      const active = document.activeElement;
      if (active instanceof Node && menu.contains(active)) summary()?.focus();
    };

    const onClick = (event: MouseEvent) => {
      if (!menu.open) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link || !menu.contains(link)) return;
      const href = link.getAttribute("href") ?? "";
      menu.open = false;
      const hashFocused = href.includes("#") && focusHashTarget(href);
      const path = window.location.pathname;
      const samePageHash = href.startsWith("#") || href.startsWith(`${path}#`) || href.startsWith(`/${path.replace(/^\//, "")}#`);
      if (!hashFocused && samePageHash) summary()?.focus();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    menu.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      menu.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details className="gca-mobile-menu" ref={menuRef}>
      <summary aria-label="Open navigation menu"><span aria-hidden="true">☰</span><span>Menu</span></summary>
      <nav aria-label="Mobile navigation">
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        <Link href="/locations/palm-beach#stays">Palm Beach stays</Link>
      </nav>
    </details>
  );
}
