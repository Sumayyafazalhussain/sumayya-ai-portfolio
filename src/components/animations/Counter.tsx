"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";

/** Counts up from 0 once when it scrolls into view, with a blur-to-sharp settle. Renders the final value on the server (no layout shift). */
export default function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  useEffect(() => {
    const el = ref.current;
    if (!inView || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // counts up once, sharpening from a soft blur as it lands (always ends crisp, at the real value)
    const c = animate(0, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
        el.style.filter = `blur(${((1 - v / value) * 6).toFixed(2)}px)`;
      },
      onComplete: () => {
        el.textContent = `${value}${suffix}`;
        el.style.filter = "";
      },
    });
    return () => {
      c.stop();
      el.style.filter = "";
    };
  }, [inView, value, suffix]);

  return (
    <span ref={ref} className="inline-block tabular-nums">
      {value}
      {suffix}
    </span>
  );
}
