"use client";

import { useRef } from "react";
import { gsap, useLazyGSAP, MQ } from "@/lib/gsap";
import { education } from "@/data/education";
import SectionHeader from "@/components/ui/SectionHeader";

/** Minimal credential cards; the verified seal draws itself and the tick lands as each card arrives. */
export default function Education() {
  const root = useRef<HTMLElement>(null);

  useLazyGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-cred]").forEach((card, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 82%", once: true }, delay: i * 0.12 });
          tl.from(card, { y: 40, opacity: 0, duration: 1.1 })
            .fromTo(card.querySelector("[data-seal-ring]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0.2)
            .fromTo(card.querySelector("[data-seal-tick]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power3.out" }, 1.05)
            .fromTo(card.querySelector("[data-seal]"), { scale: 0.8, rotate: -40 }, { scale: 1, rotate: 0, duration: 1.3, ease: "expo.out" }, 0.2)
            .from(card.querySelector("[data-verified]"), { opacity: 0, x: -8, duration: 0.6 }, 1.2)
            .fromTo(card.querySelector("[data-shine]"), { xPercent: -120, opacity: 1 }, { xPercent: 340, duration: 1.2, ease: "power2.inOut" }, 1.1)
            .to(card.querySelector("[data-shine]"), { opacity: 0, duration: 0.3 });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="relative px-5 py-28 md:px-8 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader index={6} label="Education & Certification" id="education-title" title="Credentials." />

        <ul className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2">
          {education.map((e, i) => (
            <li key={e.title} data-cred className="glass group relative overflow-hidden rounded-2xl p-6 md:p-8">
              <span
                aria-hidden
                data-shine
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 opacity-0 bg-[linear-gradient(100deg,transparent,rgb(183_148_246/0.08),transparent)]"
              />
              <div className="flex items-start justify-between gap-6">
                <span className="mono text-[0.72rem] text-muted">
                  {String(i + 1).padStart(2, "0")} · {e.kind.toLowerCase()}
                </span>
                <svg data-seal aria-hidden viewBox="0 0 48 48" className="h-12 w-12 shrink-0">
                  <defs>
                    <linearGradient id={`seal-${i}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#F59AC2" />
                      <stop offset="1" stopColor="#B794F6" />
                    </linearGradient>
                  </defs>
                  {/* scalloped verification seal */}
                  <path
                    data-seal-ring
                    pathLength={1}
                    strokeDasharray="1 1"
                    d="M24 3.5l4.1 3 5-.7 2 4.6 4.6 2-.7 5 3 4.1-3 4.1.7 5-4.6 2-2 4.6-5-.7-4.1 3-4.1-3-5 .7-2-4.6-4.6-2 .7-5-3-4.1 3-4.1-.7-5 4.6-2 2-4.6 5 .7z"
                    fill="none"
                    stroke={`url(#seal-${i})`}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path
                    data-seal-tick
                    pathLength={1}
                    strokeDasharray="1 1"
                    d="M16.5 24.5l5 5 10-11"
                    fill="none"
                    stroke="#EDEDEF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="mt-10 max-w-[22ch] text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-[1.12] tracking-[-0.035em] text-fg">
                {e.title}
              </h3>
              <p data-verified className="mono mt-5 inline-flex items-center gap-2 text-[0.72rem] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-orchid" />
                verified {e.kind === "Degree" ? "degree" : "certification"}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
