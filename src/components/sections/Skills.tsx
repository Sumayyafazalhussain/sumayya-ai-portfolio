"use client";

import { useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { skillGroups } from "@/data/skills";
import SectionHeader from "@/components/ui/SectionHeader";

/* Graph layout in a 1200 × 760 coordinate space (desktop ≥ xl). */
const W = 1200;
const H = 760;
const HUB = { x: 600, y: 380 };

type Pt = { x: number; y: number };

/** Positions for each group node and its skills. Hand-tuned so nothing collides. */
function layout() {
  const nodes: Record<string, { node: Pt; skills: Pt[] }> = {};
  for (const g of skillGroups) {
    const n = g.items.length;
    switch (g.id) {
      case "ai": {
        const ring: Pt[] = [
          { x: 455, y: 250 }, { x: 562, y: 236 }, { x: 672, y: 236 }, { x: 772, y: 250 }, // top
          { x: 838, y: 330 }, { x: 838, y: 430 }, // right
          { x: 745, y: 520 }, { x: 600, y: 534 }, { x: 455, y: 520 }, // bottom
          { x: 362, y: 430 }, { x: 362, y: 330 }, // left
        ];
        nodes[g.id] = { node: HUB, skills: ring.slice(0, n) };
        break;
      }
      case "frontend":
        nodes[g.id] = { node: { x: 140, y: 150 }, skills: g.items.map((_, i) => ({ x: 140, y: 212 + i * 44 })) };
        break;
      case "backend":
        nodes[g.id] = { node: { x: 1060, y: 130 }, skills: g.items.map((_, i) => ({ x: 1060, y: 190 + i * 44 })) };
        break;
      case "databases":
        nodes[g.id] = { node: { x: 1060, y: 400 }, skills: g.items.map((_, i) => ({ x: 1060, y: 458 + i * 44 })) };
        break;
      case "devops":
        nodes[g.id] = {
          node: { x: 600, y: 640 },
          skills: g.items.map((_, i) => ({ x: 600 + (i - (n - 1) / 2) * 104, y: 712 })),
        };
        break;
      default:
        nodes[g.id] = { node: { x: 600, y: 70 }, skills: g.items.map((_, i) => ({ x: 600 + (i + 1) * 150, y: 70 })) };
    }
  }
  return nodes;
}

const L = layout();
const pct = (p: Pt): CSSProperties => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });

function curve(a: Pt, b: Pt) {
  const mx = (a.x + b.x) / 2;
  return `M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
}

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const st = { trigger: "[data-graph]", start: "top 75%", once: true };
        gsap.fromTo("[data-edge]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.01, scrollTrigger: st });
        // these elements also have CSS opacity transitions (for dimming); hand opacity back to CSS when done
        gsap.from("[data-gnode]", { scale: 0.6, opacity: 0, duration: 1, stagger: 0.08, ease: "back.out(1.6)", scrollTrigger: st, clearProps: "opacity" });
        gsap.from("[data-chip]", { scale: 0.7, opacity: 0, duration: 0.8, stagger: 0.012, delay: 0.4, scrollTrigger: st, clearProps: "opacity" });
        gsap.from("[data-card]", {
          y: 30,
          opacity: 0,
          duration: 1,
          stagger: 0.06,
          scrollTrigger: { trigger: "[data-cards]", start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  // the AI hub never dims: every highlighted path leads to it
  const state = (id: string) => (active === null ? "idle" : active === id ? "on" : id === "ai" ? "idle" : "off");

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="relative overflow-hidden px-5 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader
          index={3}
          label="Skills"
          id="skills-title"
          title="One stack, with"
          accent="AI at the centre."
          lede="Hover or focus a cluster to trace how it connects to the AI core."
        />

        {/* desktop graph */}
        <div data-graph className="relative mx-auto mt-16 hidden aspect-[1200/760] max-w-[1320px] xl:block" onPointerLeave={() => setActive(null)}>
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[50%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(183_148_246/0.12),transparent)]" />
          <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="sk-a" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#F59AC2" />
                <stop offset="1" stopColor="#B794F6" />
              </linearGradient>
            </defs>
            {skillGroups.map((g) => {
              const s = state(g.id);
              const { node, skills } = L[g.id];
              const color = s === "on" ? "url(#sk-a)" : "#2E2E35";
              const opacity = s === "off" ? 0.35 : 1;
              return (
                <g key={g.id} style={{ opacity, transition: "opacity .5s" }}>
                  {g.id !== "ai" && (
                    <path
                      data-edge
                      pathLength={1}
                      strokeDasharray="1 1"
                      d={curve(HUB, node)}
                      fill="none"
                      stroke={s === "on" ? "url(#sk-a)" : "#3A3A42"}
                      strokeWidth={s === "on" ? 1.6 : 1}
                    />
                  )}
                  {skills.map((p, i) => (
                    <path
                      key={i}
                      data-edge
                      pathLength={1}
                      strokeDasharray="1 1"
                      d={g.id === "ai" || g.id === "devops" || g.id === "web3" ? `M${node.x} ${node.y} L${p.x} ${p.y}` : `M${node.x} ${node.y + 18} L${node.x} ${p.y} L${p.x} ${p.y}`}
                      fill="none"
                      stroke={color}
                      strokeWidth={s === "on" ? 1.3 : 1}
                    />
                  ))}
                  {g.id !== "ai" && (
                    <circle
                      r={3}
                      fill="url(#sk-a)"
                      className="packet"
                      style={{ offsetPath: `path("${curve(HUB, node)}")`, "--dur": "3.2s", "--delay": `${(g.id.length % 5) * 0.6}s` } as CSSProperties}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {skillGroups.map((g) => {
            const s = state(g.id);
            const { node, skills } = L[g.id];
            const hub = g.id === "ai";
            return (
              <div key={g.id} className="contents">
                <button
                  type="button"
                  data-gnode
                  onPointerEnter={() => setActive(g.id)}
                  onFocus={() => setActive(g.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive((a) => (a === g.id ? null : g.id))}
                  aria-pressed={active === g.id}
                  aria-label={`${g.title}: ${g.items.join(", ")}`}
                  style={pct(node)}
                  className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border font-medium tracking-[-0.01em] transition-[border-color,color,box-shadow,opacity] duration-500 ${
                    hub ? "px-6 py-3 text-[1.05rem]" : "px-4 py-2 text-[0.9rem]"
                  } ${
                    s === "on" || hub
                      ? "border-orchid/60 bg-surface-2 text-fg shadow-[0_0_40px_-8px_rgb(183_148_246/0.55)]"
                      : "border-line-strong bg-surface text-fg"
                  } ${s === "off" ? "opacity-40" : ""}`}
                >
                  {hub && <span aria-hidden className="bg-accent absolute inset-0 -z-10 rounded-full opacity-[0.12]" />}
                  {g.title}
                  <span aria-hidden className="mono ml-2 text-[0.7em] text-muted">
                    {g.items.length}
                  </span>
                </button>
                {g.items.map((item, i) => (
                  <span
                    key={item}
                    aria-hidden
                    data-chip
                    onPointerEnter={() => setActive(g.id)}
                    style={pct(skills[i])}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border px-2.5 py-1 text-[0.78rem] transition-[border-color,color,opacity] duration-500 ${
                      s === "on" ? "border-orchid/40 bg-bg text-fg" : "border-line bg-bg text-muted"
                    } ${s === "off" ? "opacity-30" : ""}`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            );
          })}
        </div>

        {/* below xl: clustered cards */}
        <ul data-cards className="mt-14 grid gap-3 sm:grid-cols-2 xl:hidden">
          {skillGroups.map((g, i) => (
            <li key={g.id} data-card className={`glass rounded-2xl p-5 md:p-6 ${i === 0 ? "sm:col-span-2" : ""}`}>
              <h3 className="flex items-center justify-between text-[1.1rem] font-semibold tracking-[-0.02em] text-fg">
                <span className={i === 0 ? "text-accent" : ""}>{g.title}</span>
                <span className="mono text-xs text-muted">{g.items.length}</span>
              </h3>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {g.items.map((item) => (
                  <li key={item} className="rounded-md border border-line bg-bg/60 px-2.5 py-1 text-[0.82rem] text-fg/85">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
