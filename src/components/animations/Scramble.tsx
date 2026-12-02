"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/[]{}=+";

/**
 * Decodes `text` from random glyphs into the final string, left to right.
 * Runs when `play` becomes true (and again on hover when `hover` is set).
 * The real text is always in the accessible name; the scrambling layer is aria-hidden.
 */
export default function Scramble({
  text,
  play = true,
  delay = 0,
  duration = 900,
  hover = true,
  className = "",
}: {
  text: string;
  play?: boolean;
  delay?: number;
  duration?: number;
  hover?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const run = (d = duration) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / d);
      const resolved = Math.floor(p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (i < resolved || c === " " || c === "·" || c === "&" || c === "/") out += c;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) raf.current = requestAnimationFrame(frame);
      else el.textContent = text;
    };
    raf.current = requestAnimationFrame(frame);
  };

  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => run(), delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, delay, text]);

  return (
    <span
      className={`relative inline-block ${className}`}
      onPointerEnter={hover ? () => run(520) : undefined}
    >
      <span className="sr-only">{text}</span>
      {/* invisible copy reserves the final width so nothing shifts while decoding */}
      <span aria-hidden className="invisible">
        {text}
      </span>
      <span ref={ref} aria-hidden className="absolute inset-0 whitespace-nowrap">
        {text}
      </span>
    </span>
  );
}
