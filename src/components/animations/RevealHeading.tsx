"use client";

import { useRef, type ElementType } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import MorphWord, { morphTimeline } from "./MorphWord";

export type Segment = { text: string; accent?: boolean };

type Props = {
  segments: Segment[];
  as?: ElementType;
  className?: string;
  id?: string;
  /** "blur" = rise + rotate + blur-to-sharp (default). "scale" = giant headline that scales in, character by character, scrubbed. */
  variant?: "blur" | "scale";
};

/**
 * Section heading with a GSAP SplitText character reveal.
 * Screen readers get the plain sentence; the split visual layer is aria-hidden.
 */
export default function RevealHeading({ segments, as: Tag = "h2", className = "", id, variant = "blur" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const full = segments.map((s) => s.text).join("");

  useGSAP(
    () => {
      const root = ref.current!;
      const visual = root.querySelector<HTMLElement>("[data-visual]")!;
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const split = SplitText.create(visual.querySelectorAll("[data-split]"), {
          type: "words,chars",
          wordsClass: "inline-block whitespace-nowrap",
          aria: "none",
        });
        const morphs = visual.querySelectorAll("[data-morph]");
        gsap.set(root, { visibility: "visible" });

        if (variant === "scale") {
          gsap.set(visual, { transformOrigin: "50% 100%" });
          const tl = gsap.timeline({
            scrollTrigger: { trigger: root, start: "top 92%", end: "top 30%", scrub: 0.8 },
          });
          tl.fromTo(visual, { scale: 0.72 }, { scale: 1, ease: "none", duration: 1 }, 0)
            .from(
              split.chars,
              { yPercent: 110, opacity: 0, rotate: 8, ease: "power3.out", stagger: 0.02, duration: 0.5 },
              0,
            );
          if (morphs.length) {
            tl.from(morphs, { yPercent: 60, opacity: 0, duration: 0.4 }, 0.45);
            gsap.timeline({ scrollTrigger: { trigger: root, start: "top 40%", once: true } }).add(morphTimeline(morphs));
          }
          return () => split.revert();
        }

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 86%", once: true },
        });
        tl.from(split.chars, {
          yPercent: 70,
          rotate: 14,
          opacity: 0,
          filter: "blur(14px)",
          transformOrigin: "0% 100%",
          duration: 1.2,
          ease: "expo.out",
          stagger: { each: 0.028, from: "start" },
        });
        if (morphs.length) {
          tl.from(morphs, { yPercent: 70, rotate: 10, opacity: 0, filter: "blur(14px)", duration: 1.2 }, 0.15).add(
            morphTimeline(morphs),
            "-=0.5",
          );
        }
        tl.set(split.chars, { clearProps: "filter" });
        return () => split.revert();
      });

      mm.add(MQ.reduced, () => {
        gsap.set(root, { visibility: "visible" });
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal-heading>
      <span className="sr-only">{full}</span>
      <span data-visual aria-hidden className="block">
        {segments.map((s, i) =>
          s.accent ? (
            <MorphWord key={i} text={s.text} />
          ) : (
            <span key={i} data-split>
              {s.text}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}
