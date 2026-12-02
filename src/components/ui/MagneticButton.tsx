"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { m, useMotionValue, useSpring } from "framer-motion";
import { scrollLinkProps } from "@/components/ui/scrollLink";

type Tone = "cream" | "wine" | "outline-cream" | "outline-wine";

const TONES: Record<Tone, string> = {
  cream: "bg-cream text-deep hover:bg-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]",
  wine: "bg-wine text-cream hover:bg-deep shadow-[0_12px_30px_-14px_rgb(107_31_46/0.7)]",
  "outline-cream": "border border-cream/35 text-cream hover:border-cream hover:bg-cream/10",
  "outline-wine": "border border-wine/30 text-wine hover:border-wine hover:bg-wine/5",
};

type Props = {
  label: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  tone?: Tone;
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

/** Pill button that leans toward the pointer (fine pointers only); its label rolls on hover. */
export default function MagneticButton({
  label,
  href,
  onClick,
  tone = "wine",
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
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 });

  const onMove = (e: MouseEvent<HTMLElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const r = ref.current!.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.36);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const cls = `group relative inline-flex select-none items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.005em] transition-[background-color,border-color,color,box-shadow] duration-300 ${
    size === "sm" ? "h-12 px-6 text-[0.88rem]" : "h-[3.25rem] px-7 text-[0.95rem]"
  } ${TONES[tone]} ${className}`;

  const inner = (
    <>
      <span className="roll">
        <span className="roll__inner">
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </span>
      {icon && <span aria-hidden className="transition-transform duration-500 ease-[var(--ease-silk)] group-hover:translate-x-0.5">{icon}</span>}
    </>
  );

  const common = {
    onMouseMove: onMove,
    onMouseLeave: reset,
    style: { x: sx, y: sy },
    className: cls,
    "data-cursor-hover": true,
    "data-cursor": cursor,
    "aria-label": ariaLabel,
  };

  if (href) {
    const internal = href.startsWith("#");
    return (
      <m.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        {...common}
        onClick={internal ? scrollLinkProps(href).onClick : onClick}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        download={download || undefined}
      >
        {inner}
      </m.a>
    );
  }
  return (
    <m.button ref={ref as React.Ref<HTMLButtonElement>} type={type} disabled={disabled} onClick={onClick} {...common}>
      {inner}
    </m.button>
  );
}
