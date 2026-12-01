import type Lenis from "lenis";

/** Shared Lenis instance plus a smoothed scroll velocity that WebGL effects can read. */
export const scrollState = {
  lenis: null as Lenis | null,
  /** Raw Lenis velocity (px per frame), updated every scroll tick. */
  velocity: 0,
  direction: 1 as 1 | -1,
};

export function scrollToTarget(target: string | number, offset = 0) {
  const lenis = scrollState.lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target });
    return;
  }
  document.querySelector(target)?.scrollIntoView();
}
