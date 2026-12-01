"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

/** Each section gets its own mask shape on entry. */
const SHAPES = {
  up: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  down: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
  left: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
  right: ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"],
  ellipse: ["ellipse(0% 0% at 50% 50%)", "ellipse(75% 80% at 50% 50%)"],
  circle: ["circle(0% at 50% 100%)", "circle(150% at 50% 100%)"],
  diagonal: [
    "polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)",
    "polygon(0% 0%, 200% 0%, 100% 100%, -100% 100%)",
  ],
  blinds: ["inset(50% 0% 50% 0%)", "inset(0% 0% 0% 0%)"],
} as const;

export type RevealShape = keyof typeof SHAPES;

export default function Reveal({
  children,
  shape = "up",
  className = "",
  start = "top 85%",
  duration = 1.5,
  delay = 0,
}: {
  children: ReactNode;
  shape?: RevealShape;
  className?: string;
  start?: string;
  duration?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const [from, to] = SHAPES[shape];
        gsap.fromTo(
          ref.current,
          { clipPath: from, webkitClipPath: from },
          {
            clipPath: to,
            webkitClipPath: to,
            duration,
            delay,
            ease: "expo.inOut",
            scrollTrigger: { trigger: ref.current, start, once: true },
            clearProps: "clipPath,webkitClipPath",
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
