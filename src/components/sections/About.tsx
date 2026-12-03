import { about } from "@/data/about";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal, { Stagger, StaggerItem } from "@/components/animations/Reveal";
import Counter from "@/components/animations/Counter";
import FillText from "@/components/animations/FillText";
import Doodle from "@/components/animations/Doodle";
import Lazy3D from "@/components/three/Lazy3D";

/** Technical words in the intro that get the decode effect. */
const TECH = ["AI-powered", "DevOps", "Docker", "CI/CD", "AWS", "Vercel"];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-5 pb-9 pt-14 md:px-8 md:pb-14 md:pt-16">
      {/* section transition: the hero's burgundy retracts like a curtain as About scrolls in */}
      <div aria-hidden data-fx="curtain" className="pointer-events-none absolute inset-x-0 top-0 h-8 origin-top rounded-b-[50%_100%] bg-deep md:h-12" />

      <div className="mx-auto max-w-[1320px]">
        <SectionHeader
          index={1}
          label="About"
          id="about-title"
          title={about.title}
          accent={about.titleAccent}
          doodle="underline"
          aside={<Lazy3D variant="about" className="relative hidden h-[180px] w-[240px] shrink-0 md:block lg:h-[200px] lg:w-[270px]" />}
        />

        <div className="mt-12 grid gap-10 md:mt-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="space-y-6">
            <Reveal>
              <FillText
                text={about.paragraphs[0]}
                decode={TECH}
                fillTo="#2B1418"
                className="text-[clamp(1.15rem,1.55vw,1.4rem)] leading-[1.6] text-muted"
              />
            </Reveal>
            <Reveal delay={0.1}>
              <FillText
                text={about.paragraphs[1]}
                className="text-[1.08rem] leading-[1.75] text-muted"
                emphasis={{
                  phrase: "Forward Deployed AI Engineer",
                  render: (words) => (
                    <strong className="relative inline font-display text-[1.2em] font-normal italic text-wine">
                      {words}
                      <Doodle kind="underline" className="absolute -bottom-[0.18em] left-0 h-[0.3em] w-full" delay={0.5} />
                    </strong>
                  ),
                }}
              />
            </Reveal>
          </div>

          <div className="relative self-start">
            <Doodle kind="sparkle" className="absolute -right-3 -top-5 h-6 w-6 md:-right-5" delay={0.6} strokeWidth={1.5} />
            <Doodle kind="sparkle" className="absolute -bottom-4 -left-4 h-4 w-4" delay={0.9} strokeWidth={1.5} />
            <Stagger as="ul" className="grid grid-cols-2 gap-3">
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
      </div>
    </section>
  );
}
