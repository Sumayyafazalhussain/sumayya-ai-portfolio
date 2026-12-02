import { projects } from "@/data/projects";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={5} label="Projects" id="projects-title" title="Selected" accent="work." doodle="circle" />

        <Stagger as="ul" className="mt-12 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-6" gap={0.08}>
          {projects.map((p, i) => (
            <StaggerItem
              as="li"
              key={i}
              index={i}
              className={`${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === projects.length - 1 && projects.length % 2 === 1 ? "md:col-span-2 lg:col-span-2" : ""}`}
            >
              <ProjectCard project={p} index={i} wide={i < 2} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
