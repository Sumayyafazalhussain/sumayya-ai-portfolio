"use client";

import { useId, useState, type CSSProperties, type PointerEvent } from "react";
import { services } from "@/data/services";
import SectionHeader from "@/components/ui/SectionHeader";
import ServiceArt from "@/components/ui/ServiceArt";
import MagneticButton from "@/components/ui/MagneticButton";
import { Stagger } from "@/components/animations/Reveal";
import { scrollLinkProps } from "@/components/ui/scrollLink";
import { ArrowIcon } from "@/components/ui/Icons";

/** Each service has its own light: the preview's glow shifts colour and position as you move through the list. */
const GLOWS = [
  ["#D84D27", "20% 10%"],
  ["#F18A45", "85% 15%"],
  ["#F18A45", "15% 85%"],
  ["#B2ADA5", "80% 80%"],
  ["#6B6259", "50% 0%"],
  ["#D84D27", "100% 50%"],
  ["#F18A45", "0% 50%"],
  ["#B2ADA5", "50% 100%"],
] as const;

const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * 02 Services: an editorial index. Desktop: hovering or focusing a row lights it with a tangerine spotlight
 * and swaps the sticky preview (its illustration draws itself, the card tilts toward the pointer). Every row
 * is also a disclosure button, so touch and keyboard users open the details in place.
 */
export default function Services() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();

  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
  };
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  const s = services[active];
  const [glow, at] = GLOWS[active % GLOWS.length];

  return (
    <section id="services" aria-labelledby="services-title" className="grain relative bg-graphite-2 px-5 py-24 text-pearl md:px-8 md:py-32">
      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeader
          index={2}
          label="Services"
          id="services-title"
          title="Eight ways I"
          accent="can help you."
          aside={<p className="max-w-[34ch] text-[1.0625rem] leading-[1.6] text-pearl-dim lg:pb-3">From a first AI feature to a complete, deployed business. Hover, tap or focus a service to see what you get.</p>}
        />

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* sticky preview (desktop) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28">
              <div
                onPointerMove={tilt}
                onPointerLeave={untilt}
                data-cursor="Let's talk"
                style={{ transform: "perspective(1200px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" } as CSSProperties}
                className="surface-carbon grain on-dark relative aspect-[4/5] overflow-hidden rounded-[2rem] p-8 shadow-[0_50px_100px_-50px_rgb(15_16_17/0.8)] transition-transform duration-700 ease-[var(--ease-silk)]"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 transition-[background] duration-1000"
                  style={{ background: `radial-gradient(60% 50% at ${at}, ${glow}55, transparent 70%)` }}
                />
                <div className="relative z-[1] flex h-full flex-col">
                  <div className="mono flex items-center justify-between text-pearl-dim">
                    <span>Service</span>
                    <span className="tabular text-tangerine">
                      {num(active)} / {num(services.length - 1)}
                    </span>
                  </div>
                  <div className="relative mx-auto mt-2 aspect-[4/5] w-[68%] text-pearl">
                    {services.map((sv, i) => (
                      <ServiceArt
                        key={sv.art}
                        name={sv.art}
                        on={i === active}
                        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
                      />
                    ))}
                  </div>
                  <div key={active} className="panel-in mt-auto">
                    <p className="mono text-tangerine">{s.tag}</p>
                    <p className="font-heading mt-3 text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.035em] text-pearl">{s.title}</p>
                    <p className="mt-3 max-w-[40ch] text-[1.0625rem] leading-[1.6] text-pearl-dim">{s.detail}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* index */}
          <div className="lg:col-span-7">
            <span aria-hidden className="block h-px bg-stone" data-reveal="line" />
            <Stagger as="ul">
              {services.map((sv, i) => {
                const isOpen = open === i;
                const btn = `${uid}-b${i}`;
                const panel = `${uid}-p${i}`;
                return (
                  <li
                    key={sv.title}
                    data-active={active === i}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onPointerMove={spot}
                    className="svc-row group/row relative border-b border-stone"
                  >
                    <span aria-hidden className="svc-row__spot" />
                    <h3 className="relative">
                      <button
                        id={btn}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panel}
                        onClick={() => {
                          setOpen(isOpen ? null : i);
                          setActive(i);
                        }}
                        onFocus={() => setActive(i)}
                        className="flex w-full items-center gap-4 py-6 text-left md:gap-6 md:py-8"
                      >
                        <span className={`mono w-9 shrink-0 tabular-nums transition-colors duration-500 ${active === i ? "text-tangerine" : "text-pearl-dim"}`}>{num(i)}</span>
                        <span className="relative flex-1 lg:pr-12">
                          <span
                            aria-hidden
                            className={`absolute -left-1 top-1/2 h-px w-0 -translate-y-1/2 bg-tangerine transition-[width] duration-700 ease-[var(--ease-expo)] lg:group-hover/row:w-8 ${active === i ? "lg:w-8" : ""}`}
                          />
                          <span
                            className={`font-heading block text-[clamp(1.3rem,2.5vw,2.3rem)] font-semibold leading-[1.1] tracking-[-0.03em] transition-transform duration-700 ease-[var(--ease-expo)] lg:group-hover/row:translate-x-11 ${
                              active === i ? "lg:translate-x-11" : ""
                            }`}
                          >
                            {sv.title}
                          </span>
                        </span>
                        <span className="mono hidden max-w-[13rem] text-right leading-relaxed text-pearl-dim xl:block">{sv.tag}</span>
                        <span
                          aria-hidden
                          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,rotate] duration-500 ${
                            isOpen ? "rotate-45 border-flame bg-flame text-carbon-2" : "border-stone text-pearl group-hover/row:border-tangerine"
                          }`}
                        >
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M8 2v12M2 8h12" />
                          </svg>
                        </span>
                      </button>
                    </h3>
                    <div id={panel} role="region" aria-labelledby={btn} className="svc-panel relative" data-open={isOpen} inert={!isOpen}>
                      <div>
                        <div className="grid gap-6 pb-8 pl-[3.25rem] pr-2 md:pl-[3.75rem] lg:grid-cols-[1fr_auto] lg:items-end">
                          <div>
                            <p className="mono text-tangerine xl:hidden">{sv.tag}</p>
                            <p className="mt-2 max-w-[58ch] text-[1.0625rem] leading-[1.65] text-pearl/90">{sv.detail}</p>
                          </div>
                          <div className="surface-carbon on-dark relative w-40 overflow-hidden rounded-2xl p-3 text-pearl lg:hidden">
                            <ServiceArt name={sv.art} on={isOpen} className="h-auto w-full" />
                          </div>
                          <MagneticButton label="Discuss this" href="#contact" tone="outline-pearl" size="sm" icon={<ArrowIcon className="h-3.5 w-3.5 rotate-45" />} className="justify-self-start" />
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </Stagger>
            <p className="mt-10 text-[1.0625rem] text-pearl-dim">
              Not sure which one fits?{" "}
              <a href="#contact" {...scrollLinkProps("#contact")} data-cursor-hover className="link-underline font-medium text-tangerine">
                Tell me about your business
              </a>{" "}
              and I&apos;ll suggest the right build.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
