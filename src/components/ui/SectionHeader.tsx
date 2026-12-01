"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

/** "01 ──────── About" — champagne number, a hairline that draws itself, and an eyebrow label. */
export default function SectionHeader({ index, label }: { index: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } });
        tl.from("[data-num]", { yPercent: 100, duration: 1.1 })
          .from("[data-line]", { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, 0.1)
          .from("[data-label]", { opacity: 0, x: 16, duration: 1 }, 0.5);
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="flex items-center gap-5 md:gap-8" aria-hidden>
      <span className="overflow-hidden font-serif text-2xl leading-none text-gold md:text-3xl">
        <span data-num className="block italic">
          {String(index).padStart(2, "0")}
        </span>
      </span>
      <span data-line className="h-px flex-1 origin-left bg-gold/45" />
      <span data-label className="eyebrow">
        {label}
      </span>
    </div>
  );
}
