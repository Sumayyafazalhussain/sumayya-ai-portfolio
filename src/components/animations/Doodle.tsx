import type { CSSProperties } from "react";

export type DoodleKind = "underline" | "circle" | "sparkle" | "arrow" | "squiggle";

const PATHS: Record<DoodleKind, { viewBox: string; d: string[] }> = {
  underline: { viewBox: "0 0 200 20", d: ["M3 13 C 40 6, 80 6, 118 10 S 178 15, 197 7"] },
  squiggle: { viewBox: "0 0 200 24", d: ["M3 14 q 12 -12 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0"] },
  circle: { viewBox: "0 0 220 90", d: ["M120 8 C 52 4, 6 22, 8 48 C 10 76, 76 86, 136 80 C 192 74, 216 56, 210 34 C 204 14, 160 4, 96 10"] },
  sparkle: { viewBox: "0 0 40 40", d: ["M20 3 C 21 14, 26 19, 37 20 C 26 21, 21 26, 20 37 C 19 26, 14 21, 3 20 C 14 19, 19 14, 20 3 Z"] },
  arrow: { viewBox: "0 0 120 70", d: ["M6 10 C 30 60, 76 66, 108 40", "M92 36 L 109 39 L 103 55"] },
};

/**
 * Fine hand-drawn dusty-pink line that draws itself when it scrolls into view (CSS stroke-dashoffset,
 * toggled by the shared RevealObserver). Decorative only (aria-hidden). Position it with className.
 */
export default function Doodle({
  kind,
  className = "",
  delay = 0.2,
  strokeWidth = 2,
  color = "var(--color-pink)",
}: {
  kind: DoodleKind;
  className?: string;
  delay?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const p = PATHS[kind];
  return (
    <svg aria-hidden viewBox={p.viewBox} fill="none" preserveAspectRatio="none" data-reveal="draw" className={`pointer-events-none overflow-visible ${className}`}>
      {p.d.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="doodle-path"
          style={{ "--d": `${delay + i * 0.5}s` } as CSSProperties}
        />
      ))}
    </svg>
  );
}
