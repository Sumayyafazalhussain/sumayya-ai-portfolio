"use client";

import { useRef, type ElementType } from "react";
import { gsap, SplitText, useLazyGSAP, MQ } from "@/lib/gsap";

export type Segment = { text: string; accent?: boolean };

type Props = {
  segments: Segment[];
  as?: ElementType;
  className?: string;
  id?: string;
};

/**
 * Kinetic section title: characters split and rotate up out of a 3D tilt as the
 * heading scrolls in (scrubbed), so the motion is tied to the reader's scroll.
 * Screen readers get the plain sentence; the split visual layer is aria-hidden.
 */
export default function RevealHeading({ segments, as: Tag = "h2", className = "", id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const full = segments.map((s) => s.text).join("");

  useLazyGSAP(
    () => {
      const root = ref.current!;
      const visual = root.querySelector<HTMLElement>("[data-visual]")!;
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const split = SplitText.create(visual.querySelectorAll("[data-split]"), {
          type: "words,chars",
          wordsClass: "inline-block whitespace-nowrap [perspective:600px]",
          charsClass: "inline-block",
          propIndex: false,
          aria: "none",
        });
        // accent words: SplitText turns them into transformed inline-blocks, which breaks
        // background-clip:text on the parent. Give each char its own slice of the gradient.
        const accents = Array.from(visual.querySelectorAll<HTMLElement>("[data-accent]"));
        // read every rect first, then write, so layout is computed once (no thrash)
        const reads = accents.map((seg) => {
          const box = seg.getBoundingClientRect();
          const chars = (split.chars as HTMLElement[]).filter((c) => seg.contains(c));
          return { seg, box, chars: chars.map((c) => ({ c, r: c.getBoundingClientRect() })) };
        });
        reads.forEach(({ seg, box, chars }) => {
          chars.forEach(({ c, r }) => {
            c.style.backgroundImage = "var(--accent)";
            c.style.backgroundSize = `${box.width}px ${box.height}px`;
            c.style.backgroundPosition = `${box.left - r.left}px ${box.top - r.top}px`;
            c.style.backgroundRepeat = "no-repeat";
            c.style.setProperty("-webkit-background-clip", "text");
            c.style.backgroundClip = "text";
            c.style.color = "transparent";
          });
          seg.classList.remove("text-accent");
        });
        gsap.set(root, { visibility: "visible" });
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top 92%", end: "top 55%", scrub: 0.6 } })
          .from(split.chars, {
            yPercent: 85,
            rotateX: -88,
            opacity: 0,
            transformOrigin: "50% 100% -20px",
            ease: "power3.out",
            stagger: 0.018,
            duration: 0.6,
          });
        return () => {
          split.revert();
          accents.forEach((seg) => seg.classList.add("text-accent"));
        };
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
            <span key={i} data-split data-accent className="text-accent pb-[0.08em]">
              {s.text}
            </span>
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
