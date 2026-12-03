import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Scroll-linked effects (GSAP + ScrollTrigger). Loaded lazily on desktop after the visitor's first interaction and never
 * with prefers-reduced-motion. Every effect is an enhancement: without it the content is already in its final,
 * readable state (no hidden start states in the HTML).
 *
 *  [data-fx="name"]       hero name: letters fill with dusty pink as you scroll
 *  [data-fx="fill"]       paragraph: words fill with colour (data-fill-to) word by word
 *  [data-decode]          technical words decode/scramble once when they enter
 *  [data-fx="curtain"]    burgundy band that retracts (section transition)
 *  [data-fx="wipe"]       section that expands from an inset rounded mask
 *  [data-fx="stack"]      sticky stacking project cards: earlier cards scale back and dim
 *  .vel-marquee           CSS marquees that speed up with scroll velocity
 */

const PINK = "#D9A6A9";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+";

function decode(el: HTMLElement) {
  const text = el.dataset.decode || el.textContent || "";
  const w = el.getBoundingClientRect().width;
  el.style.display = "inline-block";
  el.style.width = `${w}px`;
  el.style.whiteSpace = "nowrap";
  const start = performance.now();
  const dur = 650;
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    const settled = Math.floor(p * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += i < settled || ch === " " || ch === "-" || ch === "&" ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
    else {
      el.textContent = text;
      el.style.width = "";
      el.style.display = "";
      el.style.whiteSpace = "";
    }
  };
  requestAnimationFrame(tick);
}

export function initScrollFx() {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  // hero name: letters fill with pink
  document.querySelectorAll<HTMLElement>('[data-fx="name"]').forEach((el) => {
    const chars = el.querySelectorAll(".kin-char");
    const hero = el.closest("section") ?? el;
    gsap.to(chars, {
      color: PINK,
      ease: "none",
      stagger: 0.06,
      scrollTrigger: { trigger: hero, start: "top top", end: "55% top", scrub: 0.6 },
    });
  });

  // paragraphs fill word by word
  document.querySelectorAll<HTMLElement>('[data-fx="fill"]').forEach((el) => {
    const to = el.dataset.fillTo || "#2B1418";
    gsap.to(el.querySelectorAll(".fw"), {
      color: to,
      ease: "none",
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 60%", scrub: 0.5 },
    });
  });

  // technical words decode once
  document.querySelectorAll<HTMLElement>("[data-decode]").forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => decode(el) });
  });

  // burgundy curtain retracting into the hero
  document.querySelectorAll<HTMLElement>('[data-fx="curtain"]').forEach((el) => {
    gsap.fromTo(
      el,
      { scaleY: 1 },
      { scaleY: 0, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top 95%", end: "top 35%", scrub: 0.4 } },
    );
  });

  // section expanding out of a rounded inset mask
  document.querySelectorAll<HTMLElement>('[data-fx="wipe"]').forEach((el) => {
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        el,
        { clipPath: "inset(0% 4% 0% 4% round 48px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.4 } },
      );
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

  // marquees speed up with scroll velocity
  const tracks = Array.from(document.querySelectorAll<HTMLElement>(".vel-marquee"));
  if (tracks.length) {
    let target = 0;
    let boost = 0;
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => (target = Math.abs(self.getVelocity())) });
    gsap.ticker.add(() => {
      target *= 0.9;
      boost += (Math.min(target / 350, 5) - boost) * 0.12;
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
