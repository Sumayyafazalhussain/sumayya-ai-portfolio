import type { CSSProperties } from "react";
import { skillGroups } from "@/data/skills";
import SectionHeader from "@/components/ui/SectionHeader";
import { SparkIcon } from "@/components/ui/Icons";

/** Repeats a list until it has at least `min` entries, so each marquee copy is wider than its row. */
function fill(items: string[], min = 10) {
  const out: string[] = [];
  while (out.length < min) out.push(...items);
  return out;
}

/** Pill whose fill rises from the bottom (background, no extra element) and pops slightly on hover. */
function Pill({ label, deep }: { label: string; deep?: boolean }) {
  return (
    <li
      className={`skill-pill shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-[0.92rem] ${
        deep ? "skill-pill--deep border-cream/25 text-cream hover:border-pink hover:text-deep" : "border-line-strong bg-cream text-ink hover:border-wine hover:text-cream"
      }`}
    >
      {label}
    </li>
  );
}

/**
 * Skills as infinite marquee rows (one per group, alternating directions) that speed up with scroll velocity
 * (see .vel-marquee in scrollfx.ts) and pause on hover. Screen readers and reduced motion get a plain,
 * wrapped list of the same skills instead.
 */
export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={3} label="Skills" id="skills-title" title="The stack I" accent="ship with." doodle="circle" />

        <div className="mt-10 space-y-2.5 md:mt-12">
          {skillGroups.map((g, i) => {
            const deep = !!g.featured;
            const loop = fill(g.items);
            return (
              <div
                key={g.id}
                data-reveal="up"
                style={{ "--d": `${i * 0.07}s` } as CSSProperties}
                className={`skill-row grid items-center gap-3 overflow-hidden rounded-[20px] p-3 md:grid-cols-[14rem_1fr] md:gap-4 md:py-2.5 md:pl-6 ${
                  deep ? "deep-surface on-deep shadow-[0_30px_60px_-36px_rgb(74_20_32/0.9)]" : "border border-line bg-sand"
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 px-1 md:block md:px-0">
                  <h3 className={`font-display inline-flex items-center gap-2 text-[1.5rem] leading-none md:text-[1.65rem] ${deep ? "text-cream" : "text-wine"}`}>
                    {g.title}
                    {deep && <SparkIcon className="h-3.5 w-3.5 text-pink" />}
                  </h3>
                  {deep ? (
                    <p className="hidden text-[0.82rem] text-cream-dim sm:block md:mt-1.5">I handle deployment myself.</p>
                  ) : (
                    <p className="text-[0.8rem] tabular-nums text-muted md:mt-1.5">{String(g.items.length).padStart(2, "0")} tools</p>
                  )}
                </div>

                {/* accessible list (visible with reduced motion) */}
                <ul className="skill-static flex-wrap gap-2" aria-label={`${g.title} skills`}>
                  {g.items.map((item) => (
                    <Pill key={item} label={item} deep={deep} />
                  ))}
                </ul>

                {/* decorative marquee */}
                <div aria-hidden className="skill-marq marquee-fade overflow-hidden py-1">
                  <div
                    className="vel-marquee skill-track flex w-max"
                    style={{ animationDuration: `${loop.length * 3.2}s`, animationDirection: i % 2 ? "reverse" : "normal" } as CSSProperties}
                  >
                    {[0, 1].map((k) => (
                      <ul key={k} className="flex shrink-0 gap-2 pr-2">
                        {loop.map((item, j) => (
                          <Pill key={`${item}-${j}`} label={item} deep={deep} />
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
