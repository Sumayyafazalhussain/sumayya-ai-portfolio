"use client";

import { useRef, type ReactNode } from "react";
import { m, useScroll, useSpring } from "framer-motion";

/** Ordered list with a vertical rail that fills (pink → burgundy) as you scroll through it. */
export default function Timeline({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={ref} className={`relative ${className}`}>
      <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-line-strong md:left-[calc(13rem+7px)]" />
      <m.span
        aria-hidden
        style={{ scaleY }}
        className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-[linear-gradient(var(--color-pink),var(--color-wine))] md:left-[calc(13rem+7px)]"
      />
      {children}
    </ol>
  );
}
