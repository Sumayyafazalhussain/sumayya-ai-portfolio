"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const SPINS = 2; // extra full rotations of each reel before it lands

/** A number that rolls into place like a slot-machine reel, digit by digit. */
export default function SlotCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const digits = String(value).split("").map(Number);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const reels = gsap.utils.toArray<HTMLElement>("[data-reel]");
        reels.forEach((reel, i) => {
          const target = digits[i] + 10 * SPINS;
          gsap.fromTo(
            reel,
            { yPercent: 0 },
            {
              yPercent: -(target / (10 * (SPINS + 1))) * 100,
              duration: 2.4 + i * 0.35,
              ease: "expo.inOut",
              delay: i * 0.08,
              scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
            },
          );
        });
        gsap.from("[data-suffix]", {
          opacity: 0,
          x: -10,
          duration: 1,
          delay: 1.8,
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        });
      });
      mm.add(MQ.reduced, () => {
        gsap.utils.toArray<HTMLElement>("[data-reel]").forEach((reel, i) => {
          gsap.set(reel, { yPercent: -((digits[i] + 10 * SPINS) / (10 * (SPINS + 1))) * 100 });
        });
      });
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className="inline-flex items-baseline">
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span aria-hidden className="inline-flex">
        {digits.map((d, i) => (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden leading-none">
            <span data-reel className="flex flex-col will-change-transform" style={{ transform: `translateY(-${((d + 10 * SPINS) / (10 * (SPINS + 1))) * 100}%)` }}>
              {Array.from({ length: 10 * (SPINS + 1) }, (_, n) => (
                <span key={n} className="block h-[1em] leading-none tabular-nums">
                  {n % 10}
                </span>
              ))}
            </span>
          </span>
        ))}
        <span data-suffix className="serif-accent ml-[0.04em] leading-none">
          {suffix}
        </span>
      </span>
    </span>
  );
}
