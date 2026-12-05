/**
 * Static coffee mug (SVG): matte carbon ceramic, a thin Flame rim, a soft shadow and a wisp of steam.
 * Shown in About on phones, tablets, with reduced motion and before the live 3D mug has loaded
 * (it fades out once html.mug3d is set, see MugTraveller).
 */
export default function MugStatic({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden focusable="false" className={className}>
      <defs>
        <linearGradient id="mug-body" x1="0" x2="1">
          <stop offset="0" stopColor="#3b3c3e" />
          <stop offset="0.38" stopColor="#2a2b2d" />
          <stop offset="0.82" stopColor="#1b1c1d" />
          <stop offset="1" stopColor="#2b2422" />
        </linearGradient>
        <linearGradient id="mug-rimlight" x1="0" x2="1">
          <stop offset="0.75" stopColor="#f18a45" stopOpacity="0" />
          <stop offset="1" stopColor="#f18a45" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="mug-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mug-coffee" cx="0.4" cy="0.4">
          <stop offset="0" stopColor="#3a2216" />
          <stop offset="1" stopColor="#170d08" />
        </radialGradient>
      </defs>

      {/* soft shadow */}
      <ellipse cx="96" cy="178" rx="62" ry="9" fill="url(#mug-shadow)" />

      {/* steam */}
      <g fill="none" stroke="#f5ede1" strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <path className="mug-steam" d="M82 74c-8-10 8-16 0-28s6-16 2-24" />
        <path className="mug-steam" style={{ animationDelay: "-1.2s" }} d="M98 70c-7-9 7-15 0-26s5-14 2-22" />
        <path className="mug-steam" style={{ animationDelay: "-2.4s" }} d="M112 74c-7-9 7-15 0-25" />
      </g>

      {/* handle */}
      <path d="M136 108c22-2 30 10 28 24s-14 22-30 20" fill="none" stroke="#252627" strokeWidth="11" strokeLinecap="round" />
      <path d="M137 108c20-1 27 10 25 23" fill="none" stroke="#f18a45" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />

      {/* body */}
      <path d="M52 92v66c0 12 10 20 22 20h40c12 0 22-8 22-20V92z" fill="url(#mug-body)" />
      <path d="M52 92v66c0 12 10 20 22 20h40c12 0 22-8 22-20V92z" fill="url(#mug-rimlight)" />

      {/* mouth, coffee and the Flame rim */}
      <ellipse cx="94" cy="92" rx="42" ry="10" fill="#141516" />
      <ellipse cx="94" cy="94" rx="36" ry="7" fill="url(#mug-coffee)" />
      <ellipse cx="94" cy="92" rx="42" ry="10" fill="none" stroke="#d84d27" strokeWidth="2.4" />
    </svg>
  );
}
