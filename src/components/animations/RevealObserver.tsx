"use client";

import { useEffect } from "react";

/**
 * One IntersectionObserver for every [data-reveal] element on the page: marks it `data-in` the first time
 * it scrolls into view, and CSS does the rest. Replaces dozens of per-element observers/hooks.
 * Also loads the GSAP scroll effects (scrollfx.ts) on desktop once the visitor first interacts, never for
 * reduced motion.
 */
export default function RevealObserver() {
  useEffect(() => {
    // tells the boot script's safety net that the app hydrated
    (window as Window & { __sfReady?: boolean }).__sfReady = true;
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      // threshold 0: any visible pixel counts, so very tall elements (long lists on phones) can never stay hidden
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));

    // GSAP scroll effects: loaded on the first interaction (desktop, never for reduced motion)
    const events = ["pointermove", "wheel", "scroll", "keydown", "touchstart"] as const;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      events.forEach((ev) => window.removeEventListener(ev, load));
      import("@/lib/scrollfx").then((m) => m.initScrollFx()).catch(() => {});
    };
    // desktop only: phones and tablets keep the lighter CSS-only motion
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;
    if (desktop && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      events.forEach((ev) => window.addEventListener(ev, load, { passive: true }));
    }
    return () => {
      io.disconnect();
      events.forEach((ev) => window.removeEventListener(ev, load));
    };
  }, []);
  return null;
}
