"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll";

/** Lenis smooth scrolling driven by GSAP's ticker so ScrollTrigger stays perfectly in sync. */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onNativeScroll = () => ScrollTrigger.update();

    if (reduced) {
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      anchors: false,
    });
    scrollState.lenis = lenis;

    lenis.on("scroll", (l: Lenis) => {
      scrollState.velocity = l.velocity;
      scrollState.direction = l.direction === -1 ? -1 : 1;
      ScrollTrigger.update();
    });

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Recalculate pinned layouts once fonts and images have settled.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      gsap.ticker.remove(raf);
      window.removeEventListener("load", refresh);
      lenis.destroy();
      scrollState.lenis = null;
    };
  }, []);

  return null;
}
