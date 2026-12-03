import type { CSSProperties } from "react";
import { projects } from "@/data/projects";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";

/**
 * Projects as sticky stacking cards (tablet/desktop): each card pins below the navbar and the next one slides
 * over it, while the earlier card scales back and dims (GSAP, see [data-fx="stack"] in scrollfx.ts).
 * Phones get a simple list.
 */
export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={5} label="Projects" id="projects-title" title="Selected" accent="work." doodle="circle" />

        <ul data-fx="stack" className="mt-10 space-y-4 md:mt-12 md:space-y-8">
          {projects.map((p, i) => (
            <li
              key={i}
              data-stack-card
              data-reveal="up"
              className="md:sticky md:top-[var(--stack-top)]"
              style={{ "--stack-top": `calc(6rem + ${i * 14}px)` } as CSSProperties}
            >
              <div data-stack-inner className="relative origin-top">
                <ProjectCard project={p} index={i} total={projects.length} />
                <span aria-hidden data-stack-shade className="pointer-events-none absolute inset-0 rounded-[26px] bg-deep opacity-0" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
