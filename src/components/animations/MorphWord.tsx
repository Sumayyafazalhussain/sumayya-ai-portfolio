"use client";

import { gsap } from "@/lib/gsap";

/**
 * A highlighted word that starts in Bricolage Grotesque and morphs into Instrument Serif italic.
 * Without JS (or with reduced motion) only the serif version renders.
 */
export default function MorphWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`morph ${className}`} data-morph>
      <span className="morph__from" aria-hidden>
        {text}
      </span>
      <span className="morph__to serif-accent">{text}</span>
    </span>
  );
}

/** Builds the morph tween for every `[data-morph]` inside `root`. Returns a timeline (paused-safe). */
export function morphTimeline(root: Element | Element[] | NodeListOf<Element>, stagger = 0.18) {
  const els = (root instanceof Element ? Array.from(root.querySelectorAll("[data-morph]")) : Array.from(root)) as HTMLElement[];
  const tl = gsap.timeline();
  els.forEach((el, i) => {
    const from = el.querySelector<HTMLElement>(".morph__from");
    const to = el.querySelector<HTMLElement>(".morph__to");
    if (!from || !to) return;
    const fromW = from.getBoundingClientRect().width;
    const toW = to.getBoundingClientRect().width;
    gsap.set(el, { width: fromW });
    gsap.set(to, { opacity: 0, filter: "blur(10px)", yPercent: 8 });
    tl.to(from, { opacity: 0, filter: "blur(10px)", yPercent: -8, duration: 0.7, ease: "power2.inOut" }, i * stagger)
      .to(to, { opacity: 1, filter: "blur(0px)", yPercent: 0, duration: 0.9, ease: "power3.out" }, i * stagger + 0.18)
      .to(
        el,
        {
          width: toW,
          duration: 1,
          ease: "expo.inOut",
          // drop the hidden Bricolage layer so it no longer reserves its (wider) width
          onComplete: () => {
            gsap.set(from, { display: "none" });
            gsap.set(el, { clearProps: "width" });
          },
        },
        i * stagger,
      );
  });
  return tl;
}
