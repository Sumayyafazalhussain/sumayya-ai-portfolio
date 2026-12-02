"use client";

import { useRef } from "react";
import { gsap, useLazyGSAP, MQ } from "@/lib/gsap";
import { about } from "@/data/about";

/** Splits the statement into words; words inside a highlight phrase are flagged. */
function words(text: string, highlight: string[]) {
  const marks: [number, number][] = highlight
    .map((h) => {
      const i = text.indexOf(h);
      return [i, i + h.length] as [number, number];
    })
    .filter(([i]) => i >= 0);
  const out: { w: string; hl: boolean }[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const s = m.index;
    out.push({ w: m[0], hl: marks.some(([a, b]) => s >= a && s < b) });
  }
  return out;
}

/** Tiny deterministic sparkline path for each metric card. */
function spark(seed: number, rising = true) {
  const pts: string[] = [];
  let y = 26;
  for (let i = 0; i <= 12; i++) {
    const n = Math.sin(seed * 9.1 + i * 1.7) * 4 + Math.cos(seed * 3.3 + i * 0.9) * 3;
    y = rising ? 30 - i * 1.7 + n : 12 + n * 0.4;
    pts.push(`${(i / 12) * 120},${Math.max(3, Math.min(33, y)).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
}

export default function About() {
  const root = useRef<HTMLElement>(null);
  const list = words(about.text, about.highlight);

  useLazyGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // statement lights up word by word as you read down
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: { trigger: "[data-statement]", start: "top 78%", end: "bottom 45%", scrub: 0.5 },
          },
        );

        // metric cards: rise, count up, draw sparkline
        const cards = gsap.utils.toArray<HTMLElement>("[data-metric]");
        gsap.from(cards, {
          y: 40,
          opacity: 0,
          duration: 1.1,
          stagger: 0.08,
          scrollTrigger: { trigger: "[data-metrics]", start: "top 85%", once: true },
        });
        cards.forEach((card, i) => {
          const num = card.querySelector<HTMLElement>("[data-num]")!;
          const target = Number(num.dataset.num);
          const o = { v: 0 };
          const clip = card.querySelector("[data-spark-clip]")!;
          gsap.set(clip, { attr: { width: 0 } });
          gsap
            .timeline({ scrollTrigger: { trigger: "[data-metrics]", start: "top 85%", once: true }, delay: 0.25 + i * 0.1 })
            .fromTo(
              o,
              { v: 0 },
              {
                v: target,
                duration: 1.8,
                ease: "power3.out",
                onUpdate: () => {
                  num.textContent = String(Math.round(o.v));
                },
              },
            )
            .to(clip, { attr: { width: 120 }, duration: 1.8, ease: "power2.inOut" }, 0);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative px-5 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 id="about-title" className="label flex items-center gap-3 lg:sticky lg:top-28">
              <span className="text-fg">01</span>
              <span aria-hidden className="h-px w-8 bg-line-strong" />
              <span>About</span>
            </h2>
          </div>
          <p
            data-statement
            className="text-[clamp(1.55rem,3.1vw,2.85rem)] font-medium leading-[1.22] tracking-[-0.03em] text-fg lg:col-span-9"
          >
            {list.map((t, i) => (
              <span key={i}>
                <span data-word className={`inline-block ${t.hl ? "text-accent" : ""}`}>
                  {t.w}
                </span>{" "}
              </span>
            ))}
          </p>
        </div>

        <ul data-metrics className="mt-20 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-28 lg:grid-cols-4">
          {about.stats.map((s, i) => (
            <li
              key={s.label}
              data-metric
              className="glass group relative overflow-hidden rounded-2xl p-5 md:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="mono text-[0.7rem] text-muted">{s.metric}</span>
                <span className="mono flex items-center gap-1.5 text-[0.64rem] text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-orchid/80" />
                  live
                </span>
              </div>
              <p className="mt-8 flex items-baseline text-[clamp(3rem,5vw,4.25rem)] font-semibold leading-none tracking-[-0.05em] text-fg">
                <span className="sr-only">
                  {s.value}
                  {s.suffix} {s.label}
                </span>
                <span aria-hidden data-num={s.value} className="tabular-nums">
                  {s.value}
                </span>
                <span aria-hidden className="text-accent ml-0.5">
                  {s.suffix}
                </span>
              </p>
              <p aria-hidden className="mt-2 text-[0.92rem] text-muted">
                {s.label}
              </p>
              <svg aria-hidden viewBox="0 0 120 36" className="mt-6 h-9 w-full overflow-visible" preserveAspectRatio="none">
                <defs>
                  <linearGradient id={`sp${i}`} x1="0" x2="1">
                    <stop offset="0" stopColor="#F59AC2" />
                    <stop offset="1" stopColor="#B794F6" />
                  </linearGradient>
                  <clipPath id={`spc${i}`}>
                    <rect data-spark-clip x="0" y="-4" width="120" height="44" />
                  </clipPath>
                </defs>
                <path d="M0 35.5 H120" stroke="var(--color-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path
                  clipPath={`url(#spc${i})`}
                  d={spark(i + 1, s.metric !== "api.uptime")}
                  fill="none"
                  stroke={`url(#sp${i})`}
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
