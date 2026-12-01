"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { education } from "@/data/education";
import SectionHeader from "@/components/ui/SectionHeader";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

export default function Education() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-edu]").forEach((row, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } });
          tl.from(row.querySelector("[data-edu-line]"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, i * 0.04)
            .fromTo(
              row.querySelector("[data-edu-body]"),
              { clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" },
              0.15 + i * 0.04,
            );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1680px]">
        <SectionHeader index={6} label="Education" />
        <Reveal shape="right" className="mt-12 md:mt-16">
          <RevealHeading
            id="education-title"
            segments={[{ text: "Education " }, { text: "&", accent: true }, { text: " Certifications" }]}
            className="font-display text-[clamp(2.6rem,7.4vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-ivory"
          />
        </Reveal>

        <ul className="mt-16 md:mt-24">
          {education.map((e, i) => (
            <li key={e.title} data-edu className="group relative">
              <span data-edu-line aria-hidden className="block h-px origin-left bg-line transition-colors duration-700 group-hover:bg-gold/50" />
              <div data-edu-body className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 py-8 md:grid-cols-12 md:items-baseline md:gap-6 md:py-10">
                <span aria-hidden className="font-serif text-lg italic text-gold md:col-span-1">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="md:col-span-6">
                  <h3 className="font-display text-[clamp(1.4rem,2.4vw,2.3rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ivory transition-transform duration-700 ease-[var(--ease-silk)] md:group-hover:translate-x-3">
                    {e.title}
                  </h3>
                  {e.detail && <p className="mt-2 text-muted">{e.detail}</p>}
                </div>
                <p className="col-start-2 text-muted md:col-span-3 md:col-start-8">{e.org}</p>
                <p className="col-start-2 text-ivory/80 md:col-span-2 md:col-start-11 md:text-right">
                  {e.period && <span className="font-serif text-lg italic">{e.period}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-px bg-line" />
      </div>
    </section>
  );
}
