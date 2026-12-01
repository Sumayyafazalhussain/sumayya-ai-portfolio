import type { ServiceIconName } from "@/data/services";

/**
 * Hand-drawn line icons. Strokes carry `data-draw` + pathLength=1 so they can draw themselves;
 * `.svc-idle-*` classes add a slow idle loop (disabled under reduced motion).
 */
export default function ServiceIcon({ name, className = "" }: { name: ServiceIconName; className?: string }) {
  const common = {
    fill: "none",
    stroke: "var(--color-gold)",
    strokeWidth: 1.1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
    pathLength: 1,
    "data-draw": true,
  };

  return (
    <svg viewBox="0 0 160 160" className={`svc-icon overflow-visible ${className}`} aria-hidden>
      {name === "agents" && (
        <>
          <circle cx="80" cy="80" r="54" {...common} strokeOpacity={0.35} strokeDasharray="0.012 0.02" />
          <g className="svc-idle-spin" style={{ transformOrigin: "80px 80px" }}>
            <path d="M80 26 L126.8 107 L33.2 107 Z" {...common} strokeOpacity={0.55} />
            <circle cx="80" cy="26" r="7" {...common} />
            <circle cx="126.8" cy="107" r="7" {...common} />
            <circle cx="33.2" cy="107" r="7" {...common} />
            <circle cx="80" cy="26" r="2.2" fill="var(--color-rose)" />
            <circle cx="126.8" cy="107" r="2.2" fill="var(--color-rose)" />
            <circle cx="33.2" cy="107" r="2.2" fill="var(--color-rose)" />
          </g>
          <path d="M80 26 L80 80 M126.8 107 L80 80 M33.2 107 L80 80" {...common} strokeOpacity={0.4} className="svc-idle-spin" style={{ transformOrigin: "80px 80px" }} />
          <circle cx="80" cy="80" r="13" {...common} />
          <circle cx="80" cy="80" r="4" fill="var(--color-rose)" className="svc-idle-pulse" style={{ transformOrigin: "80px 80px" }} />
        </>
      )}

      {name === "rag" && (
        <>
          <rect x="44" y="22" width="62" height="80" rx="6" {...common} strokeOpacity={0.35} />
          <rect x="36" y="32" width="62" height="80" rx="6" {...common} strokeOpacity={0.6} />
          <rect x="28" y="42" width="62" height="80" rx="6" {...common} />
          <path d="M40 60 H76 M40 72 H70 M40 84 H78 M40 96 H62" {...common} strokeOpacity={0.5} />
          <g className="svc-idle-scan">
            <path d="M24 60 H94" stroke="var(--color-rose)" strokeWidth="1.1" vectorEffect="non-scaling-stroke" opacity="0.9" />
          </g>
          <path d="M90 82 C110 82 112 70 126 70" {...common} />
          <path d="M112 104 h26 a8 8 0 0 0 8 -8 v-22 a8 8 0 0 0 -8 -8 h-14 l-8 -8 v8 h-4 a8 8 0 0 0 -8 8 v22 a8 8 0 0 0 8 8 z" {...common} />
          <circle cx="124" cy="85" r="2" fill="var(--color-rose)" className="svc-idle-pulse" style={{ transformOrigin: "124px 85px" }} />
          <circle cx="132" cy="85" r="2" fill="var(--color-rose)" className="svc-idle-pulse" style={{ transformOrigin: "132px 85px", animationDelay: "0.2s" }} />
        </>
      )}

      {name === "deploy" && (
        <>
          <circle cx="104" cy="104" r="40" {...common} strokeOpacity={0.3} />
          <circle cx="104" cy="104" r="26" {...common} strokeOpacity={0.55} />
          <circle cx="104" cy="104" r="12" {...common} />
          <circle cx="104" cy="104" r="3.5" fill="var(--color-rose)" className="svc-idle-pulse" style={{ transformOrigin: "104px 104px" }} />
          <path d="M22 30 C40 92 66 104 98 104" {...common} />
          <path d="M22 30 C40 92 66 104 98 104" fill="none" stroke="var(--color-rose)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" pathLength={1} className="svc-idle-flow" strokeDasharray="0.08 0.92" />
          <path d="M88 96 L99 104 L88 112" {...common} />
          <path d="M18 22 h10 v10 h-10 z" {...common} />
        </>
      )}

      {name === "fullstack" && (
        <>
          <g className="svc-idle-float" style={{ animationDelay: "0s" }}>
            <path d="M80 98 L134 118 L80 138 L26 118 Z" {...common} strokeOpacity={0.45} />
          </g>
          <g className="svc-idle-float" style={{ animationDelay: "0.25s" }}>
            <path d="M80 70 L134 90 L80 110 L26 90 Z" {...common} strokeOpacity={0.7} />
          </g>
          <g className="svc-idle-float" style={{ animationDelay: "0.5s" }}>
            <path d="M80 42 L134 62 L80 82 L26 62 Z" {...common} />
            <path d="M58 62 L80 54 L102 62" {...common} strokeOpacity={0.5} />
          </g>
          <path
            d="M80 8 C81.5 18 84 20.5 94 22 C84 23.5 81.5 26 80 36 C78.5 26 76 23.5 66 22 C76 20.5 78.5 18 80 8 Z"
            fill="var(--color-rose)"
            className="svc-idle-pulse"
            style={{ transformOrigin: "80px 22px" }}
          />
        </>
      )}
    </svg>
  );
}
