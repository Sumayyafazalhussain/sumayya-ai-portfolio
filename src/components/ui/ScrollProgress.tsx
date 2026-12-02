"use client";

import { m, useScroll, useSpring } from "framer-motion";

/** Thin dusty-pink → burgundy line across the top that tracks page progress. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-[3px]">
      <m.div style={{ scaleX }} className="h-full origin-left bg-[linear-gradient(90deg,var(--color-pink),var(--color-wine))]" />
    </div>
  );
}
