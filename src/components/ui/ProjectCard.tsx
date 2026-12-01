"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/data/projects";
import { registerCover } from "@/components/three/coverRenderer";
import { COVER_FALLBACKS } from "@/components/three/coverShaders";
import MagneticButton from "./MagneticButton";

const ArrowUpRight = () => (
  <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-silk)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
    <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const card = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const num = String(index + 1).padStart(2, "0");
  const isPlaceholder = !project.github || project.github === "#";

  useEffect(() => {
    const handle = registerCover(canvas.current!, project.cover);
    const el = card.current!;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return () => handle?.dispose();

    const rx = gsap.quickTo(tilt.current, "rotateX", { duration: 0.9, ease: "power3.out" });
    const ry = gsap.quickTo(tilt.current, "rotateY", { duration: 0.9, ease: "power3.out" });
    const cx = gsap.quickTo(cover.current, "x", { duration: 1.1, ease: "power3.out" });
    const cy = gsap.quickTo(cover.current, "y", { duration: 1.1, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const c = canvas.current!.getBoundingClientRect();
      handle?.setHover(1, (e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height);
      if (reduced) return;
      ry((x - 0.5) * 12);
      rx(-(y - 0.5) * 9);
      cx((x - 0.5) * -14);
      cy((y - 0.5) * -10);
    };
    const leave = () => {
      handle?.setHover(0);
      rx(0);
      ry(0);
      cx(0);
      cy(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      handle?.dispose();
    };
  }, [project.cover]);

  return (
    <article ref={card} data-cursor="GitHub" className="group/card relative [perspective:1400px]" aria-labelledby={`project-${index}-title`}>
      <div ref={tilt} className="relative rounded-[26px] border border-line bg-surface p-3 will-change-transform [transform-style:preserve-3d] md:p-3.5">
        <div className="relative aspect-[16/11] overflow-hidden rounded-[18px]" style={{ background: COVER_FALLBACKS[project.cover] }}>
          <div ref={cover} className="absolute -inset-4">
            <canvas ref={canvas} aria-hidden className="h-full w-full" />
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 left-5 font-serif text-[clamp(4.5rem,7vw,7rem)] italic leading-none text-ivory/90 mix-blend-soft-light [transform:translateZ(40px)]"
          >
            {num}
          </span>
          <span className="pointer-events-none absolute right-4 top-4 rounded-full border border-ivory/15 bg-bg/50 px-3 py-1 text-[0.75rem] tracking-[0.14em] text-ivory backdrop-blur-md">
            {project.year}
          </span>
        </div>

        <div className="px-3 pb-4 pt-7 md:px-4 [transform:translateZ(24px)]">
          <div className="flex items-baseline justify-between gap-4">
            <h3 id={`project-${index}-title`} className="font-display text-[clamp(1.7rem,2.3vw,2.3rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ivory">
              {project.title}
            </h3>
            <span aria-hidden className="font-serif text-xl italic text-gold">
              {num}
            </span>
          </div>
          <p className="mt-4 max-w-[46ch] leading-relaxed text-muted">{project.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
            {project.tags.map((t) => (
              <li key={t} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-[0.8rem] text-ivory/85">
                <span aria-hidden className="h-1 w-1 rounded-full bg-gold" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <MagneticButton
              label="View on GitHub"
              href={project.github || "#"}
              external={!isPlaceholder}
              variant="ghost"
              icon={<ArrowUpRight />}
              ariaLabel={`View ${project.title} ${num} on GitHub${isPlaceholder ? " (link coming soon)" : ""}`}
              onClick={(e) => {
                if (isPlaceholder) e.preventDefault();
              }}
              className="!h-12 !px-6 text-sm"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
