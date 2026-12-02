"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { hero, person, socials } from "@/data/site";
import MagneticButton from "@/components/ui/MagneticButton";
import Marquee from "@/components/ui/Marquee";
import RagDemo from "@/components/ui/RagDemo";
import Scramble from "@/components/animations/Scramble";
import { ArrowIcon, MapPinIcon, SocialIcon } from "@/components/ui/Icons";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const [decode, setDecode] = useState(false);
  const [photoSrc, setPhotoSrc] = useState(hero.photo.cutout);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const h1 = name.current!;
        const split = SplitText.create(h1.querySelectorAll("[data-line]"), {
          type: "lines,chars",
          charsClass: "inline-block will-change-transform",
          mask: "lines",
          aria: "none",
        });
        gsap.set(split.chars, { yPercent: 110 });

        let off = () => {};
        const unsub = onIntro(() => {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          // explicit fromTo: CSS hides these before paint, so .from() would capture opacity 0 as the end state
          tl.set("[data-hero-name]", { opacity: 1 })
            .fromTo("[data-hero-badge]", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
            .to(split.chars, { yPercent: 0, duration: 1.3, stagger: 0.028 }, 0.05)
            .add(() => setDecode(true), 0.45)
            .fromTo("[data-hero-rise]", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 }, 0.35)
            .fromTo("[data-hero-photo]", { opacity: 0, scale: 1.04, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1.8, ease: "power3.out" }, 0.1)
            .from("[data-hero-rim]", { opacity: 0, duration: 2.2, ease: "power2.out" }, 0.6)
            .fromTo("[data-hero-demo]", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.6 }, 0.55)
            // drop the split so the name becomes one gradient-clippable text run
            .add(() => {
              split.revert();
              h1.dataset.live = "1";
              off = shimmer(h1);
            });
        });

        // the demo window rises out of a tilt as it scrolls toward the centre
        gsap.fromTo(
          "[data-hero-tilt]",
          { rotateX: 16, scale: 0.94, transformOrigin: "50% 0%" },
          {
            rotateX: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-hero-demo]", start: "top bottom", end: "top 30%", scrub: 0.6 },
          },
        );
        gsap.to("[data-hero-photo-inner]", {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });

        return () => {
          unsub();
          off();
          split.revert();
        };
      });

      mm.add(MQ.reduced, () => {
        onIntro(() => setDecode(true));
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-name"
      className="relative overflow-hidden pt-24 md:pt-28"
    >
      <HeroBackdrop />

      <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 gap-y-8 px-5 md:px-8 lg:grid-cols-12 lg:gap-x-8">
        {/* copy */}
        <div className="relative z-10 flex flex-col justify-center lg:col-span-7 lg:py-10">
          <p data-hero-fade data-hero-badge className="flex flex-wrap items-center gap-3">
            <span className="glass inline-flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-3.5 text-[0.8rem] text-fg">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose" />
              {hero.availability}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-muted">
              <MapPinIcon className="h-3.5 w-3.5" />
              {person.location}
            </span>
          </p>

          <h1
            ref={name}
            id="hero-name"
            data-hero-fade
            data-hero-name
            className="hero-name mt-7 text-[clamp(3.1rem,7.6vw,7.4rem)] font-semibold leading-[0.92] tracking-[-0.055em] md:mt-9"
          >
            <span className="sr-only">{person.name}</span>
            {person.nameLines.map((line) => (
              <span key={line} aria-hidden data-line className="block pb-[0.06em]">
                {line}
              </span>
            ))}
          </h1>

          <p data-hero-fade data-hero-rise className="mt-6 text-[clamp(1.15rem,1.9vw,1.6rem)] font-medium tracking-[-0.02em] text-fg">
            {hero.role}
          </p>

          <p data-hero-fade data-hero-rise className="mono mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.78rem] text-muted md:text-[0.84rem]">
            {hero.focus.map((f, i) => (
              <span key={f} className="inline-flex items-center gap-2">
                {i > 0 && <span aria-hidden className="text-dim">·</span>}
                <Scramble text={f} play={decode} delay={i * 140} className="hover:text-fg" />
              </span>
            ))}
          </p>

          <p data-hero-fade data-hero-rise className="mt-7 max-w-[34ch] text-[1.05rem] leading-relaxed text-muted md:text-[1.15rem]">
            {hero.tagline}
          </p>

          <div data-hero-fade data-hero-rise className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticButton
              label={hero.primaryCta.label}
              href={hero.primaryCta.href}
              icon={<ArrowIcon className="h-4 w-4 rotate-90 transition-transform duration-500 group-hover:rotate-[135deg]" />}
            />
            <MagneticButton label={hero.secondaryCta.label} href={hero.secondaryCta.href} variant="ghost" cursor="Hire" />
          </div>

          <ul data-hero-fade data-hero-rise className="mt-9 flex items-center gap-2" aria-label="Social profiles">
            {socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors duration-300 hover:border-orchid/50 hover:text-fg"
                >
                  <SocialIcon id={s.id} className="h-[1.05rem] w-[1.05rem] transition-transform duration-500 group-hover:-translate-y-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* portrait with accent rim light */}
        <div data-hero-fade data-hero-photo className="relative mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none">
          <div className="relative aspect-[1122/1402] w-full">
            <div
              data-hero-rim
              aria-hidden
              className="absolute inset-[6%_-6%_12%_-6%] bg-[radial-gradient(50%_45%_at_50%_42%,rgb(183_148_246/0.28),rgb(245_154_194/0.1)_45%,transparent_72%)]"
            />
            <div
              data-hero-rim
              aria-hidden
              className="absolute left-1/2 top-[8%] h-[62%] w-[62%] -translate-x-1/2 rounded-full border border-orchid/15"
            />
            <div data-hero-photo-inner className="absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_70%,transparent_98%)]">
              <Image
                src={photoSrc}
                alt={hero.photo.alt}
                fill
                preload
                quality={90}
                sizes="(min-width: 1024px) 40vw, 420px"
                onError={() => setPhotoSrc(hero.photo.original)}
                className="object-contain object-bottom [filter:drop-shadow(-5px_-3px_10px_rgb(245_154_194/0.35))_drop-shadow(6px_-2px_14px_rgb(183_148_246/0.4))]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* centrepiece: RAG system in action */}
      <div data-hero-fade data-hero-demo className="relative mx-auto mt-6 max-w-[1240px] px-4 md:mt-4 md:px-8 [perspective:1600px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-[10%] -top-10 h-40 bg-[radial-gradient(50%_60%_at_50%_100%,rgb(183_148_246/0.18),transparent)]" />
        <div className="mb-4 flex items-center justify-between gap-4 px-1">
          <p className="label">
            <span className="text-fg">RAG</span> system in action
          </p>
          <p className="label hidden sm:block">query → embed → retrieve → generate</p>
        </div>
        <div data-hero-tilt className="will-change-transform">
          <RagDemo />
        </div>
      </div>

      <div className="relative mt-20 md:mt-28">
        <Marquee items={hero.marquee} label="Focus areas" />
      </div>
    </section>
  );
}

/** Pointer-reactive gradient shimmer across the name (runs after the intro). */
function shimmer(el: HTMLElement) {
  const p = { x: -30, y: 50 };
  const apply = () => {
    el.style.setProperty("--sx", p.x + "%");
    el.style.setProperty("--sy", p.y + "%");
  };
  if (!window.matchMedia(MQ.fine).matches) {
    gsap.fromTo(p, { x: -30 }, { x: 130, duration: 2.4, ease: "power2.inOut", onUpdate: apply });
    return () => {};
  }
  const xTo = gsap.quickTo(p, "x", { duration: 0.9, ease: "power3.out", onUpdate: apply });
  const yTo = gsap.quickTo(p, "y", { duration: 0.9, ease: "power3.out", onUpdate: apply });
  apply();
  // one sweep after the intro, then the light follows the pointer
  gsap.to(p, { x: 120, duration: 2.2, ease: "power2.inOut", onUpdate: apply });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    xTo(((e.clientX - r.left) / r.width) * 100);
    yTo(((e.clientY - r.top) / r.height) * 100);
  };
  window.addEventListener("pointermove", move, { passive: true });
  return () => window.removeEventListener("pointermove", move);
}

/** Light beams travelling along faint grid lines. */
function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(70%_55%_at_50%_30%,#000_20%,transparent_80%)]" />
      {[18, 50, 82].map((left, i) => (
        <div key={left} className="absolute top-0 h-[70%] w-px overflow-hidden" style={{ left: `${left}%` }}>
          <div
            className="beam-y h-24 w-px bg-[linear-gradient(to_bottom,transparent,rgb(245_154_194/0.7),rgb(183_148_246/0.9),transparent)]"
            style={{ animationDelay: `${i * 1.7}s`, animationDuration: `${6 + i}s` }}
          />
        </div>
      ))}
      <div className="absolute left-0 right-0 top-[38%] h-px overflow-hidden">
        <div className="beam-x h-px w-1/4 bg-[linear-gradient(to_right,transparent,rgb(183_148_246/0.6),transparent)]" style={{ animationDuration: "7s" }} />
      </div>
    </div>
  );
}
