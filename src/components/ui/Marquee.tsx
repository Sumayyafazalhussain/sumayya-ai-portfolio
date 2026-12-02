"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll";

/**
 * Velocity marquee: drifts on its own, accelerates and skews with scroll velocity
 * and flips direction when the scroll direction flips.
 */
export default function Marquee({ items, label }: { items: string[]; label?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current!;
    let x = 0;
    let dir = -1;
    let skew = 0;
    let visible = true;
    const setX = gsap.quickSetter(el, "x", "px");
    const setSkew = gsap.quickSetter(el, "skewX", "deg");
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap.current!);

    const tick = (_t: number, deltaMs: number) => {
      if (!visible) return;
      const v = scrollState.velocity;
      if (Math.abs(v) > 0.4) dir = v > 0 ? -1 : 1;
      const speed = 0.04 * deltaMs * (1 + Math.min(Math.abs(v) * 0.35, 9));
      const half = el.scrollWidth / 2;
      x += speed * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      skew += (gsap.utils.clamp(-10, 10, v * -0.8) - skew) * 0.1;
      setX(x);
      setSkew(skew);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  });

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={i} className="flex items-center">
          <span
            className={`text-[clamp(2rem,5.4vw,5rem)] font-semibold leading-none tracking-[-0.045em] ${
              i % 4 === 2 ? "text-accent" : i % 2 === 1 ? "text-transparent [-webkit-text-stroke:1px_var(--color-line-strong)]" : "text-fg"
            }`}
          >
            {item}
          </span>
          <span aria-hidden className="mono mx-[clamp(1.2rem,3vw,2.75rem)] text-[clamp(0.7rem,1vw,0.85rem)] text-dim">
            {"//"}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={wrap} className="relative overflow-hidden border-y border-line py-6 md:py-8" aria-label={label}>
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-bg to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-bg to-transparent" />
    </div>
  );
}
