"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useEffect, useState, type RefObject } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Media-query conditions shared by every gsap.matchMedia() in the app. */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px)",
  fine: "(hover: hover) and (pointer: fine)",
};

/**
 * useGSAP that waits until its scope is within about one viewport of the screen before
 * running the setup. Keeps SplitText / ScrollTrigger measurement work for below-the-fold
 * sections off the critical mount path (big win for Total Blocking Time on phones).
 * Don't use it for setups that pin (pin spacing must exist before other triggers measure).
 */
export function useLazyGSAP(setup: () => void | (() => void), { scope }: { scope: RefObject<HTMLElement | null> }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          setReady(true);
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [scope]);
  useGSAP(
    () => {
      if (ready) return setup();
    },
    { scope, dependencies: [ready] },
  );
}
