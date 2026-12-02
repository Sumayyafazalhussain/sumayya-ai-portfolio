import type { CSSProperties, ReactNode } from "react";

/*
 * Scroll reveals are CSS transitions toggled by ONE shared IntersectionObserver (RevealObserver),
 * so they cost nothing to hydrate. Hidden start states only apply under html.js-anim
 * (never with reduced motion or without JavaScript). See [data-reveal] in globals.css.
 */

type Tag = "div" | "li" | "section" | "article" | "p" | "ul" | "ol";

type Props = {
  children: ReactNode;
  className?: string;
  /** seconds */
  delay?: number;
  /** "up" slides in, "mask" wipes in from the bottom, "fade" only fades */
  variant?: "up" | "mask" | "fade";
  as?: Tag;
};

const d = (s: number) => (s ? ({ "--d": `${s}s` } as CSSProperties) : undefined);

export default function Reveal({ children, className, delay = 0, variant = "up", as: T = "div" }: Props) {
  if (variant === "mask") {
    // the clip lives on an inner element: IntersectionObserver treats a fully clipped target as invisible
    return (
      <T className={className} data-reveal="mask">
        <div className="reveal-mask" style={d(delay)}>
          {children}
        </div>
      </T>
    );
  }
  return (
    <T className={className} data-reveal={variant} style={d(delay)}>
      {children}
    </T>
  );
}

/** Plain wrapper for a staggered list; give each child <StaggerItem index={i}>. */
export function Stagger({ children, className, as: T = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol"; gap?: number }) {
  return <T className={className}>{children}</T>;
}

export function StaggerItem({
  children,
  className,
  as: T = "div",
  index = 0,
  gap = 0.07,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
  index?: number;
  gap?: number;
}) {
  return (
    <T className={className} data-reveal="up" style={d(index * gap)}>
      {children}
    </T>
  );
}
