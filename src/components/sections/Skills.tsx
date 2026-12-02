"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { skillGroups } from "@/data/skills";
import SectionHeader from "@/components/ui/SectionHeader";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

const LAYOUT = [
  "md:col-span-6 lg:col-span-7 lg:row-span-2",
  "md:col-span-3 lg:col-span-5",
  "md:col-span-3 lg:col-span-5",
  "md:col-span-3 lg:col-span-6",
  "md:col-span-3 lg:col-span-6",
];

export default function Skills() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]");
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        gsap.from(tiles, {
          z: -420,
          rotateX: 22,
          y: 140,
          opacity: 0,
          duration: 1.6,
          ease: "expo.out",
          stagger: { each: 0.11, from: "start" },
          scrollTrigger: { trigger: "[data-bento]", start: "top 82%", once: true },
          clearProps: "transform",
        });
        gsap.from("[data-chip]", {
          y: 16,
          opacity: 0,
          duration: 0.9,
          stagger: 0.02,
          delay: 0.5,
          scrollTrigger: { trigger: "[data-bento]", start: "top 82%", once: true },
        });
      });

      // spotlight follows the pointer inside each tile
      const handlers = tiles.map((tile) => {
        const move = (e: PointerEvent) => {
          const r = tile.getBoundingClientRect();
          tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
          tile.style.setProperty("--my", `${e.clientY - r.top}px`);
        };
        tile.addEventListener("pointermove", move);
        return () => tile.removeEventListener("pointermove", move);
      });
      return () => handlers.forEach((off) => off());
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1680px]">
        <SectionHeader index={3} label="Skills" />
        <Reveal shape="ellipse" className="mt-12 md:mt-16" duration={1.8}>
          <RevealHeading
            id="skills-title"
            segments={[{ text: "Skills" }]}
            className="font-display text-[clamp(3.5rem,11vw,11rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ivory"
          />
        </Reveal>

        <ul data-bento className="mt-16 grid grid-cols-1 gap-4 md:mt-24 md:grid-cols-6 md:gap-5 lg:grid-cols-12 [perspective:1800px]">
          {skillGroups.map((g, i) => {
            const lead = i === 0;
            return (
              <li
                key={g.title}
                data-tile
                className={`spotlight group relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-line bg-surface p-7 md:rounded-[28px] md:p-9 ${
                  lead ? "min-h-[420px] lg:min-h-[560px] lg:p-12" : "min-h-[240px]"
                } ${LAYOUT[i] ?? "md:col-span-3 lg:col-span-6"}`}
              >
                {lead && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-1/3 -left-1/4 h-2/3 w-2/3 bg-[radial-gradient(closest-side,rgb(199_91_120/0.2),rgb(199_91_120/0.07)_45%,transparent)]"
                  />
                )}
                <div className="relative flex items-start justify-between gap-6">
                  <h3
                    className={`font-display font-bold tracking-[-0.045em] text-ivory ${
                      lead ? "text-[clamp(3rem,6vw,6.5rem)] leading-[0.9]" : "text-[clamp(1.75rem,2.4vw,2.4rem)] leading-none"
                    }`}
                  >
                    {g.title.split(" / ").map((part, k, arr) => (
                      <span key={k}>
                        {part}
                        {k < arr.length - 1 && <span className="serif-accent px-[0.12em] font-normal"> / </span>}
                      </span>
                    ))}
                  </h3>
                  <span className="font-serif text-lg italic text-gold" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <ul className={`relative mt-10 flex flex-wrap ${lead ? "gap-2.5 md:gap-3" : "gap-2"}`}>
                  {g.items.map((item) => (
                    <li
                      key={item}
                      data-chip
                      className={`rounded-full border border-line bg-bg/40 text-ivory/90 transition-colors duration-500 group-hover:border-ivory/15 ${
                        lead ? "px-5 py-2.5 text-[1rem] md:text-[1.1rem]" : "px-4 py-2 text-[0.9rem]"
                      }`}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
