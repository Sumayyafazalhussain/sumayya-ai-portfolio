"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { skillGroups } from "@/data/skills";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/animations/Reveal";
import { SparkIcon } from "@/components/ui/Icons";

const CYCLE = 6.5; // seconds per category while auto-advancing
const flow = skillGroups.filter((g) => g.layer === "flow");
const modules = skillGroups.filter((g) => g.layer === "module");
const num = (i: number) => String(i + 1).padStart(2, "0");

/** Node positions on an ellipse around the hub (percent of the stage), starting at the top. */
function orbit(n: number) {
  const rx = n > 8 ? 40 : 36;
  const ry = n > 8 ? 40 : 36;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + (n % 2 ? 0 : Math.PI / n);
    return { x: 50 + Math.cos(a) * rx, y: 50 + Math.sin(a) * ry, depth: 0.6 + ((i * 7) % 5) * 0.25 };
  });
}

/**
 * 03 Skills: a technical architecture rather than a list.
 *  1. The flow: AI Engineering → Full-Stack → Backend → Cloud & DevOps, with data packets travelling between
 *     layers and the Data and Web3 modules attached beneath. AI and DevOps carry extra weight.
 *  2. The constellation: pick a layer (tabs; auto-advances while in view until you interact) and its
 *     technologies orbit a hub. Edges draw in, packets flow along them, nodes shift with the pointer by depth.
 *  3. A velocity-reactive marquee of every technology.
 * All names are real text; the tab panel is a plain list for assistive tech.
 */
export default function Skills() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const g = skillGroups[active];
  const pts = orbit(g.items.length);

  // only cycle while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (section.current) io.observe(section.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || paused || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % skillGroups.length), CYCLE * 1000);
    return () => clearTimeout(t);
  }, [active, auto, paused, visible]);

  const select = (i: number, focus = false) => {
    setAuto(false);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const n = skillGroups.length;
    const map: Record<string, number> = { ArrowDown: (i + 1) % n, ArrowRight: (i + 1) % n, ArrowUp: (i - 1 + n) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in map) {
      e.preventDefault();
      select(map[e.key], true);
    }
  };

  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", `${((e.clientX - r.left) / r.width - 0.5) * 2}`);
    e.currentTarget.style.setProperty("--py", `${((e.clientY - r.top) / r.height - 0.5) * 2}`);
  };
  const onStageLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--px", "0");
    e.currentTarget.style.setProperty("--py", "0");
    setHovered(null);
  };

  const all = skillGroups.flatMap((x) => x.items.map((it) => it.name));
  const half = Math.ceil(all.length / 2);

  return (
    <section
      ref={section}
      id="skills"
      aria-labelledby="skills-title"
      className="surface-carbon grain on-dark curtain z-10 overflow-hidden pb-20 pt-20 md:pb-28 md:pt-28"
    >
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionHeader
          index={3}
          label="Skills"
          id="skills-title"
          title="A technical"
          accent="ecosystem."
          dark
          aside={
            <p className="max-w-[36ch] text-[1.0625rem] leading-[1.6] text-pearl-dim lg:pb-3">
              From the model to the server it runs on. Every layer of a production AI product, built and deployed by one engineer.
            </p>
          }
        />

        {/* ───── 1. architecture flow ───── */}
        <div className="mt-16 md:mt-20">
          <Reveal variant="fade" as="p" className="mono text-tangerine">
            Architecture
          </Reveal>
          <ol className="relative mt-5 grid gap-3 md:grid-cols-4 md:gap-0">
            {flow.map((layer, i) => {
              const idx = skillGroups.indexOf(layer);
              const on = active === idx;
              return (
                <li key={layer.id} className="relative md:px-2 first:md:pl-0 last:md:pr-0" data-reveal="up" style={{ "--d": `${i * 0.12}s` } as CSSProperties}>
                  <button
                    type="button"
                    onClick={() => select(idx)}
                    aria-label={`${layer.layerLabel}: show ${layer.items.length} technologies`}
                    className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border p-5 text-left shadow-[inset_0_1px_0_rgb(245_237_225/0.06)] transition-[background-color,border-color,transform,box-shadow] duration-500 ease-[var(--ease-silk)] hover:-translate-y-1 hover:border-flame/50 hover:shadow-[inset_0_1px_0_rgb(245_237_225/0.08),0_30px_70px_-40px_rgb(216_77_39/0.4)] md:p-6 ${
                      on ? "border-tangerine/70 bg-pearl/[0.07]" : layer.featured ? "border-tangerine/30 bg-pearl/[0.04]" : "border-pearl/12 bg-transparent"
                    } md:min-h-[13.5rem]`}
                  >
                    {layer.featured && (
                      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(closest-side,rgb(241_138_69/0.35),transparent)]" />
                    )}
                    <span className="mono flex items-center justify-between text-pearl-dim">
                      <span className={layer.featured ? "text-tangerine" : ""}>L{i + 1}</span>
                      {layer.featured && (
                        <span className="inline-flex items-center gap-1.5 text-tangerine">
                          <SparkIcon className="h-2.5 w-2.5" /> Core
                        </span>
                      )}
                    </span>
                    <span className={`mt-6 block leading-[1.05] ${layer.featured ? "t-accent text-[clamp(1.9rem,2.6vw,2.6rem)] text-tangerine" : "font-heading text-[clamp(1.3rem,1.8vw,1.65rem)] font-semibold tracking-[-0.035em] text-pearl"}`}>
                      {layer.layerLabel}
                    </span>
                    <span className="mt-auto block pt-6 text-[0.9375rem] leading-snug text-pearl-dim">
                      {layer.items
                        .slice(0, 3)
                        .map((x) => x.name)
                        .join(" · ")}
                      <span className="text-tangerine"> +{Math.max(0, layer.items.length - 3)}</span>
                    </span>
                  </button>
                  {/* connector to the next layer, with a travelling packet */}
                  {i < flow.length - 1 && (
                    <span aria-hidden className="absolute -bottom-3 left-1/2 z-10 h-3 w-px bg-tangerine/40 md:bottom-auto md:left-auto md:right-[-0.5rem] md:top-1/2 md:h-px md:w-4">
                      <span className="packet-y absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-tangerine md:hidden" style={{ "--k": i } as CSSProperties} />
                      <span className="packet-x absolute top-1/2 hidden h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-tangerine md:block" style={{ "--k": i } as CSSProperties} />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {/* attached modules */}
          <div className="mt-3 flex flex-wrap items-center gap-3 md:ml-[25%] md:mt-0 md:pl-2">
            <span aria-hidden className="hidden h-8 w-px bg-tangerine/40 md:block" />
            {modules.map((mod) => {
              const idx = skillGroups.indexOf(mod);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => select(idx)}
                  className={`mono inline-flex items-center gap-2 rounded-full border px-4 py-2.5 transition-[color,border-color,background-color,transform,box-shadow] duration-300 ease-[var(--ease-silk)] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgb(216_77_39/0.5)] md:mt-3 ${
                    active === idx ? "border-tangerine/70 bg-pearl/[0.07] text-pearl" : "border-pearl/15 text-pearl-dim hover:border-tangerine/50 hover:text-pearl"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-pearl-dim" />
                  {mod.layerLabel}
                  <span className="text-tangerine">{String(mod.items.length).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ───── 2. constellation ───── */}
        <div className="mt-20 grid gap-8 md:mt-24 lg:grid-cols-[19rem_1fr] lg:gap-12">
          <div
            role="tablist"
            aria-label="Technology layers"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            {skillGroups.map((grp, i) => {
              const on = i === active;
              return (
                <button
                  key={grp.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`skills-tab-${grp.id}`}
                  aria-selected={on}
                  aria-controls="skills-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`group relative shrink-0 text-left transition-colors duration-300 max-lg:rounded-full max-lg:border max-lg:px-4 max-lg:py-2.5 lg:border-b lg:border-pearl/10 lg:py-4 ${
                    on ? "text-pearl max-lg:border-tangerine/70 max-lg:bg-pearl/[0.07]" : "text-pearl-dim hover:text-pearl max-lg:border-pearl/15"
                  }`}
                >
                  <span className="flex items-baseline gap-3">
                    <span className={`mono tabular-nums ${on ? "text-tangerine" : ""}`}>{num(i)}</span>
                    <span className="whitespace-nowrap font-heading font-semibold lg:text-[1.15rem]">{grp.title}</span>
                    {grp.featured && <SparkIcon className="h-2.5 w-2.5 text-tangerine" aria-hidden />}
                    <span className="mono ml-auto hidden tabular-nums lg:inline">{String(grp.items.length).padStart(2, "0")}</span>
                  </span>
                  {/* auto-advance progress */}
                  <span aria-hidden className="absolute inset-x-0 -bottom-px hidden h-px overflow-hidden lg:block">
                    {on &&
                      (auto && !paused && visible ? (
                        <span key={`p-${active}`} className="tab-progress block h-full bg-tangerine" style={{ "--dur": `${CYCLE}s` } as CSSProperties} />
                      ) : (
                        <span className="block h-full bg-tangerine" />
                      ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="skills-panel"
            role="tabpanel"
            aria-labelledby={`skills-tab-${g.id}`}
            className="relative"
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div
              ref={stage}
              onPointerMove={onStageMove}
              onPointerLeave={onStageLeave}
              onPointerEnter={() => setPaused(true)}
              className="relative overflow-hidden rounded-[2rem] border border-pearl/10 bg-carbon-2/60 md:aspect-[16/10]"
            >
              {/* stage texture: rings + crosshair */}
              <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
                <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-pearl/[0.06]" />
                <div className="absolute left-1/2 top-1/2 aspect-square w-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-pearl/[0.08]" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-pearl/[0.05]" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-pearl/[0.05]" />
              </div>
              <p aria-hidden className="mono absolute left-5 top-5 hidden text-pearl-dim md:block">
                {num(active)} — {g.layerLabel}
              </p>
              <p aria-hidden className="mono absolute right-5 top-5 hidden text-tangerine md:block">
                {String(g.items.length).padStart(2, "0")} nodes
              </p>

              {/* edges (md+) */}
              <svg key={`edges-${g.id}`} aria-hidden viewBox="0 0 160 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">
                {pts.map((p, i) => (
                  <g key={i}>
                    <line
                      x1="80"
                      y1="50"
                      x2={p.x * 1.6}
                      y2={p.y}
                      pathLength={1}
                      className="edge"
                      style={{ "--k": i } as CSSProperties}
                      stroke={hovered === i ? "#F18A45" : "rgb(178 173 165 / 0.35)"}
                      strokeWidth={hovered === i ? 0.32 : 0.2}
                    />
                    <line x1="80" y1="50" x2={p.x * 1.6} y2={p.y} pathLength={1} className="flow-packet" style={{ "--k": i } as CSSProperties} stroke="#F18A45" strokeWidth={0.5} strokeLinecap="round" />
                  </g>
                ))}
              </svg>

              {/* hub */}
              <div key={`hub-${g.id}`} className="panel-in relative z-[1] p-6 md:absolute md:left-1/2 md:top-1/2 md:w-[34%] md:-translate-x-1/2 md:-translate-y-1/2 md:p-0 md:text-center">
                <span aria-hidden className="absolute inset-[-18%] -z-10 hidden rounded-full bg-[radial-gradient(closest-side,rgb(216_77_39/0.9),rgb(15_16_17/0.6)_70%,transparent)] md:block" />
                <p className="mono text-tangerine md:hidden">{num(active)}</p>
                <h3 className={`mt-2 leading-[1] md:mt-0 ${g.featured ? "t-accent text-[clamp(2rem,3vw,2.9rem)] text-tangerine" : "font-heading text-[clamp(1.5rem,2.2vw,2.1rem)] font-semibold tracking-[-0.035em] text-pearl"}`}>
                  {g.title}
                </h3>
                <p className="mt-3 max-w-[30ch] text-[1rem] leading-snug text-pearl-dim md:mx-auto">{g.role}</p>
              </div>

              {/* nodes */}
              <ul key={`nodes-${g.id}`} aria-label={`${g.title} technologies`} className="relative grid grid-cols-1 gap-px p-3 pt-0 xs:grid-cols-2 md:static md:block md:p-0">
                {g.items.map((it, i) => {
                  const p = pts[i];
                  return (
                    <li
                      key={it.name}
                      onPointerEnter={() => setHovered(i)}
                      onPointerLeave={() => setHovered(null)}
                      style={{ "--x": `${p.x}%`, "--y": `${p.y}%`, "--depth": p.depth, "--k": i } as CSSProperties}
                      className="node group/node md:absolute md:left-[var(--x)] md:top-[var(--y)] md:z-[2]"
                    >
                      <span
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease-silk)] md:whitespace-nowrap md:rounded-full md:py-2 md:backdrop-blur-sm ${
                          hovered === i
                            ? "-translate-y-0.5 border-tangerine/80 bg-graphite-2 shadow-[0_10px_30px_-10px_rgb(241_138_69/0.45)]"
                            : "border-pearl/12 bg-carbon-2/80"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${g.featured ? "bg-tangerine" : "bg-pearl-dim"}`} />
                        <span className="min-w-0">
                          <span className="font-heading block text-[1rem] font-semibold leading-tight tracking-[-0.02em] text-pearl">{it.name}</span>
                          <span className="block font-mono text-[0.75rem] tracking-[0.02em] text-pearl-dim md:hidden md:group-hover/node:block">{it.note}</span>
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ───── 3. marquee of everything ───── */}
      <div aria-hidden className="mt-20 space-y-3 md:mt-28">
        {[all.slice(0, half), all.slice(half)].map((row, r) => (
          <div key={r} className="marquee marquee-fade overflow-hidden">
            <div className="marquee-track vel-marquee flex w-max" style={{ animationDuration: `${row.length * 4}s`, animationDirection: r ? "reverse" : "normal" } as CSSProperties}>
              {[0, 1].map((k) => (
                <ul key={k} className="flex shrink-0 items-center">
                  {row.map((t, j) => (
                    <li key={`${t}-${j}`} className="flex items-center">
                      <span className={`px-6 text-[clamp(1.8rem,3.6vw,3.4rem)] leading-tight ${j % 3 === 1 ? "t-accent text-tangerine" : "font-heading font-semibold tracking-[-0.03em] text-pearl-dim"}`}>
                        {t}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-tangerine/60" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
