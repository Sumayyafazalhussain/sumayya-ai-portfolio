"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, MQ, ScrollTrigger } from "@/lib/gsap";
import { services } from "@/data/services";
import SectionHeader from "@/components/ui/SectionHeader";
import ServiceDiagram from "@/components/ui/ServiceDiagram";

/** Pauses CSS loops inside `el` while it is off-screen. */
function usePauseOffscreen(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-paused", "");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.removeAttribute("data-paused");
      else el.setAttribute("data-paused", "");
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/**
 * Feature tour. Desktop: the list scrolls while a sticky "system window" swaps to the
 * live diagram of the service in focus. Mobile: every service carries its own diagram.
 */
export default function Services() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  usePauseOffscreen(stage);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-service]");
      const triggers = items.map((item, i) =>
        ScrollTrigger.create({
          trigger: item,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        }),
      );

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        items.forEach((item) => {
          gsap.from(item.querySelectorAll("[data-rise]"), {
            y: 30,
            opacity: 0,
            duration: 1,
            stagger: 0.07,
            scrollTrigger: { trigger: item, start: "top 80%", once: true },
          });
        });
        gsap.from(stage.current, {
          y: 60,
          opacity: 0,
          scale: 0.97,
          duration: 1.4,
          scrollTrigger: { trigger: stage.current, start: "top 85%", once: true },
        });
      });
      return () => triggers.forEach((t) => t.kill());
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="relative px-5 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader
          index={2}
          label="Services"
          id="services-title"
          title="Systems that do"
          accent="real work."
          lede="From a single agent to a complete online business, designed, built and deployed end to end."
        />

        <div className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-12 lg:gap-12">
          <ol className="lg:col-span-5">
            {services.map((s, i) => {
              const on = active === i;
              return (
                <li
                  key={s.title}
                  data-service
                  className="relative border-t border-line py-10 last:border-b lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:py-16"
                >
                  <span
                    aria-hidden
                    className={`bg-accent absolute -top-px left-0 h-px transition-[width] duration-700 ease-[var(--ease-silk)] ${
                      on ? "w-full lg:w-full" : "w-0"
                    }`}
                  />
                  <p data-rise className="mono flex items-center gap-3 text-[0.75rem] text-muted">
                    <span className={on ? "text-accent" : ""}>{String(i + 1).padStart(2, "0")}</span>
                    <span aria-hidden className="h-px w-6 bg-line-strong" />
                    <span>service</span>
                  </p>
                  <h3
                    data-rise
                    className={`mt-5 max-w-[16ch] text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.04em] transition-colors duration-500 ${
                      on ? "text-fg" : "text-fg lg:text-muted"
                    }`}
                  >
                    {s.title}
                  </h3>
                  <p data-rise className="mt-4 max-w-[42ch] text-[1.02rem] leading-relaxed text-muted">
                    {s.description}
                  </p>
                  {/* mobile / tablet: inline diagram */}
                  <div data-rise className="glass mt-8 aspect-[10/7] overflow-hidden rounded-2xl p-3 lg:hidden">
                    <ServiceDiagram name={s.diagram} />
                  </div>
                </li>
              );
            })}
          </ol>

          {/* desktop: sticky live system window */}
          <div className="relative hidden lg:col-span-7 lg:block">
            <div ref={stage} className="sticky top-[calc(50vh-17rem)]">
              <div className="glass edge-light overflow-hidden rounded-[20px]">
                <div className="flex h-10 items-center gap-3 border-b border-line px-4">
                  <span className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                    <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                    <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
                  </span>
                  <span className="mono text-[0.7rem] text-muted">
                    system / <span className="text-fg">{services[active].diagram}</span>
                  </span>
                  <span className="mono ml-auto text-[0.68rem] text-muted tabular-nums">
                    {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="relative aspect-[10/7]">
                  <div aria-hidden className="grid-lines absolute inset-0 opacity-50 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000,transparent)]" />
                  {services.map((s, i) => (
                    <div
                      key={s.title}
                      aria-hidden
                      className={`absolute inset-0 p-8 transition-[opacity,transform,filter] duration-700 ease-[var(--ease-silk)] ${
                        active === i ? "scale-100 opacity-100 blur-0" : "pointer-events-none scale-[0.97] opacity-0 blur-[6px]"
                      }`}
                      {...(active === i ? {} : { "data-paused": "" })}
                    >
                      <ServiceDiagram name={s.diagram} />
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 border-t border-line p-4">
                  {services.map((s, i) => (
                    <span
                      key={s.title}
                      aria-hidden
                      className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${active === i ? "bg-accent" : "bg-line"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
