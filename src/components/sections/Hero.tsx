import Image from "next/image";
import type { CSSProperties } from "react";
import { person, hero, socials } from "@/data/site";
import MagneticButton from "@/components/ui/MagneticButton";
import Lazy3D from "@/components/three/Lazy3D";
import Doodle from "@/components/animations/Doodle";
import { ArrowIcon, MapPinIcon, SocialIcon, SparkIcon } from "@/components/ui/Icons";

/** Splits a line into chars that rise out of a mask (CSS animation, staggered by --i). */
function KineticLine({ text, start, className = "" }: { text: string; start: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="kin-char" style={{ "--i": start + i } as CSSProperties}>
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Hero() {
  const [first, second] = person.nameLines;
  return (
    <section id="top" aria-label="Introduction" className="deep-surface on-deep relative overflow-hidden">
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-10 px-5 pb-14 pt-28 md:px-8 lg:min-h-[min(100svh,900px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-6 lg:pb-16 lg:pt-32">
        {/* copy */}
        <div className="relative z-10">
          <p className="hero-in inline-flex items-center gap-2.5 rounded-full border border-cream/20 bg-cream/[0.06] py-1.5 pl-3 pr-4 text-[0.82rem] text-cream" style={d(0)}>
            <span className="pulse-dot relative h-2 w-2 rounded-full bg-pink" />
            {hero.availability}
          </p>

          <h1 data-fx="name" className="font-display mt-7 text-[clamp(3.3rem,6.9vw,6.9rem)] leading-[0.94] text-cream">
            <span className="sr-only">{person.name}</span>
            <span aria-hidden>
              <KineticLine text={first} start={0} />
              <KineticLine text={second} start={first.length} className="italic" />
            </span>
          </h1>

          <p className="hero-in mt-7 max-w-[30ch] text-[clamp(1.15rem,1.7vw,1.5rem)] font-medium leading-snug tracking-[-0.01em] text-cream" style={d(0.35)}>
            {hero.role}
          </p>
          <p className="hero-in relative mt-3 inline-block font-display text-[clamp(1.5rem,2.3vw,2.05rem)] italic leading-tight text-pink" style={d(0.45)}>
            {hero.subline}
            <Doodle kind="underline" className="absolute -bottom-2 left-0 h-3 w-full" delay={1.6} />
          </p>

          <p className="hero-in mt-6 flex items-center gap-2 text-[0.95rem] text-cream-dim" style={d(0.52)}>
            <MapPinIcon className="h-4 w-4 text-pink" />
            {person.location}
          </p>

          <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={d(0.6)}>
            <MagneticButton label={hero.primaryCta.label} href={hero.primaryCta.href} tone="cream" cursor="Projects" icon={<ArrowIcon className="h-4 w-4" />} />
            <MagneticButton label={hero.secondaryCta.label} href={hero.secondaryCta.href} tone="outline-cream" cursor="Hire" />
          </div>

          <ul className="hero-in mt-9 flex items-center gap-2" style={d(0.7)} aria-label="Social profiles">
            {socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  data-cursor-hover
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream-dim transition-[color,border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-pink hover:bg-pink/10 hover:text-cream"
                >
                  <SocialIcon id={s.id} className="h-[1.05rem] w-[1.05rem]" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* portrait + 3D */}
        <div className="relative mx-auto aspect-[10/11] w-full max-w-[560px] lg:max-w-none">
          {/* soft halo */}
          <div aria-hidden className="hero-halo absolute left-1/2 top-[8%] h-[80%] w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(217_166_169/0.3),transparent)]" />
          {/* arch portrait */}
          <div className="hero-photo-in absolute bottom-0 left-1/2 aspect-[4/5] w-[64%] -translate-x-1/2">
            <div className="hero-mask absolute inset-0 overflow-hidden rounded-t-full rounded-b-[32px] bg-[linear-gradient(180deg,#EBCBC9_0%,#D9A6A9_55%,#B97C82_100%)] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6),0_0_0_1px_rgb(246_239_230/0.14),0_0_60px_-10px_rgb(217_166_169/0.45)]">
              <Image
                src={hero.photo.cutout}
                alt={hero.photo.alt}
                fill
                preload
                quality={90}
                sizes="(min-width: 1024px) 30vw, 64vw"
                className="hero-zoom object-cover object-top"
              />
              {/* rim light */}
              <div aria-hidden className="pointer-events-none absolute inset-0 rounded-t-full rounded-b-[32px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25),inset_10px_0_40px_-20px_rgb(255_240_235/0.7)]" />
            </div>
            <Doodle kind="sparkle" className="absolute -left-6 top-[18%] h-7 w-7" delay={2} strokeWidth={1.5} />
            <Doodle kind="sparkle" className="absolute -right-4 top-[42%] h-4 w-4" delay={2.3} strokeWidth={1.5} />
          </div>
          {/* floating objects: canvas sits on the edges, objects are placed outside the face's column */}
          <Lazy3D variant="hero" className="absolute inset-0 z-20" />
        </div>
      </div>

      {/* marquee */}
      <div aria-hidden className="marquee relative border-t border-cream/10 py-5">
        <div className="marquee-track vel-marquee flex w-max">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0 items-center">
              {hero.marquee.map((t) => (
                <li key={t} className="flex items-center">
                  <span className="font-display px-7 text-[clamp(1.35rem,2vw,1.8rem)] italic text-cream/85">{t}</span>
                  <SparkIcon className="h-3.5 w-3.5 text-pink" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
