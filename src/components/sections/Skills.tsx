import { skillGroups } from "@/data/skills";
import SectionHeader from "@/components/ui/SectionHeader";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SparkIcon } from "@/components/ui/Icons";

/* bento spans (lg, 12 cols) by group id */
const SPAN: Record<string, string> = {
  ai: "md:col-span-2 lg:col-span-7",
  devops: "lg:col-span-5",
  frontend: "lg:col-span-4",
  backend: "lg:col-span-5",
  databases: "lg:col-span-3",
};

/** Pill whose fill rises from the bottom on hover. */
function Pill({ label, deep }: { label: string; deep?: boolean }) {
  return (
    <li
      className={`group/pill relative overflow-hidden rounded-full border px-3.5 py-1.5 text-[0.88rem] transition-[color,border-color,translate] duration-500 ease-[var(--ease-silk)] hover:-translate-y-0.5 ${
        deep ? "border-cream/25 text-cream hover:border-pink hover:text-deep" : "border-line-strong bg-cream text-ink hover:border-wine hover:text-cream"
      }`}
    >
      <span
        aria-hidden
        className={`absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-[var(--ease-silk)] group-hover/pill:translate-y-0 ${deep ? "bg-pink" : "bg-wine"}`}
      />
      <span className="relative">{label}</span>
    </li>
  );
}

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={3} label="Skills" id="skills-title" title="The stack I" accent="ship with." doodle="circle" />

        <Stagger className="mt-10 grid gap-3 md:mt-12 md:grid-cols-2 lg:grid-cols-12" gap={0.08}>
          {skillGroups.map((g, i) => {
            const deep = !!g.featured;
            return (
              <StaggerItem
                key={g.id}
                index={i}
                className={`${SPAN[g.id] ?? ""} rounded-[22px] p-5 md:p-6 ${
                  deep ? "deep-surface on-deep shadow-[0_30px_60px_-36px_rgb(74_20_32/0.9)]" : "border border-line bg-sand"
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className={`font-display inline-flex items-center gap-2 text-[1.7rem] leading-none ${deep ? "text-cream" : "text-wine"}`}>
                    {g.title}
                    {deep && <SparkIcon className="h-3.5 w-3.5 text-pink" />}
                  </h3>
                  <span className={`text-[0.8rem] tabular-nums ${deep ? "text-cream-dim" : "text-muted"}`}>
                    {String(g.items.length).padStart(2, "0")}
                  </span>
                </div>
                {deep && <p className="mt-2 text-[0.92rem] text-cream-dim">I handle deployment and infrastructure myself.</p>}
                <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${g.title} skills`}>
                  {g.items.map((item) => (
                    <Pill key={item} label={item} deep={deep} />
                  ))}
                </ul>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
