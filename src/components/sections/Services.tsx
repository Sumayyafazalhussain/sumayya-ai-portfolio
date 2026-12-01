"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { services } from "@/data/services";
import SectionHeader from "@/components/ui/SectionHeader";
import ServiceIcon from "@/components/ui/ServiceIcon";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

export default function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        cards.forEach((card, i) => {
          const inner = card.querySelector<HTMLElement>("[data-card-inner]")!;
          const shade = card.querySelector<HTMLElement>("[data-card-shade]")!;
          const strokes = card.querySelectorAll("[data-draw]:not([stroke-dasharray])");

          // icon draws itself as its card arrives
          gsap.fromTo(
            strokes,
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 2,
              ease: "power2.inOut",
              stagger: 0.06,
              scrollTrigger: { trigger: card, start: "top 75%", once: true },
            },
          );
          gsap.from(card.querySelectorAll("[data-card-text]"), {
            y: 40,
            opacity: 0,
            duration: 1.2,
            stagger: 0.08,
            scrollTrigger: { trigger: card, start: "top 75%", once: true },
          });

          // stacked: as the next card slides over, this one sinks back
          const next = cards[i + 1];
          if (!next) return;
          gsap
            .timeline({
              scrollTrigger: { trigger: next, start: "top bottom", end: "top top+=120", scrub: true },
            })
            .to(inner, { scale: 0.9 + i * 0.015, rotateX: 6, ease: "none" }, 0)
            .to(shade, { opacity: 0.65, ease: "none" }, 0);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1680px]">
        <SectionHeader index={2} label="Services" />
        <Reveal shape="left" className="mt-12 md:mt-16">
          <RevealHeading
            id="services-title"
            segments={[{ text: "Services" }]}
            className="font-display text-[clamp(3.5rem,11vw,11rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ivory"
          />
        </Reveal>

        <ol className="relative mt-16 md:mt-24 [perspective:1600px]">
          {services.map((s, i) => (
            <li
              key={s.title}
              data-card
              className="sticky mb-6 md:mb-10"
              style={{ top: `calc(6.5rem + ${i * 1.75}rem)` }}
            >
              <article
                data-card-inner
                className="relative flex min-h-[min(72vh,640px)] origin-top flex-col overflow-hidden rounded-[28px] border border-line bg-surface p-7 will-change-transform md:rounded-[36px] md:p-12 lg:p-16"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-[20%] -top-[30%] h-[80%] w-[60%] rounded-full bg-glow/10 blur-[100px]"
                />
                <div className="relative flex items-center gap-5" data-card-text>
                  <span className="font-serif text-xl italic text-gold md:text-2xl">({String(i + 1).padStart(2, "0")})</span>
                  <span aria-hidden className="h-px flex-1 bg-line" />
                </div>

                <div className="relative mt-10 grid flex-1 gap-10 md:mt-14 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-8">
                    <h3
                      data-card-text
                      className="font-display text-[clamp(2.2rem,5.4vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-ivory"
                    >
                      {s.title}
                    </h3>
                    <p data-card-text className="mt-6 max-w-[42ch] text-lg leading-relaxed text-muted md:mt-8 md:text-xl">
                      {s.description}
                    </p>
                  </div>
                  <div className="flex justify-start md:col-span-4 md:justify-end">
                    <ServiceIcon name={s.icon} className="h-32 w-32 md:h-48 md:w-48 lg:h-56 lg:w-56" />
                  </div>
                </div>
                <div data-card-shade aria-hidden className="pointer-events-none absolute inset-0 bg-bg opacity-0" />
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
