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
  const el = document.querySelector(target);
  if (!el) return;
  el.scrollIntoView();
  // Phones render off-screen sections lazily (content-visibility: auto, see globals.css), so the sections we
  // jump over start at a placeholder height. Once they have rendered, re-align until the target sits at the top.
  let tries = 0;
  const realign = () => {
    if (Math.abs(el.getBoundingClientRect().top) <= 2 || tries++ >= 8) return;
    el.scrollIntoView();
    setTimeout(realign, 120);
  };
  setTimeout(realign, 120);
}
