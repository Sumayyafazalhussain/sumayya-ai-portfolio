"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { m, useMotionValue, useSpring } from "framer-motion";
import { scrollLinkProps } from "@/components/ui/scrollLink";

type Tone = "flame" | "tangerine" | "pearl" | "carbon" | "outline-pearl" | "outline-carbon";

/**
 * [button classes, fill-disc colour, text colour while filled]
 * Flame buttons carry Carbon labels (4.5:1), set bold and a size up so they read as large text with margin.
 */
const TONES: Record<Tone, [string, string, string]> = {
  flame: ["bg-flame text-carbon-2 shadow-[0_16px_38px_-14px_rgb(216_77_39/0.6)]", "bg-tangerine", "group-hover:text-carbon-2 group-focus-visible:text-carbon-2"],
  tangerine: ["bg-tangerine text-carbon-2 shadow-[0_14px_34px_-14px_rgb(241_138_69/0.55)]", "bg-pearl", "group-hover:text-carbon-2 group-focus-visible:text-carbon-2"],
  pearl: ["bg-pearl text-carbon-2 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.5)]", "bg-tangerine", "group-hover:text-carbon-2 group-focus-visible:text-carbon-2"],
  carbon: ["bg-carbon text-pearl shadow-[0_14px_34px_-16px_rgb(0_0_0/0.7)]", "bg-tangerine", "group-hover:text-carbon-2 group-focus-visible:text-carbon-2"],
  "outline-pearl": ["border border-pearl/60 text-pearl hover:border-pearl", "bg-pearl", "group-hover:text-carbon-2 group-focus-visible:text-carbon-2"],
  "outline-carbon": ["border border-carbon/30 text-carbon", "bg-carbon", "group-hover:text-pearl group-focus-visible:text-pearl"],
};

type Props = {
  label: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  tone?: Tone;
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
  tone = "carbon",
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

  const [toneCls, fillCls, textCls] = TONES[tone];
  const flame = tone === "flame";
  const cls = `group relative isolate inline-flex select-none items-center justify-center gap-3 overflow-hidden rounded-full font-heading tracking-[-0.01em] transition-[border-color,color,box-shadow] duration-[400ms] ${
    size === "sm" ? `h-11 px-5 ${flame ? "text-[0.95rem] font-bold" : "text-[0.85rem] font-semibold"}` : `h-14 px-7 ${flame ? "text-[1.1875rem] font-bold" : "text-[0.95rem] font-semibold"}`
  } ${toneCls} ${textCls} ${className}`;

  const inner = (
    <>
      <span aria-hidden className={`btn-fill -z-10 ${fillCls}`} />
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
