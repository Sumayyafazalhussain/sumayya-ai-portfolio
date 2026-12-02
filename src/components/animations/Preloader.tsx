"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";

const LINES = [
  ["mounting interface", "ok"],
  ["loading embeddings", "4,096 vec"],
  ["warming retrieval index", "ready"],
  ["connecting agents", "5 online"],
  ["compiling shaders", "done"],
] as const;

/**
 * Mono boot sequence → resolves into the SFH monogram → curtain reveal.
 * ~2.3 s total, once per session; skipped entirely with reduced motion.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    (window as unknown as { __sfReady: boolean }).__sfReady = true;

    if (html.hasAttribute("data-preloaded") || !html.classList.contains("js-anim")) {
      markIntroDone();
      queueMicrotask(() => setGone(true));
      return;
    }

    const el = root.current!;
    const q = gsap.utils.selector(el);
    const counter = q("[data-count]")[0] as HTMLElement;
    const bar = q("[data-bar]")[0] as HTMLElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const n = { v: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        try {
          sessionStorage.setItem("sf-preloaded", "1");
        } catch {}
        html.style.overflow = prevOverflow;
        html.setAttribute("data-preloaded", "");
        setGone(true);
      },
    });

    tl.from(q("[data-head]"), { opacity: 0, y: 6, duration: 0.3 }, 0)
      .to(n, {
        v: 100,
        duration: 1.35,
        ease: "power2.inOut",
        onUpdate: () => {
          counter.textContent = String(Math.round(n.v)).padStart(3, "0");
          bar.style.transform = `scaleX(${n.v / 100})`;
        },
      }, 0.05);

    q("[data-line]").forEach((line, i) => {
      const status = line.querySelector("[data-status]");
      tl.from(line, { opacity: 0, x: -8, duration: 0.25 }, 0.12 + i * 0.22).from(
        status,
        { opacity: 0, duration: 0.15 },
        0.28 + i * 0.22,
      );
    });

    tl.to(q("[data-boot]"), { opacity: 0, y: -10, filter: "blur(6px)", duration: 0.35, ease: "power2.in" }, 1.45)
      .fromTo(
        q("[data-mono] span"),
        { opacity: 0, yPercent: 40, filter: "blur(10px)" },
        { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.06 },
        1.55,
      )
      .fromTo(q("[data-sweep]"), { xPercent: -120 }, { xPercent: 120, duration: 0.7, ease: "power2.inOut" }, 1.7)
      .add(() => markIntroDone(), 1.95)
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "expo.inOut" }, 1.85);

    return () => {
      tl.kill();
      html.style.overflow = prevOverflow;
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      aria-hidden
      className="preloader fixed inset-0 z-[150] flex items-center justify-center bg-bg [clip-path:inset(0%_0%_0%_0%)]"
    >
      <div className="backdrop" />

      <div data-boot className="mono relative w-[min(88vw,30rem)] text-[0.78rem] leading-[1.9] text-muted md:text-[0.82rem]">
        <p data-head className="mb-3 text-fg">
          <span className="text-accent">sfh</span>
          <span className="text-dim">@portfolio</span> <span className="text-dim">~</span> boot --env=production
        </p>
        <ul>
          {LINES.map(([label, status]) => (
            <li key={label} data-line className="flex items-baseline gap-3">
              <span className="text-dim">[</span>
              <span data-status className="text-orchid">ok</span>
              <span className="text-dim">]</span>
              <span className="text-fg/90">{label}</span>
              <span className="flex-1 translate-y-[-0.25em] border-b border-dotted border-line-strong" />
              <span data-status className="text-fg/70">{status}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-4">
          <div className="h-px flex-1 overflow-hidden bg-line">
            <div data-bar className="bg-accent h-full origin-left" style={{ transform: "scaleX(0)" }} />
          </div>
          <span data-count className="w-[3ch] text-right text-fg tabular-nums">
            000
          </span>
        </div>
      </div>

      <div data-mono className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative overflow-hidden px-4">
          <p className="flex text-[clamp(4rem,14vw,9rem)] font-semibold leading-none tracking-[0.04em] text-fg">
            <span className="opacity-0">S</span>
            <span className="opacity-0">F</span>
            <span className="opacity-0">H</span>
          </p>
          <div
            data-sweep
            style={{ transform: "translateX(-120%)" }}
            className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(100deg,transparent_30%,rgb(245_154_194/0.55)_47%,rgb(183_148_246/0.55)_53%,transparent_70%)] mix-blend-overlay"
          />
        </div>
      </div>
    </div>
  );
}
