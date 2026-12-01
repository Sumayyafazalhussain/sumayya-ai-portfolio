"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { about } from "@/data/about";
import SectionHeader from "@/components/ui/SectionHeader";
import SlotCounter from "@/components/ui/SlotCounter";
import MorphWord, { morphTimeline } from "@/components/animations/MorphWord";
import Reveal from "@/components/animations/Reveal";

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const text = root.current!.querySelector<HTMLElement>("[data-statement]")!;
        // lines rise out of their own masks, then the accent phrases morph to serif
        const split = SplitText.create(text.querySelectorAll("[data-plain]"), {
          type: "words",
          wordsClass: "inline-block",
          aria: "none",
        });
        const words = [...split.words, ...text.querySelectorAll("[data-morph]")].sort((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        );
        gsap.set(words, { opacity: 0.12 });
        gsap.to(words, {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: text, start: "top 78%", end: "bottom 55%", scrub: 0.6 },
        });
        gsap.timeline({ scrollTrigger: { trigger: text, start: "top 55%", once: true } }).add(
          morphTimeline(text.querySelectorAll("[data-morph]"), 0.25),
        );

        gsap.from("[data-stat]", {
          y: 60,
          opacity: 0,
          duration: 1.4,
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-stats]", start: "top 85%", once: true },
        });
        gsap.from("[data-stat-line]", {
          scaleX: 0,
          duration: 1.6,
          ease: "expo.inOut",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-stats]", start: "top 85%", once: true },
        });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative px-5 py-28 md:px-10 md:py-44">
      <div className="mx-auto max-w-[1680px]">
        <SectionHeader index={1} label="About" />
        <h2 id="about-title" className="sr-only">
          About
        </h2>

        <Reveal shape="up" className="mt-16 md:mt-24 md:grid md:grid-cols-12 md:gap-6">
          <p
            data-statement
            className="font-display text-[clamp(1.75rem,3.6vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.035em] text-ivory md:col-span-11 md:col-start-2 lg:col-span-10 lg:col-start-3"
          >
            {about.paragraph.map((s, i) =>
              s.accent ? (
                <MorphWord key={i} text={s.text} />
              ) : (
                <span key={i} data-plain>
                  {s.text}
                </span>
              ),
            )}
          </p>
        </Reveal>

        <dl data-stats className="mt-24 grid grid-cols-2 gap-x-6 gap-y-14 md:mt-36 md:grid-cols-12">
          {about.stats.map((stat, i) => (
            <div
              key={stat.label}
              data-stat
              className={`md:col-span-3 ${i % 2 === 1 ? "md:translate-y-16" : ""}`}
            >
              <span data-stat-line className="block h-px origin-left bg-line" aria-hidden />
              <dt className="eyebrow mt-5">{stat.label}</dt>
              <dd className="mt-3 font-display text-[clamp(3.5rem,8vw,8.5rem)] font-bold leading-none tracking-[-0.06em] text-ivory">
                <SlotCounter value={stat.value} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
