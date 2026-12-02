"use client";

import { useEffect } from "react";

/**
 * Short boot curtain (~1.3 s, first visit per session only). Timing is pure CSS (see .preloader in
 * globals.css), so it never waits on JavaScript; this component only remembers that it has played.
 */
export default function Preloader() {
  useEffect(() => {
    try {
      sessionStorage.setItem("sf-preloaded", "1");
    } catch {}
    (window as Window & { __sfReady?: boolean }).__sfReady = true;
  }, []);

  return (
    <div className="preloader" aria-hidden>
      <div className="preloader__mark flex flex-col items-center">
        <span className="font-display text-[5.5rem] leading-none tracking-[0.02em] text-cream">
          S<span className="italic text-pink">F</span>H
        </span>
        <span className="mt-5 block h-px w-40 overflow-hidden bg-cream/15">
          <span className="preloader__bar block h-full w-full bg-pink" />
        </span>
        <span className="mt-4 text-[0.7rem] uppercase tracking-[0.3em] text-cream-dim">Sumayya Fazal Hussain</span>
      </div>
    </div>
  );
}
