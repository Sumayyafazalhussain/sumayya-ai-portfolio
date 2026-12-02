"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { scrollState } from "@/lib/scroll";

/** Lenis smooth scrolling (skipped for reduced motion and touch devices, which keep native scrolling). */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || touch) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: false, autoRaf: true });
    scrollState.lenis = lenis;
    lenis.on("scroll", (l: Lenis) => {
      scrollState.velocity = l.velocity;
      scrollState.direction = l.direction === -1 ? -1 : 1;
    });
    return () => {
      lenis.destroy();
      scrollState.lenis = null;
    };
  }, []);

  return null;
}
