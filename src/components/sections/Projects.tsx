"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { projects, moreOnGithub } from "@/data/projects";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";
import MagneticButton from "@/components/ui/MagneticButton";
import { GitHubIcon } from "@/components/ui/Icons";

/**
 * Desktop: the section pins and the row of app windows travels sideways with scroll.
 * Mobile / reduced motion: a simple vertical stack.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const t = track.current!;
        const distance = () => Math.max(0, t.scrollWidth - window.innerWidth + 64);
        const tween = gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
          },
        });
        gsap.from("[data-project]", {
          y: 80,
          opacity: 0,
          duration: 1.3,
          stagger: 0.08,
          scrollTrigger: { trigger: pin.current, start: "top 75%", once: true },
        });
        return () => tween.scrollTrigger?.kill();
      });

      mm.add(`${MQ.motion} and (max-width: 1023px)`, () => {
        gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) =>
          gsap.from(card, { y: 50, opacity: 0, duration: 1.1, scrollTrigger: { trigger: card, start: "top 88%", once: true } }),
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionHeader
          index={5}
          label="Projects"
          id="projects-title"
          title="Selected"
          accent="work."
          lede="A few builds, shown as the apps they are. Swap in real projects in src/data/projects.ts."
        />
      </div>

      <div ref={pin} className="relative mt-14 md:mt-20 lg:flex lg:flex-col lg:justify-center lg:overflow-x-auto lg:[html.js-anim_&]:h-[100svh] lg:[html.js-anim_&]:overflow-hidden">
        <div
          ref={track}
          className="grid gap-5 px-5 md:px-8 lg:flex lg:w-max lg:gap-6 lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))] lg:pr-8"
        >
          {projects.map((p, i) => (
            <div key={i} className="lg:w-[min(560px,42vw)] lg:shrink-0">
              <ProjectCard project={p} index={i} />
            </div>
          ))}
          <div className="flex items-center justify-center py-6 lg:w-[min(360px,28vw)] lg:shrink-0 lg:py-0">
            <div className="text-center">
              <p className="label">more builds</p>
              <MagneticButton
                className="mt-5"
                label={moreOnGithub.label}
                href={moreOnGithub.href}
                external
                variant="ghost"
                cursor="GitHub"
                icon={<GitHubIcon className="h-4 w-4" />}
              />
            </div>
          </div>
        </div>

        <div aria-hidden className="mx-auto mt-10 hidden w-full max-w-[1440px] items-center gap-4 px-8 lg:flex">
          <span className="mono text-[0.7rem] text-muted">scroll</span>
          <div className="h-px flex-1 bg-line">
            <div ref={bar} className="bg-accent h-full origin-left" style={{ transform: "scaleX(0)" }} />
          </div>
          <span className="mono text-[0.7rem] text-muted">{String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}
