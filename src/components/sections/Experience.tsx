import type { ReactNode } from "react";
import { experience } from "@/data/experience";
import SectionHeader from "@/components/ui/SectionHeader";
import Timeline from "@/components/ui/Timeline";
import Reveal from "@/components/animations/Reveal";

/** First four-digit year in the period ("02/2023 – Present" → 2023). */
const startYear = (period: string) => period.match(/\d{4}/)?.[0] ?? "";

/** Wraps real figures that already appear in the text (50+, 30%, 1,000+, 99%) in a tangerine highlight. */
function withFigures(text: string): ReactNode[] {
  return text.split(/(\d[\d,]*\+?%?)/g).map((part, i) =>
    /^\d[\d,]*\+?%?$/.test(part) && /[+%]|,/.test(part) ? (
      <mark key={i} className="rounded-[2px] bg-transparent bg-[linear-gradient(transparent_58%,rgb(241_138_69/0.5)_58%)] px-0.5 font-semibold text-pearl">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/**
 * 04 Experience: an editorial career ledger. Desktop: the start year is set huge in serif and stays pinned
 * while the role's card scrolls past; a rail fills as you read and each node pops in. Content comes from
 * src/data/experience.ts unchanged.
 */
export default function Experience() {
  const total = experience.length;
  const since = Math.min(...experience.map((j) => Number(startYear(j.period))).filter(Boolean));
  return (
    <section id="experience" aria-labelledby="experience-title" className="surface-graphite grain curtain z-10 px-5 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28">
      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeader
          index={4}
          label="Experience"
          id="experience-title"
          title="Where I've"
          accent="built things."
          aside={
            <Reveal variant="right" as="p" className="mono text-pearl-dim lg:pb-4">
              {String(total).padStart(2, "0")} roles · since {since}
            </Reveal>
          }
        />

        <Timeline className="mt-16 md:mt-24" railClassName="left-[7px] lg:left-[calc(33.333%+7px)]">
          {experience.map((job, idx) => {
            const year = startYear(job.period);
            return (
              <li key={job.role} className="relative grid pb-16 pl-10 last:pb-0 md:pb-24 lg:grid-cols-12 lg:pl-0">
                {/* node */}
                <span
                  aria-hidden
                  data-reveal="pop"
                  className={`absolute left-0 top-2 z-[1] flex h-[15px] w-[15px] items-center justify-center rounded-full border lg:left-[33.333%] ${
                    job.current ? "border-flame bg-graphite-2" : "border-stone bg-graphite-2"
                  }`}
                >
                  <span className={`h-[7px] w-[7px] rounded-full ${job.current ? "pulse-dot relative bg-flame text-tangerine" : "bg-stone"}`} />
                </span>

                {/* date column (sticky on desktop) */}
                <div className="lg:col-span-4 lg:pr-14">
                  <div className="lg:sticky lg:top-32">
                    <Reveal variant="mask">
                      <p className="font-heading tabular text-[clamp(3.25rem,6vw,6rem)] font-medium leading-[0.85] tracking-[-0.06em] text-pearl">
                        {year}
                      </p>
                    </Reveal>
                    <Reveal variant="fade" delay={0.2} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                      {job.current && (
                        <span className="mono inline-flex items-center gap-1.5 rounded-full border border-tangerine/40 bg-tangerine/10 px-3 py-1.5 text-pearl">
                          <span className="h-1 w-1 rounded-full bg-tangerine" />
                          Current
                        </span>
                      )}
                    </Reveal>
                  </div>
                </div>

                {/* role card */}
                <div className="mt-8 lg:col-span-8 lg:mt-0 lg:pl-16">
                  <Reveal variant="up">
                  <div className="card card-lift rounded-[1.5rem] p-6 md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                      <p className="mono text-tangerine">
                        {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                      </p>
                      <p className="tabular text-[1rem] font-medium text-pearl-dim">
                        {job.period}
                        {job.duration && <span> · {job.duration}</span>}
                      </p>
                    </div>
                    <h3 className="t-title mt-4 text-pearl">{job.role}</h3>
                    <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-[1rem]">
                      <span className="font-semibold text-tangerine">{job.company}</span>
                      {job.location && <span className="text-pearl-dim">· {job.location}</span>}
                    </p>
                    <ol className="mt-6 border-t border-pearl/10">
                      {job.points.map((pt, i) => (
                        <li key={pt} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-pearl/10 py-4 text-[1.0625rem] leading-[1.65] text-pearl/90 last:border-b-0 last:pb-0">
                          <span className="mono pt-1 text-tangerine">{String(i + 1).padStart(2, "0")}</span>
                          <span>{withFigures(pt)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  </Reveal>
                </div>
              </li>
            );
          })}
        </Timeline>
      </div>
    </section>
  );
}
