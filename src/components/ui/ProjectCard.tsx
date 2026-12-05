"use client";

import Image from "next/image";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import type { Project, ProjectCover } from "@/data/projects";
import { ArrowIcon } from "@/components/ui/Icons";

const TANGERINE = "#F18A45";
const IVORY = "#F5EDE1";
const SAGE = "#B2ADA5";

/** A cover layer that shifts with the pointer by its depth (CSS variables, no re-render). */
function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g className="cover-layer" style={{ "--depth": depth } as CSSProperties}>
      {children}
    </g>
  );
}

/** Abstract generative cover artwork in the site palette, built from three depth layers. */
function Cover({ kind, grad }: { kind: ProjectCover; grad: string }) {
  const J = `url(#${grad})`;
  const common = "absolute inset-0 h-full w-full transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover/card:scale-[1.05]";
  switch (kind) {
    case "orbit":
      return (
        <svg aria-hidden viewBox="0 0 640 440" className={common} preserveAspectRatio="xMidYMid slice">
          <Layer depth={0.4}>
            {[220, 170, 120].map((r, i) => (
              <ellipse key={r} cx="400" cy="220" rx={r * 1.4} ry={r * 0.5} fill="none" stroke={IVORY} strokeOpacity={0.12 + i * 0.06} transform="rotate(-16 400 220)" />
            ))}
          </Layer>
          <Layer depth={1}>
            <circle cx="400" cy="220" r="92" fill={J} />
            <circle cx="400" cy="220" r="92" fill="none" stroke={TANGERINE} strokeOpacity=".6" />
          </Layer>
          <Layer depth={1.8}>
            <circle cx="230" cy="290" r="14" fill={TANGERINE} />
            <circle cx="560" cy="130" r="7" fill={SAGE} />
          </Layer>
        </svg>
      );
    case "grid":
      return (
        <svg aria-hidden viewBox="0 0 640 440" className={common} preserveAspectRatio="xMidYMid slice">
          <Layer depth={0.4}>
            {Array.from({ length: 5 }).map((_, r) =>
              Array.from({ length: 7 }).map((__, c) => <rect key={`${r}-${c}`} x={190 + c * 58} y={50 + r * 70} width="40" height="40" rx="10" fill={IVORY} opacity={0.06} />),
            )}
          </Layer>
          <Layer depth={1}>
            {[
              [306, 120],
              [364, 190],
              [480, 120],
              [422, 260],
            ].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width="40" height="40" rx="10" fill={i === 1 ? TANGERINE : J} />
            ))}
            <path d="M326 160v50h38M500 160v120h-38" fill="none" stroke={TANGERINE} strokeOpacity=".5" strokeDasharray="2 6" />
          </Layer>
          <Layer depth={1.7}>
            <circle cx="384" cy="210" r="4" fill={IVORY} />
          </Layer>
        </svg>
      );
    case "wave":
      return (
        <svg aria-hidden viewBox="0 0 640 440" className={common} preserveAspectRatio="xMidYMid slice">
          <Layer depth={0.5}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M0 ${250 + i * 18} C 160 ${170 + i * 18}, 360 ${330 + i * 18}, 640 ${200 + i * 18}`} fill="none" stroke={IVORY} strokeOpacity={0.1 + i * 0.03} strokeWidth="1.2" />
            ))}
          </Layer>
          <Layer depth={1}>
            <path d="M0 286 C 160 206, 360 366, 640 236" fill="none" stroke={TANGERINE} strokeWidth="3" />
          </Layer>
          <Layer depth={1.6}>
            <circle cx="520" cy="110" r="44" fill={J} stroke={TANGERINE} strokeOpacity=".5" />
          </Layer>
        </svg>
      );
    case "stack":
      return (
        <svg aria-hidden viewBox="0 0 640 440" className={common} preserveAspectRatio="xMidYMid slice">
          {[0, 1, 2].map((i) => (
            <Layer key={i} depth={0.5 + i * 0.6}>
              <rect x={250 + i * 54} y={70 + i * 66} width="250" height="160" rx="22" fill={i === 2 ? J : IVORY} opacity={i === 2 ? 1 : 0.06 + i * 0.06} stroke={i === 2 ? TANGERINE : "none"} strokeOpacity=".55" />
            </Layer>
          ))}
          <Layer depth={2}>
            <rect x="390" y="230" width="80" height="6" rx="3" fill={TANGERINE} />
            <rect x="390" y="246" width="120" height="6" rx="3" fill={IVORY} opacity=".4" />
          </Layer>
        </svg>
      );
    case "bloom":
      return (
        <svg aria-hidden viewBox="0 0 640 440" className={common} preserveAspectRatio="xMidYMid slice">
          <Layer depth={0.5}>
            {Array.from({ length: 12 }).map((_, i) => (
              <ellipse key={i} cx="420" cy="220" rx="150" ry="36" fill="none" stroke={IVORY} strokeOpacity=".14" transform={`rotate(${i * 15} 420 220)`} />
            ))}
          </Layer>
          <Layer depth={1}>
            <circle cx="420" cy="220" r="50" fill={J} stroke={TANGERINE} strokeOpacity=".6" />
          </Layer>
          <Layer depth={1.8}>
            <circle cx="420" cy="220" r="10" fill={TANGERINE} />
          </Layer>
        </svg>
      );
  }
}

/**
 * Project case study card. The preview (generative cover, or `image` when set) shifts in layers with the
 * pointer and tilts subtly; the big outlined number sits over it. "View Live" only appears when `liveUrl` is set
 * in src/data/projects.ts. Odd cards mirror the layout.
 */
export default function ProjectCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const live = project.liveUrl.trim() !== "";
  const n = String(index + 1).padStart(2, "0");
  const flip = index % 2 === 1;
  const grad = `cover-flame-${index}`;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--cx", `${x * 2}`);
    e.currentTarget.style.setProperty("--cy", `${y * 2}`);
    e.currentTarget.style.setProperty("--rx", `${y * -3}deg`);
    e.currentTarget.style.setProperty("--ry", `${x * 4}deg`);
  };
  const reset = (e: PointerEvent<HTMLElement>) => {
    for (const k of ["--cx", "--cy"]) e.currentTarget.style.setProperty(k, "0");
    for (const k of ["--rx", "--ry"]) e.currentTarget.style.setProperty(k, "0deg");
  };

  return (
    <article
      onPointerMove={onMove}
      onPointerLeave={reset}
      data-cursor={live ? "View Live" : undefined}
      style={{ transform: "perspective(1400px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" } as CSSProperties}
      className="group/card relative grid overflow-hidden rounded-[2rem] border border-pearl/10 bg-graphite-2 shadow-[0_60px_100px_-50px_rgb(0_0_0/0.8)] transition-[transform,border-color] duration-700 ease-[var(--ease-silk)] hover:border-tangerine/40 md:min-h-[min(72vh,620px)] md:grid-cols-12"
    >
      {/* preview */}
      <div className={`relative aspect-[16/11] overflow-hidden bg-carbon-2 md:col-span-7 md:aspect-auto ${flip ? "md:order-2" : ""}`}>
        <svg aria-hidden className="absolute h-0 w-0">
          <defs>
            <radialGradient id={grad} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#F18A45" />
              <stop offset="1" stopColor="#0F1011" />
            </radialGradient>
          </defs>
        </svg>
        <div data-fx="clip-grow" className="absolute inset-0 overflow-hidden">
          {project.image ? (
            <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)] group-hover/card:scale-[1.04]" />
          ) : (
            <Cover kind={project.cover} grad={grad} />
          )}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(15_16_17/0.6),transparent_45%)]" />
        </div>
        <span className="mono absolute right-5 top-5 rounded-full border border-pearl/15 bg-carbon-2/60 px-3 py-1.5 text-pearl backdrop-blur-sm">{project.year}</span>
      </div>

      {/* details */}
      <div className={`relative flex flex-col p-6 md:col-span-5 md:p-10 xl:p-12 ${flip ? "md:order-1" : ""}`}>
        <p className="mono flex items-center gap-3 text-tangerine">
          Case study
          <span aria-hidden className="h-px w-8 bg-tangerine/50" />
          <span className="tabular text-pearl-dim">
            {n} / {String(total).padStart(2, "0")}
          </span>
        </p>
        <h3 className="font-heading mt-5 text-[clamp(2rem,3.4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-pearl">{project.title}</h3>
        <p className="mt-5 max-w-[42ch] text-[1.0625rem] leading-[1.65] text-pearl-dim">{project.description}</p>
        <ul className="mt-7 flex flex-wrap gap-2" aria-label="Tech stack">
          {project.tags.map((t) => (
            <li key={t} className="mono inline-flex items-center gap-2 rounded-full border border-pearl/15 px-3 py-1.5 text-pearl transition-colors duration-300 hover:border-tangerine/60">
              <span aria-hidden className="h-1 w-1 rounded-full bg-tangerine" />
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
           
            className="group relative isolate mt-8 inline-flex h-12 items-center gap-3 self-start overflow-hidden rounded-full bg-tangerine px-6 font-heading text-[0.95rem] font-bold text-carbon-2 md:mt-auto"
          >
            <span aria-hidden className="btn-fill -z-10 bg-pearl" />
            <span className="roll">
              <span className="roll__inner">
                <span>View Live</span>
                <span aria-hidden>View Live</span>
              </span>
            </span>
            <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:rotate-45" />
          </a>
        )}
      </div>
    </article>
  );
}
