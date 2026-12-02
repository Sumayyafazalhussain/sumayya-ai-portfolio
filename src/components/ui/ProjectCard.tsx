"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/data/projects";
import ProjectPreview from "@/components/ui/ProjectPreview";
import { ArrowIcon, GitHubIcon } from "@/components/ui/Icons";

/** App-window project card: live preview, 3D tilt toward the pointer, "GitHub" cursor label. */
export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const outer = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const isPlaceholder = project.github === "#";

  useEffect(() => {
    const el = outer.current!;
    // pause the preview loops while off-screen
    el.setAttribute("data-paused", "");
    const io = new IntersectionObserver(([e]) =>
      e.isIntersecting ? el.removeAttribute("data-paused") : el.setAttribute("data-paused", ""),
    );
    io.observe(el);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return () => io.disconnect();
    const rx = gsap.quickTo(inner.current, "rotateX", { duration: 0.9, ease: "power3.out" });
    const ry = gsap.quickTo(inner.current, "rotateY", { duration: 0.9, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * 9);
      ry(px * 11);
      inner.current!.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
      inner.current!.style.setProperty("--my", `${(py + 0.5) * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const num = String(index + 1).padStart(2, "0");

  return (
    <article ref={outer} data-project className="group relative [perspective:1400px]" aria-labelledby={`project-${index}-title`}>
      <div
        ref={inner}
        className="glass spotlight relative overflow-hidden rounded-[18px] transition-[border-color] duration-500 will-change-transform [transform-style:preserve-3d] group-hover:border-line-strong"
      >
        {/* window chrome */}
        <div className="flex h-9 items-center gap-3 border-b border-line px-4">
          <span className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-line-strong transition-colors duration-500 group-hover:bg-rose/80" />
            <span className="h-2 w-2 rounded-full bg-line-strong transition-colors delay-75 duration-500 group-hover:bg-[#D197E0]" />
            <span className="h-2 w-2 rounded-full bg-line-strong transition-colors delay-150 duration-500 group-hover:bg-orchid/80" />
          </span>
          <span className="mono truncate text-[0.68rem] text-muted">
            project-{num} / {project.preview}
          </span>
          <span className="mono ml-auto text-[0.68rem] text-muted">{project.year}</span>
        </div>

        <div aria-hidden className="relative aspect-[16/9] border-b border-line bg-bg/40">
          <div className="grid-lines absolute inset-0 opacity-40 [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent)]" />
          <div className="relative h-full">
            <ProjectPreview kind={project.preview} />
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="flex items-baseline gap-3">
            <span className="mono text-[0.75rem] text-dim">{num}</span>
            <h3 id={`project-${index}-title`} className="text-[1.35rem] font-semibold tracking-[-0.03em] text-fg md:text-[1.5rem]">
              {project.title}
            </h3>
          </div>
          <p className="mt-2.5 max-w-[48ch] text-[0.95rem] leading-relaxed text-muted">{project.description}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tech stack">
            {project.tags.map((t) => (
              <li key={t} className="mono rounded-md border border-line bg-bg/50 px-2 py-1 text-[0.68rem] text-fg/80">
                {t}
              </li>
            ))}
          </ul>
          <a
            href={project.github}
            data-cursor="GitHub"
            {...(isPlaceholder ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            onClick={(e) => {
              if (isPlaceholder) e.preventDefault();
            }}
            aria-label={`View ${project.title} ${num} on GitHub${isPlaceholder ? " (link coming soon)" : " (opens in a new tab)"}`}
            className="mt-6 inline-flex items-center gap-2 text-[0.9rem] font-medium text-fg after:absolute after:inset-0 after:content-['']"
          >
            <GitHubIcon className="h-4 w-4" />
            <span className="link-underline">View on GitHub</span>
            <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
