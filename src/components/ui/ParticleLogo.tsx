"use client";

import { useEffect, useRef, useState } from "react";
import { sfhSvg } from "@/lib/sfh";
import { mountParticleLogo } from "@/lib/particles";

type Props = {
  /** "wine" = burgundy grain for cream backgrounds, "cream" = cream grain for burgundy backgrounds */
  tone: "wine" | "cream";
  className?: string;
  /** stable id prefix for the SVG fallback's patterns */
  id: string;
  maxCount?: number;
  density?: number;
  base?: number;
};

const COLORS = { wine: "#6B1F2E", cream: "#F6EFE6" } as const;

/**
 * The SFH particle monogram. Server-renders the static stipple SVG (the version phones, tablets and reduced
 * motion keep), then on desktop, once the browser is idle, swaps in the live particle canvas of the same shape.
 */
export default function ParticleLogo({ tone, className = "", id, maxCount, density, base = 0.45 }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    // live particles on desktop only; phones/tablets and reduced motion keep the static stipple SVG
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let stop = () => {};
    const start = () => {
      if (!canvas.current) return;
      stop = mountParticleLogo(canvas.current, {
        color: COLORS[tone],
        sparkle: "#D9A6A9",
        maxCount,
        density,
        base,
        interactive: true,
        onReady: () => setLive(true),
      });
    };
    const h = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 300);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(h);
      else clearTimeout(h);
      stop();
    };
  }, [tone, maxCount, density, base]);

  return (
    <span aria-hidden className={`relative block ${className}`}>
      <span
        className={`absolute inset-0 block transition-opacity duration-500 [&>svg]:h-full [&>svg]:w-full ${live ? "opacity-0" : "opacity-100"}`}
        dangerouslySetInnerHTML={{ __html: sfhSvg({ color: COLORS[tone], id, base }) }}
      />
      <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${live ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}
