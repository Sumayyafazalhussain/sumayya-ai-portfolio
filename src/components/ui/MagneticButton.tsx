"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

type Props = {
  label: string;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  variant?: "solid" | "ghost";
  cursor?: string;
  external?: boolean;
  download?: boolean;
  icon?: ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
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
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const ixTo = gsap.quickTo(inner.current, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const iyTo = gsap.quickTo(inner.current, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * 0.32);
      yTo(dy * 0.42);
      ixTo(dx * 0.12);
      iyTo(dy * 0.16);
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

  const base =
    "group relative inline-flex h-14 select-none items-center justify-center gap-3 rounded-full px-8 text-[0.95rem] font-medium tracking-[-0.005em] transition-colors duration-500 ease-[var(--ease-silk)] disabled:opacity-60";
  const styles =
    variant === "solid"
      ? "bg-rose text-bg hover:bg-ivory"
      : "border border-ivory/25 text-ivory hover:border-rose hover:text-rose";

  const content = (
    <span ref={inner} className="relative inline-flex items-center gap-3">
      <span className="roll">
        <span className="roll__inner">
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </span>
      {icon}
    </span>
  );

  if (href) {
    const isHash = href.startsWith("#") && href.length > 1;
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        className={`${base} ${styles} ${className}`}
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
      className={`${base} ${styles} ${className}`}
      data-cursor={cursor}
    >
      {content}
    </button>
  );
}
