"use client";

import type { PointerEvent } from "react";
import { m, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { Project, ProjectCover } from "@/data/projects";
import { ArrowIcon } from "@/components/ui/Icons";

/** Abstract cover artwork in the site palette (one per `cover` value). */
function Cover({ kind }: { kind: ProjectCover }) {
  const common = "absolute inset-0 h-full w-full transition-transform duration-[1200ms] ease-[var(--ease-silk)] group-hover:scale-[1.06]";
  switch (kind) {
    case "orbit":
      return (
        <svg aria-hidden viewBox="0 0 400 250" className={common} preserveAspectRatio="xMidYMid slice">
          <circle cx="290" cy="125" r="70" fill="#D9A6A9" opacity=".9" />
          <ellipse cx="290" cy="125" rx="130" ry="44" fill="none" stroke="#F6EFE6" strokeOpacity=".35" transform="rotate(-18 290 125)" />
          <ellipse cx="290" cy="125" rx="170" ry="70" fill="none" stroke="#F6EFE6" strokeOpacity=".15" transform="rotate(-18 290 125)" />
          <circle cx="180" cy="160" r="10" fill="#F6EFE6" />
        </svg>
      );
    case "grid":
      return (
        <svg aria-hidden viewBox="0 0 400 250" className={common} preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 5 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={160 + c * 46} y={30 + r * 50} width="34" height="34" rx="9" fill={(r + c) % 3 === 0 ? "#D9A6A9" : "#F6EFE6"} opacity={(r + c) % 3 === 0 ? 0.9 : 0.12} />
            )),
          )}
        </svg>
      );
    case "wave":
      return (
        <svg aria-hidden viewBox="0 0 400 250" className={common} preserveAspectRatio="xMidYMid slice">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 ${150 + i * 16} C 100 ${90 + i * 16}, 220 ${210 + i * 16}, 400 ${120 + i * 16}`} fill="none" stroke={i === 2 ? "#D9A6A9" : "#F6EFE6"} strokeOpacity={i === 2 ? 1 : 0.22} strokeWidth={i === 2 ? 3 : 1.5} />
          ))}
          <circle cx="318" cy="70" r="26" fill="#D9A6A9" opacity=".85" />
        </svg>
      );
    case "stack":
      return (
        <svg aria-hidden viewBox="0 0 400 250" className={common} preserveAspectRatio="xMidYMid slice">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={170 + i * 34} y={44 + i * 34} width="170" height="110" rx="16" fill={i === 2 ? "#D9A6A9" : "#F6EFE6"} opacity={i === 2 ? 0.92 : 0.1 + i * 0.08} />
          ))}
        </svg>
      );
    case "bloom":
      return (
        <svg aria-hidden viewBox="0 0 400 250" className={common} preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 8 }).map((_, i) => (
            <ellipse key={i} cx="290" cy="125" rx="80" ry="22" fill="#F6EFE6" opacity=".1" transform={`rotate(${i * 22.5} 290 125)`} />
          ))}
          <circle cx="290" cy="125" r="24" fill="#D9A6A9" />
        </svg>
      );
  }
}

/** Compact project card: tilts toward the pointer; "View Live" only when a live URL is set. */
export default function ProjectCard({ project, index, wide }: { project: Project; index: number; wide?: boolean }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(useTransform(rx, (v) => v * -5), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useTransform(ry, (v) => v * 6), { stiffness: 180, damping: 20 });
  const live = project.liveUrl.trim() !== "";

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set((e.clientX - r.left) / r.width - 0.5);
    rx.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <m.article
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      data-cursor={live ? "View Live" : undefined}
      className="group relative flex h-full flex-col rounded-[24px] border border-line bg-sand p-3 transition-[border-color,box-shadow] duration-500 hover:border-pink hover:shadow-[0_30px_60px_-36px_rgb(107_31_46/0.55)]"
    >
      <div className={`deep-surface relative overflow-hidden rounded-[18px] ${wide ? "aspect-[16/9] lg:aspect-[2.2/1]" : "aspect-[16/9]"}`}>
        <Cover kind={project.cover} />
        <span className="font-display absolute left-5 top-4 text-[2.4rem] leading-none text-cream">{String(index + 1).padStart(2, "0")}</span>
        <span className="absolute bottom-4 left-5 text-[0.8rem] text-cream-dim">{project.year}</span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <h3 className="font-display text-[1.75rem] leading-tight text-wine">{project.title}</h3>
        <p className="mt-2 text-[0.96rem] leading-relaxed text-muted">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {project.tags.map((t) => (
            <li key={t} className="rounded-full border border-line-strong bg-cream px-2.5 py-0.5 text-[0.8rem] text-ink">
              {t}
            </li>
          ))}
        </ul>
        {live && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.title} live (opens in a new tab)`}
            data-cursor="View Live"
            className="mt-5 inline-flex h-10 items-center gap-2 self-start rounded-full bg-wine px-5 text-[0.88rem] font-medium text-cream transition-colors duration-300 hover:bg-deep"
          >
            View Live
            <ArrowIcon className="h-3.5 w-3.5 -rotate-45" />
          </a>
        )}
      </div>
    </m.article>
  );
}
