import { about } from "@/data/about";
import { person } from "@/data/site";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal, { Line, Stagger } from "@/components/animations/Reveal";
import Counter from "@/components/animations/Counter";
import FillText from "@/components/animations/FillText";
import Doodle from "@/components/animations/Doodle";
import MugStatic from "@/components/ui/MugStatic";


/**
 * 01 About: an editorial spread. Graphite rises over the hero like a curtain; the role is set large in serif beside the story, which fills word by word; the figures land as a ruled
 * ledger whose hairlines draw themselves before the numbers count up.
 */
export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="surface-graphite curtain grain z-10 overflow-hidden px-5 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28">

      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeader index={1} label="About" id="about-title" title={about.title} accent={about.titleAccent} />

        <div className="mt-16 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-10">
          {/* role statement: large serif type, the role phrase in Tangerine with a drawn underline */}
          <div className="lg:col-span-5">
            <div data-speed="0.08" className="lg:sticky lg:top-32">
              <Reveal variant="fade" as="p" className="mono text-tangerine">
                Role
              </Reveal>
              <Reveal variant="up" delay={0.05} className="mt-5">
                <FillText
                  text={about.paragraphs[1]}
                  className="font-heading text-[clamp(1.75rem,2.5vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.035em] text-pearl"
                  emphasis={{
                    phrase: "Forward Deployed Engineer",
                    render: (words) => (
                      <strong className="t-accent relative inline text-tangerine">
                        {words}
                        <Doodle kind="underline" className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-full" delay={0.6} strokeWidth={1.6} />
                      </strong>
                    ),
                  }}
                />
              </Reveal>
              <Reveal variant="fade" delay={0.3} className="mono mt-8 flex items-center gap-3 text-pearl-dim">
                <span aria-hidden className="block h-px w-8 bg-flame" />
                {person.location}
              </Reveal>
            </div>
          </div>

          {/* story */}
          <div className="lg:col-span-7">
            <Reveal variant="blur">
              <FillText
                text={about.paragraphs[0]}

                fillTo="#F5EDE1"
                className="max-w-[44ch] text-[clamp(1.1875rem,1.5vw,1.5rem)] font-medium leading-[1.55] tracking-[-0.012em] text-pearl-dim"
              />
            </Reveal>

            <Stagger as="ol" className="mt-14 grid gap-8 sm:grid-cols-3 sm:gap-6">
              {about.pillars.map((p, i) => (
                <li key={p.title} className="border-t border-pearl/12 pt-5">
                  <p className="mono text-tangerine">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="t-title mt-3">{p.title}</h3>
                  <p className="mt-2 text-[1.0625rem] leading-[1.6] text-pearl-dim">{p.text}</p>
                </li>
              ))}
            </Stagger>
          </div>
        </div>

        {/* figures ledger */}
        <div className="mt-24 md:mt-32">
          <div className="flex items-end justify-between gap-6">
            <Reveal variant="left" as="p" className="mono text-tangerine">
              By the numbers
            </Reveal>
            {/* the coffee mug's first resting place: an empty box rising from this row into the margin above it.
                Static SVG on phones, tablets and with reduced motion; on desktop the live 3D mug takes over here. */}
            <div aria-hidden className="relative min-w-0 flex-1 self-stretch">
              <div
                data-mug-spot="about-stats"
                className="absolute bottom-0 right-0 h-16 w-16 lg:inset-x-0 lg:mx-auto lg:h-[140px] lg:w-[140px]"
              >
                <MugStatic className="mug-static h-full w-full" />
              </div>
            </div>
            <Reveal variant="fade" as="p" className="mono hidden text-pearl-dim md:block">
              Verified from client work
            </Reveal>
          </div>
          <Line className="mt-4 h-px bg-stone" />
          <ul className="grid grid-cols-2 lg:grid-cols-4">
            {about.stats.map((s, i) => (
              <li key={s.label} className="relative px-1 pb-8 pt-8 sm:px-6 lg:pb-10 lg:pt-10">
                {i > 0 && <Line vertical className={`absolute left-0 top-0 h-full w-px bg-stone ${i === 2 ? "max-lg:hidden" : ""}`} delay={0.2 + i * 0.12} />}
                {i >= 2 && <Line className="absolute inset-x-0 top-0 h-px bg-stone lg:hidden" delay={0.2} />}
                <Reveal variant="mask" delay={0.25 + i * 0.12}>
                  <p className="font-heading tabular flex items-start text-[clamp(3.25rem,6vw,6rem)] font-medium leading-[0.9] tracking-[-0.06em] text-pearl">
                    <Counter value={s.value} />
                    <span className="ml-1 mt-[0.1em] text-[0.42em] font-semibold tracking-normal text-tangerine">{s.suffix}</span>
                  </p>
                </Reveal>
                <Reveal variant="fade" delay={0.45 + i * 0.12}>
                  <p className="font-heading mt-5 text-[1.125rem] font-semibold tracking-[-0.02em]">{s.label}</p>
                  <p className="mt-1.5 max-w-[26ch] text-[1rem] leading-snug text-pearl-dim">{s.note}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <Line className="h-px bg-stone" delay={0.3} />
        </div>
      </div>
    </section>
  );
}
