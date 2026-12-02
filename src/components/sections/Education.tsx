import { education } from "@/data/education";
import SectionHeader from "@/components/ui/SectionHeader";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { AwardIcon, CapIcon } from "@/components/ui/Icons";

export default function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={6} label="Education" id="education-title" title="Education &" accent="Certification" />

        <Stagger as="ul" className="mt-10 grid gap-3 md:mt-12 md:grid-cols-2">
          {education.map((e, i) => {
            const Icon = e.kind === "Degree" ? CapIcon : AwardIcon;
            return (
              <StaggerItem
                as="li"
                key={e.title}
                index={i}
                className="group flex items-center gap-5 rounded-[22px] border border-line bg-sand p-5 transition-[border-color,box-shadow] duration-500 hover:border-pink hover:shadow-[0_24px_50px_-32px_rgb(107_31_46/0.45)] md:p-7"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cream text-wine shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors duration-500 group-hover:bg-wine group-hover:text-cream">
                  <Icon className="h-7 w-7" />
                </span>
                <div>
                  <p className="eyebrow">{e.kind}</p>
                  <h3 className="font-display mt-1 text-[clamp(1.45rem,2.2vw,1.9rem)] leading-tight text-wine">{e.title}</h3>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
