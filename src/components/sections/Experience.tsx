"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { experience } from "@/data/experience";
import SectionHeader from "@/components/ui/SectionHeader";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

const MARK = "top 68%"; // the line's leading edge sits at 68% of the viewport

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-line-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-timeline]", start: MARK, end: "bottom 68%", scrub: 0.4 },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-role]").forEach((role) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: role, start: MARK, once: true } });
          tl.fromTo(
            role.querySelector("[data-node]"),
            { scale: 0, backgroundColor: "#2B2226" },
            { scale: 1, backgroundColor: "#E9A3B4", duration: 0.8, ease: "back.out(3)" },
          )
            .fromTo(role.querySelector("[data-node-ring]"), { scale: 0.4, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 1.4, ease: "expo.out" }, 0)
            .fromTo(
              role.querySelector("[data-role-body]"),
              { clipPath: "inset(0% 0% 100% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", clearProps: "clipPath" },
              0.05,
            )
            .from(role.querySelectorAll("[data-role-meta]"), { opacity: 0, x: -24, duration: 1.2, stagger: 0.08 }, 0.15)
            .from(role.querySelectorAll("[data-point]"), { opacity: 0, y: 18, filter: "blur(6px)", duration: 1, stagger: 0.07 }, 0.45);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1680px]">
        <SectionHeader index={4} label="Experience" />
        <Reveal shape="down" className="mt-12 md:mt-16">
          <RevealHeading
            id="experience-title"
            segments={[{ text: "Experience" }]}
            className="font-display text-[clamp(3.2rem,11vw,11rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ivory"
          />
        </Reveal>

        <ol data-timeline className="relative mt-20 md:mt-28">
          {/* the line: hairline track + champagne fill that draws itself */}
          <div aria-hidden className="absolute bottom-0 left-[7px] top-2 w-px bg-line md:left-[calc(33.333%+7px)]">
            <div data-line-fill className="h-full w-full origin-top bg-gold" />
          </div>

          {experience.map((job) => (
            <li key={job.role} data-role className="relative grid gap-6 pb-20 pl-10 last:pb-0 md:grid-cols-12 md:gap-6 md:pb-32 md:pl-0">
              <span aria-hidden className="absolute left-0 top-2 h-[15px] w-[15px] md:left-[33.333%]">
                <span data-node-ring className="absolute inset-0 rounded-full border border-rose" />
                <span data-node className="absolute inset-0 rounded-full bg-rose ring-4 ring-bg" />
              </span>

              <div className="md:col-span-4 md:pr-16">
                <p data-role-meta className="font-serif text-[clamp(1.6rem,2.6vw,2.6rem)] italic leading-none text-ivory">
                  {job.period}
                </p>
                {job.duration && (
                  <p data-role-meta className="eyebrow mt-4">
                    {job.duration}
                  </p>
                )}
              </div>

              <div data-role-body className="md:col-span-7 md:col-start-6">
                <h3 className="font-display text-[clamp(1.9rem,3.6vw,3.6rem)] font-bold leading-[1] tracking-[-0.04em] text-ivory">
                  {job.role}
                </h3>
                <p data-role-meta className="mt-4 flex flex-wrap items-center gap-3 text-muted">
                  {job.company && <span className="text-ivory/90">{job.company}</span>}
                  {job.company && <span aria-hidden className="h-1 w-1 rotate-45 bg-gold/70" />}
                  <span>{job.location}</span>
                </p>
                <ul className="mt-9 space-y-5 border-t border-line pt-9">
                  {job.points.map((p) => (
                    <li key={p} data-point className="grid grid-cols-[1.75rem_1fr] text-[1.05rem] leading-relaxed text-ivory/85 md:text-[1.12rem]">
                      <span aria-hidden className="mt-[0.8em] h-px w-3 bg-gold" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
