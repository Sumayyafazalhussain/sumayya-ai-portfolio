"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import type { services } from "@/data/services";
import { ArrowIcon, ServiceIcon } from "@/components/ui/Icons";
import { scrollLinkProps } from "@/components/ui/scrollLink";

type Service = (typeof services)[number];

/**
 * 3D flip card. Desktop: flips on hover. Touch: tap to flip, tap the back to return.
 * Keyboard: Enter/Space on the card flips it and moves focus to "Let's talk"; Escape or Tab away flips back.
 * Reduced motion: both sides are shown as plain stacked text (see .flip rules in globals.css).
 */
export default function FlipCard({ service, index }: { service: Service; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const backId = useId();
  const front = useRef<HTMLButtonElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const viaKey = useRef(false);
  /** time of the last keyboard flip (inert focus fix-up blurs asynchronously right after it) */
  const keyAt = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    queueMicrotask(() => setReduced(mq.matches));
  }, []);

  useEffect(() => {
    if (!viaKey.current) return;
    viaKey.current = false;
    // wait for the flip to pass 90° before moving focus
    const t = setTimeout(() => (flipped ? link.current : front.current)?.focus({ preventScroll: true }), 220);
    return () => clearTimeout(t);
  }, [flipped]);

  const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && setFlipped(true);
  /** spotlight follows the pointer (CSS variables, no re-render) */
  const onMove = (e: PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onLeave = (e: PointerEvent) => e.pointerType === "mouse" && setFlipped(false);
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    // a keyboard flip makes the focused face inert for a moment; that blur isn't "leaving the card"
    if (e.relatedTarget === null && performance.now() - keyAt.current < 800) return;
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFlipped(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && flipped) {
      viaKey.current = true;
      keyAt.current = performance.now();
      setFlipped(false);
    }
  };

  const num = String(index + 1).padStart(2, "0");
  const live = !reduced;

  return (
    <li
      data-reveal="up"
      style={{ "--d": `${index * 0.06}s` } as CSSProperties}
      className="flip group/card h-[176px] xs:h-[232px]"
      data-flipped={live && flipped}
      onPointerEnter={live ? onEnter : undefined}
      onPointerLeave={live ? onLeave : undefined}
      onPointerMove={live ? onMove : undefined}
      onBlur={live ? onBlur : undefined}
      onKeyDown={live ? onKey : undefined}
    >
      <div className="flip__inner">
        {/* front */}
        <div className="flip__face" inert={live && flipped}>
          {live ? (
            <button
              ref={front}
              type="button"
              aria-expanded={flipped}
              aria-controls={backId}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  viaKey.current = true;
                  keyAt.current = performance.now();
                }
              }}
              data-cursor-hover
              className="glow relative flex h-full w-full flex-col rounded-[22px] border border-line bg-sand p-5 text-left transition-[border-color,box-shadow] duration-500 group-hover/card:shadow-[0_28px_60px_-30px_rgb(107_31_46/0.55)] md:p-6"
            >
              <span aria-hidden className="glow__spot" />
              <span aria-hidden className="glow__border" />
              <FrontContent service={service} num={num} />
            </button>
          ) : (
            <div className="flex h-full flex-col rounded-t-[22px] border border-b-0 border-line bg-sand p-5 md:p-6">
              <FrontContent service={service} num={num} />
            </div>
          )}
        </div>

        {/* back */}
        <div
          id={backId}
          inert={live && !flipped}
          onClick={(e) => {
            if (live && !(e.target as HTMLElement).closest("a")) setFlipped(false);
          }}
          className={`flip__face flip__back on-deep glow flex flex-col bg-deep p-5 text-cream md:p-6 ${
            live ? "rounded-[22px] shadow-[0_24px_50px_-26px_rgb(74_20_32/0.8)]" : "rounded-b-[22px]"
          }`}
        >
          {live && <span aria-hidden className="glow__border" />}
          <p className="relative font-display text-[1.05rem] italic text-pink">{service.title}</p>
          <p className="relative mt-3 text-[0.95rem] leading-relaxed text-cream md:text-[1rem]">{service.detail}</p>
          <a
            ref={link}
            href="#contact"
            {...scrollLinkProps("#contact")}
            data-cursor-hover
            className="relative mt-auto inline-flex items-center gap-2 self-start pt-4 text-[0.9rem] font-medium text-cream"
          >
            <span className="link-underline">Let&apos;s talk</span>
            <ArrowIcon className="h-3.5 w-3.5 text-pink" />
          </a>
        </div>
      </div>
    </li>
  );
}

function FrontContent({ service, num }: { service: Service; num: string }) {
  return (
    <>
      <span className="relative flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-wine shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors duration-500 group-hover/card:bg-wine group-hover/card:text-cream">
          <ServiceIcon name={service.icon} className="h-6 w-6" />
        </span>
        <span className="font-display text-[1.1rem] text-rose">{num}</span>
      </span>
      <span className="relative mt-auto block text-[1.08rem] font-semibold leading-snug tracking-[-0.015em] text-wine md:text-[1.15rem]">
        {service.title}
      </span>
      {service.tag && <span className="relative mt-1.5 block text-[0.84rem] leading-snug text-muted">{service.tag}</span>}
    </>
  );
}
