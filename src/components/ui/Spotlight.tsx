"use client";

import { useEffect, useRef } from "react";

/**
 * A soft tangerine light that follows the pointer across its parent section (fine pointers only).
 * Writes CSS variables on its own element, so nothing re-renders.
 */
export default function Spotlight({ className = "", color = "214 183 121", size = 520, opacity = 0.16 }: { className?: string; color?: string; size?: number; opacity?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      el.style.setProperty("--sx", `${e.clientX - r.left}px`);
      el.style.setProperty("--sy", `${e.clientY - r.top}px`);
      el.style.opacity = "1";
    };
    const leave = () => (el.style.opacity = "0");
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ${className}`}
      style={{ background: `radial-gradient(${size}px circle at var(--sx, 50%) var(--sy, 50%), rgb(${color} / ${opacity}), transparent 70%)` }}
    />
  );
}
