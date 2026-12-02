"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { heroState } from "@/lib/heroState";
import { hero, person } from "@/data/site";
import MagneticButton from "@/components/ui/MagneticButton";
import Marquee from "@/components/ui/Marquee";
import MorphWord, { morphTimeline } from "@/components/animations/MorphWord";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });
const PhotoRipple = dynamic(() => import("@/components/three/PhotoRipple"), { ssr: false });

const Arrow = () => (
  <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-silk)] group-hover:translate-y-0.5">
    <path d="M8 1v13M2.5 8.5 8 14l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(false);

  // mount the WebGL backdrop once the browser is idle, so it never competes with hydration
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const go = () => setScene(true);
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 1200 });
    else setTimeout(go, 300);
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const letters = gsap.utils.toArray<HTMLElement>("[data-hero-letter]");
      const mm = gsap.matchMedia();

      // keep the 3D form anchored behind the portrait
      const anchor = () => {
        const photo = el.querySelector<HTMLElement>("[data-arch]");
        if (!photo) return;
        const r = photo.getBoundingClientRect();
        const h = el.getBoundingClientRect();
        heroState.anchorX = (r.left + r.width / 2 - h.left) / h.width;
        heroState.anchorY = (r.top + r.height * 0.46 - h.top) / window.innerHeight;
      };
      anchor();
      const ro = new ResizeObserver(anchor);
      ro.observe(el);

      mm.add(MQ.reduced, () => {
        heroState.intro = 1;
      });

      mm.add(MQ.motion, () => {
        gsap.set(letters, { yPercent: 112, rotate: 7, y: 0, transformOrigin: "0% 100%" });
        gsap.set("[data-hero-fade]", { opacity: 0, y: 24 });
        gsap.set("[data-arch-cover]", { scaleY: 1 });
        gsap.set("[data-arch-img]", { scale: 1.28 });
        gsap.set("[data-arch-line]", { strokeDashoffset: 1 });

        const tl = gsap.timeline({ paused: true });
        tl.to(letters, {
          yPercent: 0,
          rotate: 0,
          duration: 1.7,
          ease: "elastic.out(1, 0.72)",
          stagger: { each: 0.045, from: "start" },
        })
          .to(heroState, { intro: 1, duration: 2.2, ease: "power2.out" }, 0)
          .to("[data-arch-cover]", { scaleY: 0, duration: 1.5, ease: "expo.inOut" }, 0.05)
          .to("[data-arch-img]", { scale: 1, duration: 2.2, ease: "expo.out" }, 0.25)
          .to("[data-arch-line]", { strokeDashoffset: 0, duration: 2.2, ease: "expo.inOut" }, 0.3)
          .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, ease: "expo.out" }, 0.55)
          .add(morphTimeline(el.querySelectorAll("[data-role] [data-morph]")), 1.1);

        const off = onIntro(() => tl.play());

        // scroll: layers drift apart and the 3D form morphs
        const st = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => (heroState.scroll = self.progress),
          },
        });
        st.to("[data-name-line='0']", { xPercent: -8, ease: "none" }, 0)
          .to("[data-name-line='1']", { xPercent: 6, ease: "none" }, 0)
          .to("[data-arch-parallax]", { yPercent: -14, ease: "none" }, 0)
          .to("[data-arch-img]", { yPercent: 6, ease: "none" }, 0);

        return () => {
          off();
          tl.kill();
        };
      });

      // per-letter distortion following the pointer (desktop pointers only)
      mm.add(`${MQ.motion} and ${MQ.fine}`, () => {
        const q = letters.map((l) => ({
          el: l,
          y: gsap.quickTo(l, "y", { duration: 0.9, ease: "power3.out" }),
          sy: gsap.quickTo(l, "scaleY", { duration: 0.9, ease: "power3.out" }),
          sk: gsap.quickTo(l, "skewX", { duration: 0.9, ease: "power3.out" }),
        }));
        let rects: DOMRect[] = [];
        const measure = () => (rects = letters.map((l) => l.getBoundingClientRect()));
        let armed = false;
        const off = onIntro(() => setTimeout(() => ((armed = true), measure()), 1800));
        const onMove = (e: PointerEvent) => {
          heroState.mx = (e.clientX / window.innerWidth) * 2 - 1;
          heroState.my = -((e.clientY / window.innerHeight) * 2 - 1);
          if (!armed) return;
          q.forEach((l, i) => {
            const r = rects[i];
            if (!r) return;
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            const f = Math.exp(-(dx * dx) / (2 * 140 * 140) - (dy * dy) / (2 * 220 * 220));
            l.y(-f * 16);
            l.sy(1 + f * 0.1);
            l.sk(gsap.utils.clamp(-1, 1, dx / 160) * -f * 7);
          });
        };
        const onLeave = () => q.forEach((l) => (l.y(0), l.sy(1), l.sk(0)));
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        window.addEventListener("scroll", measure, { passive: true });
        window.addEventListener("resize", measure);
        return () => {
          off();
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          window.removeEventListener("scroll", measure);
          window.removeEventListener("resize", measure);
        };
      });

      ScrollTrigger.refresh();
      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-name"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 md:pt-28"
    >
      {scene && <HeroScene />}
      {/* vignette keeps the type area calm */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_60%,rgb(14_10_12/0.9),transparent_60%)]" />

      <div className="relative mx-auto grid w-full max-w-[1680px] flex-1 grid-cols-4 gap-x-5 px-5 md:grid-cols-12 md:gap-x-6 md:px-10">
        {/* meta row */}
        <div data-hero-fade className="col-span-4 flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 md:col-span-7 md:col-start-1 md:row-start-1 md:pt-6">
          <span className="inline-flex items-center gap-3 rounded-full border border-line bg-surface/60 py-2 pl-3 pr-4 text-[0.8rem] text-ivory backdrop-blur">
            <span className="pulse-dot h-2 w-2 rounded-full bg-rose" aria-hidden />
            {hero.availability}
          </span>
          <span className="eyebrow inline-flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-gold/60" />
            {person.location}
          </span>
        </div>

        {/* portrait in an arch */}
        <div className="relative col-span-4 mt-10 md:col-span-5 md:col-start-8 md:row-span-3 md:row-start-1 md:mt-0 md:self-start lg:col-span-4 lg:col-start-9">
          <div data-arch-parallax className="relative mx-auto w-[min(78vw,420px)] md:ml-auto md:mr-0 md:w-full md:max-w-[460px]">
            <svg aria-hidden viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute -right-3.5 -top-3.5 h-full w-full overflow-visible md:-right-5 md:-top-5">
              <path
                data-arch-line
                pathLength={1}
                d="M0.5 500 V200 A199.5 199.5 0 0 1 399.5 200 V500"
                fill="none"
                stroke="var(--color-gold)"
                strokeOpacity="0.55"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="1"
              />
            </svg>
            <div
              data-arch
              className="photo-host relative aspect-[4/5] w-full overflow-hidden rounded-t-full bg-[linear-gradient(180deg,#1d1418_0%,#140e11_70%,#0e0a0c_100%)] ring-1 ring-inset ring-gold/15"
            >
              {/* breathing deep-rose glow + rim light behind the portrait */}
              <div aria-hidden className="breathe absolute inset-x-[-10%] top-[8%] h-[85%] rounded-full bg-[radial-gradient(closest-side,rgb(199_91_120/0.75),rgb(199_91_120/0.22)_50%,transparent_100%)]" />
              <div aria-hidden className="absolute inset-x-[18%] top-[2%] h-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(233_163_180/0.28),transparent)]" />
              <div data-arch-img className="absolute inset-0 origin-bottom [filter:drop-shadow(0_0_1px_rgb(233_163_180/0.7))_drop-shadow(0_0_14px_rgb(199_91_120/0.45))]">
                <Image
                  data-photo
                  src={hero.photo.cutout}
                  alt={hero.photo.alt}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  quality={90}
                  sizes="(min-width: 1024px) 460px, (min-width: 768px) 40vw, 78vw"
                  className="object-cover object-top"
                />
                <PhotoRipple hostSelector=".photo-host" />
              </div>
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-bg/80 to-transparent" />
              <div data-arch-cover aria-hidden className="absolute inset-0 hidden origin-top bg-surface [html.js-anim_&]:block" />
            </div>
          </div>
        </div>

        {/* name */}
        <h1
          id="hero-name"
          className="relative z-10 col-span-4 mt-8 font-display font-extrabold leading-[0.86] tracking-[-0.055em] text-ivory md:col-span-12 md:col-start-1 md:row-start-2 md:mt-[clamp(2rem,6vh,5rem)]"
        >
          <span className="sr-only">{person.name}</span>
          <span aria-hidden className="block">
            {person.nameLines.map((line, li) => (
              <span
                key={line}
                data-name-line={li}
                className={`block whitespace-nowrap text-[11.8vw] md:text-[clamp(4.5rem,10.4vw,12.5rem)] ${
                  li === 1 ? "md:pl-[8.33%]" : ""
                }`}
              >
                {line.split(" ").map((word, wi) => (
                  <span key={wi} className="inline-block overflow-hidden pb-[0.1em] pr-[0.02em] align-top [&:not(:last-child)]:mr-[0.22em]">
                    {word.split("").map((ch, ci) => (
                      <span key={ci} data-hero-letter className="inline-block will-change-transform">
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </h1>

        {/* role, focus, tagline, ctas */}
        <div className="relative z-10 col-span-4 mt-10 pb-12 md:col-span-6 md:col-start-1 md:row-start-3 md:mt-[clamp(1.5rem,4vh,3rem)] lg:col-span-5">
          <p data-hero-fade data-role className="font-display text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-tight tracking-[-0.025em] text-ivory">
            {hero.role.map((s, i) => (s.accent ? <MorphWord key={i} text={s.text} /> : <span key={i}>{s.text}</span>))}
          </p>
          <p data-hero-fade className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.82rem] uppercase tracking-[0.16em] text-muted">
            {hero.focus.map((f, i) => (
              <span key={f} className="inline-flex items-center gap-3">
                {i > 0 && <span aria-hidden className="h-1 w-1 rotate-45 bg-gold/70" />}
                {f}
              </span>
            ))}
          </p>
          <p data-hero-fade className="mt-7 max-w-[34ch] text-[1.15rem] leading-relaxed text-ivory/90 md:text-[1.25rem]">
            {hero.tagline}
          </p>
          <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticButton label={hero.primaryCta.label} href={hero.primaryCta.href} cursor="View" icon={<Arrow />} />
            <MagneticButton label={hero.secondaryCta.label} href={hero.secondaryCta.href} variant="ghost" cursor="Hire" />
          </div>
        </div>
      </div>

      <div data-hero-fade className="relative z-10 mt-auto">
        <Marquee items={hero.marquee} />
      </div>
    </section>
  );
}
