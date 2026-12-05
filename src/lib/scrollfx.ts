import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Scroll-linked effects (GSAP + ScrollTrigger). Loaded lazily on desktop after the visitor's first interaction and never
 * with prefers-reduced-motion. Every effect is an enhancement: without it the content is already in its final,
 * readable state (no hidden start states in the HTML).
 *
 *  [data-fx="hero-out"]   hero content drifts up and fades a little as you scroll away (never below 55% opacity)
 *  [data-speed]           multi-layer parallax: element drifts by `speed` across its section's passage
 *  [data-fx="fill"]       paragraph: words fill with colour (data-fill-to) word by word
 *  [data-fx="stack"]      sticky stacking project cards: earlier cards scale back and dim
 *  [data-fx="clip-grow"]  project preview opens out of an inset rounded mask as its card arrives
 *  .vel-marquee           CSS marquees that speed up with scroll velocity
 */

export function initScrollFx() {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  // hero recedes as the next section rises over it
  document.querySelectorAll<HTMLElement>('[data-fx="hero-out"]').forEach((el) => {
    const hero = el.closest("section") ?? el;
    gsap.to(el, {
      yPercent: -6,
      opacity: 0.55,
      transformOrigin: "50% 0%",
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.4 },
    });
  });

  // multi-layer parallax
  document.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed || "0");
    if (!speed) return;
    const host = el.closest("section") ?? el;
    const range = 220 * speed;
    gsap.fromTo(
      el,
      { y: -range },
      { y: range, ease: "none", scrollTrigger: { trigger: host, start: "top bottom", end: "bottom top", scrub: 0.5 } },
    );
  });

  // paragraphs fill word by word
  document.querySelectorAll<HTMLElement>('[data-fx="fill"]').forEach((el) => {
    const to = el.dataset.fillTo || "#F5EDE1";
    gsap.to(el.querySelectorAll(".fw"), {
      color: to,
      ease: "none",
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 60%", scrub: 0.5 },
    });
  });

  // sticky stacking cards
  document.querySelectorAll<HTMLElement>('[data-fx="stack"]').forEach((el) => {
    mm.add("(min-width: 768px)", () => {
      const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-stack-card]"));
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const inner = card.querySelector<HTMLElement>("[data-stack-inner]");
        const shade = card.querySelector<HTMLElement>("[data-stack-shade]");
        const st = { trigger: next, start: "top bottom", end: "top 30%", scrub: 0.3 };
        if (inner) gsap.to(inner, { scale: 0.93, ease: "none", scrollTrigger: st });
        if (shade) gsap.to(shade, { opacity: 0.35, ease: "none", scrollTrigger: { ...st } });
      });
    });
  });

  // project previews open out of an inset mask as their card arrives
  document.querySelectorAll<HTMLElement>('[data-fx="clip-grow"]').forEach((el) => {
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        el,
        { clipPath: "inset(10% 10% 10% 10% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: 0.5 } },
      );
    });
  });

  // marquees speed up with scroll velocity
  const tracks = Array.from(document.querySelectorAll<HTMLElement>(".vel-marquee"));
  if (tracks.length) {
    let target = 0;
    let boost = 0;
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => (target = Math.abs(self.getVelocity())) });
    gsap.ticker.add(() => {
      target *= 0.9;
      boost += (Math.min(target / 600, 1.6) - boost) * 0.08; // a gentle lift with scroll speed, never a jolt
      const rate = 1 + boost;
      for (const t of tracks) {
        for (const a of t.getAnimations()) a.playbackRate = rate;
      }
    });
  }

  // sections below the fold may change height once rendered (fonts, content-visibility): keep triggers exact
  let to = 0;
  let lastH = document.body.scrollHeight;
  const ro = new ResizeObserver(() => {
    clearTimeout(to);
    to = window.setTimeout(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 2) return; // only real height changes (avoids refresh → resize loops)
      lastH = h;
      ScrollTrigger.refresh();
    }, 250);
  });
  ro.observe(document.body);
}
