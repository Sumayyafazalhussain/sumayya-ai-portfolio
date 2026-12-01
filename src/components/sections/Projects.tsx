"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { projects, moreOnGithub } from "@/data/projects";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

export default function Projects() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // desktop: the section pins and the track slides horizontally
      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const pin = root.current!.querySelector<HTMLElement>("[data-pin]")!;
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.utils.toArray<HTMLElement>("[data-slot]").forEach((slot) => {
          gsap.fromTo(
            slot,
            { rotateY: -24, xPercent: 18, opacity: 0.25, transformOrigin: "0% 50%" },
            {
              rotateY: 0,
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: slot, containerAnimation: slide, start: "left 100%", end: "left 60%", scrub: true },
            },
          );
        });
      });

      // mobile / tablet: cards rise in as you scroll
      mm.add(`not all and ${MQ.desktop}, ${MQ.reduced}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-slot]").forEach((slot) => {
          if (window.matchMedia(MQ.reduced).matches) return;
          gsap.from(slot, { y: 80, opacity: 0, duration: 1.3, scrollTrigger: { trigger: slot, start: "top 88%", once: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative">
      <div data-pin className="relative py-28 md:py-40 lg:motion-safe:flex lg:motion-safe:h-screen lg:motion-safe:items-center lg:motion-safe:overflow-hidden lg:motion-safe:py-0">
        <div
          data-track
          className="flex flex-col gap-16 px-5 md:px-10 lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-[4vw] lg:motion-safe:pl-10 lg:motion-safe:pr-[10vw] [perspective:2000px]"
        >
          <div className="shrink-0 lg:motion-safe:w-[min(38vw,600px)]">
            <SectionHeader index={5} label="Projects" />
            <Reveal shape="diagonal" className="mt-12 md:mt-16" duration={1.8}>
              <RevealHeading
                id="projects-title"
                segments={[{ text: "Projects" }]}
                className="font-display text-[clamp(3.5rem,10vw,10rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ivory"
              />
            </Reveal>
            <p className="mt-8 flex items-center gap-4 text-muted">
              <span className="font-serif text-3xl italic text-gold">({String(projects.length).padStart(2, "0")})</span>
            </p>
          </div>

          {projects.map((p, i) => (
            <div key={i} data-slot className="w-full shrink-0 md:max-w-[640px] lg:motion-safe:w-[min(34vw,560px)]">
              <ProjectCard project={p} index={i} />
            </div>
          ))}

          <div data-slot className="flex shrink-0 items-center lg:motion-safe:w-[min(30vw,460px)]">
            <a
              href={moreOnGithub.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="GitHub"
              className="group flex items-center gap-5 font-display text-[clamp(2.4rem,4.4vw,4.6rem)] font-bold leading-none tracking-[-0.045em] text-ivory transition-colors duration-500 hover:text-rose"
            >
              <span className="link-underline">{moreOnGithub.label}</span>
              <span
                aria-hidden
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-ivory/25 transition-all duration-700 ease-[var(--ease-silk)] group-hover:rotate-45 group-hover:border-rose md:h-20 md:w-20"
              >
                <svg viewBox="0 0 16 16" className="h-5 w-5 -rotate-45">
                  <path d="M2 8h12M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
