import type { CSSProperties } from "react";
import { person, hero, socials } from "@/data/site";
import MagneticButton from "@/components/ui/MagneticButton";
import InPageLink from "@/components/ui/InPageLink";
import Lazy3D from "@/components/three/Lazy3D";
import LaptopStatic from "@/components/three/LaptopStatic";
import { ArrowIcon, MapPinIcon, SocialIcon, SparkIcon } from "@/components/ui/Icons";

/** entrance delays, compressed so the whole intro (preloader included) settles in about 1.5 s */
const d = (s: number) => ({ "--d": `${(s * 0.55).toFixed(3)}s` }) as CSSProperties;

/** One word that rises out of its own mask. Plain CSS, and its final state is fully visible (also without JS). */
function Word({ children, i }: { children: string; i: number }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
      <span className="hero-word inline-block" style={d(0.05 + i * 0.08)}>
        {children}
      </span>
    </span>
  );
}

/**
 * Hero: clear, bold type on the left; a 3D desk on the right (a graphite laptop whose screen types code and runs
 * a small AI dashboard, beside a closed notebook), lit with Flame and Tangerine. The canvas sits in its own
 * column, so it never covers text. Phones get the same scene as an SVG, below the text.
 */
export default function Hero() {
  const [first, second] = person.nameLines;
  const rest = second.split(" ");
  return (
    <section id="top" aria-label="Introduction" className="surface-carbon grain on-dark relative overflow-hidden">
      {/* depth: a Flame glow behind the desk and a faint vertical grid */}
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-[8%] h-[70vw] max-h-[900px] w-[70vw] max-w-[900px] rounded-full bg-[radial-gradient(closest-side,rgb(216_77_39/0.2),rgb(216_77_39/0.06)_60%,transparent)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,#F5EDE1_1px,transparent_1px)] [background-size:calc(100%/12)_100%] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div data-fx="hero-out" className="relative z-10 mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-16 pt-28 md:px-8 md:pb-20 md:pt-32 lg:min-h-[100svh] lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-24">
        {/* copy */}
        <div className="relative z-10">
          <p className="hero-in mono flex items-center gap-3 text-tangerine" style={d(0)}>
            <span aria-hidden className="block h-px w-8 shrink-0 bg-flame" />
            {hero.role}
          </p>

          <h1 className="t-hero mt-7 text-pearl">
            <span className="sr-only">{person.name}</span>
            <span aria-hidden className="block">
              <Word i={0}>{first}</Word>
            </span>
            <span aria-hidden className="block">
              {rest.map((w, i) => (
                <span key={w}>
                  <Word i={i + 1}>{w}</Word>
                  {i < rest.length - 1 && " "}
                </span>
              ))}
            </span>
          </h1>

          <p className="hero-in t-display mt-7 text-pearl" style={d(0.35)}>
            {hero.headline.before}
            <span className="t-accent text-flame-grad">{hero.headline.accent}</span>
            {hero.headline.after}
          </p>
          <p className="hero-in t-lead mt-5 max-w-[34rem] text-pearl-dim" style={d(0.45)}>
            {hero.tagline}
          </p>

          <ul className="hero-in mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-[1rem] text-pearl" style={d(0.55)}>
            <li className="flex items-center gap-2 font-medium">
              <SparkIcon aria-hidden className="h-3 w-3 text-tangerine" />
              {hero.subline}
            </li>
            <li className="mono inline-flex items-center gap-2 rounded-full border border-tangerine/40 bg-tangerine/10 px-3 py-1.5 text-pearl">
              <span aria-hidden className="pulse-dot relative h-1.5 w-1.5 rounded-full bg-tangerine text-tangerine" />
              {hero.availability}
            </li>
            <li className="flex items-center gap-1.5 text-pearl-dim">
              <MapPinIcon aria-hidden className="h-4 w-4 text-tangerine" />
              {person.location}
            </li>
          </ul>

          <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={d(0.65)}>
            <MagneticButton label={hero.primaryCta.label} href={hero.primaryCta.href} tone="flame" icon={<ArrowIcon className="h-4 w-4 rotate-45" />} />
            <MagneticButton label={hero.secondaryCta.label} href={hero.secondaryCta.href} tone="outline-pearl" />
          </div>

          <ul className="hero-in mt-8 flex flex-wrap items-center gap-2.5" style={d(0.75)} aria-label="Social profiles">
            {socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  data-cursor-hover
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/20 text-pearl transition-[color,border-color,transform,background-color] duration-500 ease-[var(--ease-expo)] hover:-translate-y-1 hover:border-tangerine hover:bg-tangerine/10 hover:text-tangerine"
                >
                  <SocialIcon id={s.id} className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* desk (6:5, matching the 3D camera and the static SVG) */}
        <div className="hero-desk relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="relative aspect-[6/5] w-full">
            <LaptopStatic className="hero-static absolute inset-0 h-full w-full" />
            <Lazy3D variant="hero" className="absolute inset-0" />
          </div>
        </div>

        {/* scroll indicator */}
        <InPageLink href="#about" className="hero-in mono group absolute bottom-8 right-8 hidden items-center gap-3 text-pearl-dim transition-colors hover:text-pearl lg:flex">
          <span>Scroll</span>
          <span aria-hidden className="relative block h-12 w-px overflow-hidden bg-pearl/20">
            <span className="scroll-bead absolute inset-x-0 top-0 block h-1/3 bg-tangerine" />
          </span>
        </InPageLink>
      </div>
    </section>
  );
}
