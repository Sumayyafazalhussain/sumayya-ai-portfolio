"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll";

/**
 * Skills marquee: drifts on its own, accelerates and skews with scroll velocity
 * and flips direction when the scroll direction flips.
 */
export default function Marquee({ items }: { items: string[] }) {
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
      const speed = 0.045 * deltaMs * (1 + Math.min(Math.abs(v) * 0.35, 9));
      const half = el.scrollWidth / 2;
      x += speed * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      skew += (gsap.utils.clamp(-12, 12, v * -0.9) - skew) * 0.1;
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
            className={`font-display text-[clamp(2.2rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.04em] ${
              i % 3 === 1 ? "text-transparent [-webkit-text-stroke:1px_var(--color-muted)]" : "text-ivory"
            }`}
          >
            {i % 3 === 2 ? <span className="serif-accent font-normal tracking-[-0.02em]">{item}</span> : item}
          </span>
          <svg aria-hidden viewBox="0 0 24 24" className="mx-[clamp(1.2rem,3vw,3rem)] h-[clamp(0.9rem,1.6vw,1.4rem)] w-auto text-gold">
            <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={wrap} className="relative overflow-hidden border-y border-line py-6 md:py-8">
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
