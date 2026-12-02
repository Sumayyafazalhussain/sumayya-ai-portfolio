"use client";

import { useRef } from "react";
import { gsap, useLazyGSAP, MQ } from "@/lib/gsap";
import { experience } from "@/data/experience";
import SectionHeader from "@/components/ui/SectionHeader";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Career as a git log: the branch line draws itself with scroll, commits light up as it reaches them. */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useLazyGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-branch-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-log]", start: "top 65%", end: "bottom 65%", scrub: 0.4 },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-commit]").forEach((c) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: "top 65%", once: true } });
          tl.fromTo(c.querySelector("[data-dot]"), { scale: 0.4 }, { scale: 1, duration: 0.8, ease: "back.out(3)" })
            .to(c.querySelector("[data-dot]"), { borderColor: "#B794F6", duration: 0.4 }, 0)
            .from(c.querySelectorAll("[data-rise]"), { y: 24, opacity: 0, duration: 1, stagger: 0.06 }, 0)
            .from(c.querySelectorAll("[data-diff]"), { x: -12, opacity: 0, duration: 0.7, stagger: 0.05 }, 0.25);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="relative px-5 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeader index={4} label="Experience" id="experience-title" title="Shipped," accent="in order." />
              <p className="mono mt-8 text-[0.8rem] text-muted">
                <span className="text-dim">$</span> git log --graph <span className="text-fg">career</span>
              </p>
            </div>
          </div>

          <ol data-log className="relative lg:col-span-8">
            {/* branch line */}
            <span aria-hidden className="absolute bottom-6 left-[7px] top-3 w-px bg-line" />
            <span aria-hidden data-branch-fill className="absolute bottom-6 left-[7px] top-3 w-px origin-top bg-[linear-gradient(to_bottom,#F59AC2,#B794F6)]" />

            {experience.map((job, i) => (
              <li key={job.hash} data-commit className="relative pb-16 pl-10 last:pb-0 md:pl-14">
                <span
                  aria-hidden
                  data-dot
                  className={`absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-line-strong bg-bg ${
                    job.current ? "shadow-[0_0_0_4px_rgb(183_148_246/0.15),0_0_24px_rgb(245_154_194/0.45)]" : ""
                  }`}
                />
                <p data-rise className="mono flex flex-wrap items-center gap-2 text-[0.74rem] text-muted">
                  <span className="text-orchid">commit {job.hash}</span>
                  {job.current ? (
                    <span className="rounded-full border border-rose/40 bg-rose/10 px-2 py-0.5 text-[0.68rem] text-rose">
                      HEAD → present
                    </span>
                  ) : (
                    <span className="rounded-full border border-line-strong px-2 py-0.5 text-[0.68rem] text-muted">
                      {slug(job.company)}
                    </span>
                  )}
                  {i === 0 && <span className="sr-only">(current role)</span>}
                </p>

                <h3 data-rise className="mt-4 text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-fg">
                  {job.role}
                </h3>
                <p data-rise className="mt-2 text-[1rem] text-fg/80">
                  {[job.company !== "Freelance" ? job.company : null, job.location].filter(Boolean).join(" · ") || "Freelance"}
                </p>
                <p data-rise className="mono mt-1.5 text-[0.76rem] text-muted">
                  <span className="text-dim">Date:</span> {job.period}
                  {job.duration && <span className="text-dim"> ({job.duration})</span>}
                </p>

                <ul className="mt-6 space-y-2.5 border-l border-line pl-4 md:pl-5">
                  {job.points.map((p) => (
                    <li key={p} data-diff className="flex gap-3 text-[0.98rem] leading-relaxed text-fg/85">
                      <span aria-hidden className="mono shrink-0 select-none text-orchid">
                        +
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
