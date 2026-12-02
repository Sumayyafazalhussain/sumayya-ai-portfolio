import { about } from "@/data/about";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal, { Stagger, StaggerItem } from "@/components/animations/Reveal";
import Counter from "@/components/animations/Counter";
import Lazy3D from "@/components/three/Lazy3D";

/** Wraps the phrase "Forward Deployed AI Engineer" in an emphasised span. */
function emphasise(text: string) {
  const key = "Forward Deployed AI Engineer";
  const i = text.indexOf(key);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <strong className="font-display text-[1.2em] font-normal italic text-wine">{key}</strong>
      {text.slice(i + key.length)}
    </>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader
          index={1}
          label="About"
          id="about-title"
          title={about.title}
          accent={about.titleAccent}
          doodle="underline"
          aside={<Lazy3D variant="about" className="relative hidden h-[200px] w-[260px] shrink-0 md:block lg:h-[230px] lg:w-[300px]" />}
        />

        <div className="mt-12 grid gap-10 md:mt-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="space-y-6">
            <Reveal>
              <p className="text-[clamp(1.15rem,1.55vw,1.4rem)] leading-[1.6] text-ink">{about.paragraphs[0]}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-[1.08rem] leading-[1.7] text-muted">{emphasise(about.paragraphs[1])}</p>
            </Reveal>
          </div>

          <Stagger as="ul" className="grid grid-cols-2 gap-3 self-start">
            {about.stats.map((s, i) => (
              <StaggerItem
                as="li"
                index={i}
                key={s.label}
                className="group rounded-2xl border border-line bg-sand p-5 transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-silk)] hover:-translate-y-1 hover:border-pink hover:shadow-[0_18px_40px_-24px_rgb(107_31_46/0.45)] md:p-6"
              >
                <p className="font-display text-[clamp(2.6rem,4vw,3.4rem)] leading-none text-wine">
                  <Counter value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-3 text-[0.92rem] text-muted">{s.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
