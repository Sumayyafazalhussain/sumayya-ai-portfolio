"use client";

import { useRef, type ReactNode } from "react";
import { m, useScroll, useSpring } from "framer-motion";

/**
 * Ordered list with a vertical rail that fills (flame → tangerine) as you scroll through it.
 * `railClassName` positions the rail (it must match where the items draw their nodes).
 */
export default function Timeline({ children, className = "", railClassName = "left-[7px]" }: { children: ReactNode; className?: string; railClassName?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={ref} className={`relative ${className}`}>
      <span aria-hidden className={`absolute bottom-0 top-0 w-px bg-stone ${railClassName}`} />
      <m.span aria-hidden style={{ scaleY }} className={`absolute bottom-0 top-0 w-px origin-top bg-[linear-gradient(var(--color-flame),var(--color-tangerine))] ${railClassName}`} />
      {children}
    </ol>
  );
}
