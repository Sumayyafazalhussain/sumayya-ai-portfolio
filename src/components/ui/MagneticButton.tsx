"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

type Props = {
  label: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** solid = white pill (accent glow on hover) · ghost = hairline pill */
  variant?: "solid" | "ghost";
  /** Liquid-cursor label shown while hovering, e.g. "Hire". */
  cursor?: string;
  external?: boolean;
  download?: boolean;
  icon?: ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
  size?: "md" | "sm";
};

/** Pill button that leans toward the pointer; its label rolls on hover. */
export default function MagneticButton({
  label,
  href,
  onClick,
  variant = "solid",
  cursor,
  external,
  download,
  icon,
  className = "",
  type = "button",
  disabled,
  ariaLabel,
  size = "md",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cfg = { duration: 0.8, ease: "elastic.out(1, 0.4)" };
    const xTo = gsap.quickTo(el, "x", cfg);
    const yTo = gsap.quickTo(el, "y", cfg);
    const ixTo = gsap.quickTo(inner.current, "x", cfg);
    const iyTo = gsap.quickTo(inner.current, "y", cfg);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * 0.28);
      yTo(dy * 0.38);
      ixTo(dx * 0.1);
      iyTo(dy * 0.14);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
      ixTo(0);
      iyTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  });

  const sizing = size === "sm" ? "h-10 px-5 text-[0.85rem]" : "h-12 px-7 text-[0.92rem] md:h-[3.25rem]";
  const base = `group relative isolate inline-flex select-none items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.01em] transition-[color,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-silk)] disabled:opacity-60 ${sizing}`;
  const styles =
    variant === "solid"
      ? "bg-fg text-bg shadow-[0_0_0_0_rgb(183_148_246/0)] hover:shadow-[0_10px_40px_-8px_rgb(183_148_246/0.55),0_0_0_1px_rgb(245_154_194/0.6)]"
      : "border border-line-strong bg-surface/60 text-fg hover:border-orchid/60";

  const content = (
    <>
      {variant === "solid" && (
        <span
          aria-hidden
          className="bg-accent absolute inset-0 -z-10 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      )}
      <span ref={inner} className="relative inline-flex items-center gap-2.5">
        <span className="roll">
          <span className="roll__inner">
            <span>{label}</span>
            <span aria-hidden>{label}</span>
          </span>
        </span>
        {icon}
      </span>
    </>
  );

  const cls = `${base} ${styles} ${variant === "solid" ? "hover:text-bg" : ""} ${className}`;

  if (href) {
    const isHash = href.startsWith("#") && href.length > 1;
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        className={cls}
        data-cursor={cursor}
        aria-label={ariaLabel}
        download={download || undefined}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (isHash) {
            e.preventDefault();
            scrollToTarget(href);
            history.replaceState(null, "", href);
          }
        }}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cls}
      data-cursor={cursor}
    >
      {content}
    </button>
  );
}
