import { education } from "@/data/education";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal, { Line } from "@/components/animations/Reveal";
import { AwardIcon, CapIcon } from "@/components/ui/Icons";

/** A slowly turning seal: the entry's own title set on a circle, its icon at the centre. */
function Seal({ text, kind, id }: { text: string; kind: "Degree" | "Certification"; id: string }) {
  const Icon = kind === "Degree" ? CapIcon : AwardIcon;
  const words = `${text} · ${kind} · `.toUpperCase();
  // fit the line exactly around the circle (circumference of r = 44 ≈ 276)
  const size = Math.min(9, 276 / (words.length * 0.72));
  return (
    <div aria-hidden className="relative h-28 w-28 shrink-0 md:h-36 md:w-36">
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 h-full w-full">
        <defs>
          <path id={id} d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
        </defs>
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeOpacity="0.2" />
        <text className="fill-current font-mono" style={{ fontSize: `${size}px` }}>
          <textPath href={`#${id}`} textLength={274} lengthAdjust="spacing">
            {words}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-[30%] flex items-center justify-center rounded-full bg-carbon text-tangerine">
        <Icon className="h-1/2 w-1/2" />
      </span>
    </div>
  );
}

/**
 * 06 Education & Certification: two entries set as a ruled editorial ledger. Hairlines draw across, the kind
 * slides in from the left, titles rise out of a mask and each seal turns slowly. Content from education.ts.
 */
export default function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="surface-graphite grain curtain z-10 overflow-clip px-5 pb-28 pt-20 md:px-8 md:pb-40 md:pt-28">
      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeader index={6} label="Education" id="education-title" title="Education &" accent="certification." />

        <Line className="mt-14 h-px bg-stone md:mt-20" />
        <ol>
          {education.map((e, i) => (
            <li key={e.title} className="group relative grid items-center gap-6 py-10 md:grid-cols-12 md:gap-8 md:py-14">
              <Reveal variant="left" delay={0.1 + i * 0.1} className="md:col-span-3">
                <p className="mono text-tangerine">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-2 text-[1.0625rem] font-medium text-pearl-dim">{e.kind}</p>
              </Reveal>
              <Reveal variant="mask" delay={0.2 + i * 0.1} className="md:col-span-7">
                <h3 className="font-heading text-[clamp(1.875rem,3.4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] transition-colors duration-500 ease-[var(--ease-silk)] group-hover:text-tangerine">{e.title}</h3>
              </Reveal>
              <Reveal variant="scale" delay={0.3 + i * 0.1} className="text-pearl md:col-span-2 md:justify-self-end">
                <Seal text={e.title} kind={e.kind} id={`seal-${i}`} />
              </Reveal>
              <Line className="absolute inset-x-0 bottom-0 h-px bg-stone" delay={0.2 + i * 0.15} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
