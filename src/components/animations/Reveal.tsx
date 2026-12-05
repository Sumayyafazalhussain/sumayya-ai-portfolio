import { Children, isValidElement, cloneElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

/*
 * Scroll reveals are CSS transitions toggled by ONE shared IntersectionObserver (RevealObserver),
 * so they cost nothing to hydrate. Hidden start states only apply under html.js-anim
 * (never with reduced motion or without JavaScript). See [data-reveal] in globals.css.
 *
 * Each section picks its own vocabulary, so the page never repeats one fade-up everywhere:
 *   up · fade · left · right · scale · blur · tilt   (element moves/fades in)
 *   mask (rises out of a clip)
 */

type Tag = "div" | "li" | "section" | "article" | "p" | "ul" | "ol" | "span" | "figure";
export type RevealVariant = "up" | "fade" | "left" | "right" | "scale" | "blur" | "tilt" | "mask";

type Props = {
  children: ReactNode;
  className?: string;
  /** seconds */
  delay?: number;
  variant?: RevealVariant;
  as?: Tag;
  /** class for the inner clip element of mask */
  innerClassName?: string;
};

export const delayStyle = (s: number) => (s ? ({ "--d": `${s}s` } as CSSProperties) : undefined);

export default function Reveal({ children, className, delay = 0, variant = "up", as: T = "div", innerClassName = "" }: Props) {
  if (variant === "mask") {
    // the clip lives on an inner element: IntersectionObserver treats a fully clipped target as invisible
    return (
      <T className={className} data-reveal={variant}>
        <div className={`reveal-mask ${innerClassName}`} style={delayStyle(delay)}>
          {children}
        </div>
      </T>
    );
  }
  return (
    <T className={className} data-reveal={variant} style={delayStyle(delay)}>
      {children}
    </T>
  );
}

/** Staggers its direct children (each gets --i). One observer target, so long lists stay cheap. */
export function Stagger({
  children,
  className,
  as: T = "div",
  delay = 0,
  label,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
  delay?: number;
  label?: string;
}) {
  let i = 0;
  const kids = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const el = child as ReactElement<{ style?: CSSProperties }>;
    return cloneElement(el, { style: { ...(el.props.style ?? {}), "--i": i++ } as CSSProperties });
  });
  return (
    <T className={className} data-reveal="stagger" style={delayStyle(delay)} aria-label={label}>
      {kids}
    </T>
  );
}

/** A hairline that draws itself left → right (or top → bottom with `vertical`). */
export function Line({ className = "", delay = 0, vertical = false }: { className?: string; delay?: number; vertical?: boolean }) {
  return <span aria-hidden data-reveal={vertical ? "vline" : "line"} className={`block ${className}`} style={delayStyle(delay)} />;
}
