import type { CSSProperties } from "react";
import { projects } from "@/data/projects";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";
import Reveal from "@/components/animations/Reveal";

/**
 * 05 Projects: a gallery of large case-study cards. Tablet/desktop: each card pins below the navbar and the next
 * one slides over it while the earlier card scales back and dims (GSAP, [data-fx="stack"] in scrollfx.ts); each
 * preview opens out of an inset mask as it arrives ([data-fx="clip-grow"]). Phones get a simple list.
 */
export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="surface-carbon grain on-dark curtain z-10 px-5 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28">
      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeader
          index={5}
          label="Projects"
          id="projects-title"
          title="Selected"
          accent="case studies."
          dark
          aside={
            <Reveal variant="right" className="flex items-end gap-4 lg:pb-3">
              <span className="font-heading tabular text-[clamp(3.5rem,6vw,5.5rem)] font-medium leading-[0.8] tracking-[-0.06em] text-tangerine">{String(projects.length).padStart(2, "0")}</span>
              <span className="mono pb-1 text-pearl-dim">
                Projects
                <br />
                in focus
              </span>
            </Reveal>
          }
        />

        <ul data-fx="stack" className="mt-14 space-y-6 md:mt-20 md:space-y-10">
          {projects.map((p, i) => (
            <li
              key={i}
              data-stack-card
              data-reveal="tilt"
              className="md:sticky md:top-[var(--stack-top)]"
              style={{ "--stack-top": `calc(6.5rem + ${i * 16}px)` } as CSSProperties}
            >
              <div data-stack-inner className="relative origin-top">
                <ProjectCard project={p} index={i} total={projects.length} />
                <span aria-hidden data-stack-shade className="pointer-events-none absolute inset-0 rounded-[2rem] bg-carbon-2 opacity-0" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
