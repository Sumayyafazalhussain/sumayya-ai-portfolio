/**
 * Static SVG version of the hero desk (same scene as the live R3F one): a graphite laptop with Flame/Tangerine rim
 * light, its screen showing the code editor and AI dashboard, and a closed notebook with a Flame band beside it.
 * Shown on phones, tablets, reduced motion and until the live scene has rendered, so the hero is composed at
 * first paint and three.js is never needed there. The caret blinks with CSS (.caret), nothing else moves.
 */

const CODE: { n: number; parts: [string, string][] }[] = [
  { n: 1, parts: [["from", "#F18A45"], [" fastapi ", "#F5EDE1"], ["import", "#F18A45"], [" FastAPI", "#F5EDE1"]] },
  { n: 2, parts: [["from", "#F18A45"], [" langchain.agents ", "#F5EDE1"], ["import", "#F18A45"], [" create_agent", "#F5EDE1"]] },
  { n: 4, parts: [["app = FastAPI()", "#F5EDE1"]] },
  { n: 5, parts: [["agent = create_agent(", "#F5EDE1"]] },
  { n: 6, parts: [["    model=", "#F5EDE1"], ['"gpt-4o"', "#F7B183"], [",", "#F5EDE1"]] },
  { n: 7, parts: [["    tools=[search_docs, run_sql],", "#F5EDE1"]] },
  { n: 8, parts: [[")", "#F5EDE1"]] },
  { n: 10, parts: [["@app.post", "#D84D27"], ["(", "#F5EDE1"], ['"/ask"', "#F7B183"], [")", "#F5EDE1"]] },
  { n: 11, parts: [["async def", "#F18A45"], [" ask(q: Query):", "#F5EDE1"]] },
  { n: 12, parts: [["    answer = ", "#F5EDE1"], ["await", "#F18A45"], [" agent.ainvoke(q.text)", "#F5EDE1"]] },
  { n: 13, parts: [["    ", "#F5EDE1"], ["return", "#F18A45"], [" {", "#F5EDE1"], ['"answer"', "#F7B183"], [": answer}", "#F5EDE1"]] },
];

const BARS = [46, 62, 54, 74, 58, 80, 66, 88, 72, 94];

export default function LaptopStatic({ className = "" }: { className?: string }) {
  // screen: x 104..456, y 52..272 (352 × 220)
  return (
    <svg aria-hidden viewBox="0 0 600 500" className={className} preserveAspectRatio="xMidYMid meet" fill="none">
      <defs>
        <linearGradient id="ls-lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4A4B4D" />
          <stop offset="0.5" stopColor="#343536" />
          <stop offset="1" stopColor="#232425" />
        </linearGradient>
        <linearGradient id="ls-deck" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A3B3C" />
          <stop offset="1" stopColor="#2A2B2C" />
        </linearGradient>
        <linearGradient id="ls-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D84D27" />
          <stop offset="0.5" stopColor="#D84D27" stopOpacity="0" />
          <stop offset="1" stopColor="#F18A45" />
        </linearGradient>
        <radialGradient id="ls-shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ls-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F18A45" stopOpacity="0.22" />
          <stop offset="1" stopColor="#F18A45" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ls-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D84D27" />
          <stop offset="1" stopColor="#D84D27" stopOpacity="0.15" />
        </linearGradient>
        <clipPath id="ls-screen">
          <rect x="104" y="52" width="352" height="220" rx="3" />
        </clipPath>
      </defs>

      {/* glow and shadow */}
      <ellipse cx="300" cy="190" rx="260" ry="180" fill="url(#ls-glow)" />
      <ellipse cx="292" cy="424" rx="270" ry="26" fill="url(#ls-shadow)" />

      <g className="float-slow">
        {/* lid */}
        <rect x="88" y="36" width="384" height="252" rx="14" fill="url(#ls-lid)" />
        <rect x="88" y="36" width="384" height="252" rx="14" stroke="url(#ls-rim)" strokeOpacity=".8" />
        <rect x="96" y="44" width="368" height="236" rx="8" fill="#0A0A0B" />

        {/* screen */}
        <g clipPath="url(#ls-screen)" style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>
          <rect x="104" y="52" width="352" height="220" fill="#0F1011" />
          <rect x="104" y="52" width="352" height="15" fill="#171819" />
          <circle cx="113" cy="59.5" r="2.4" fill="#D84D27" />
          <circle cx="121" cy="59.5" r="2.4" fill="#F18A45" />
          <circle cx="129" cy="59.5" r="2.4" fill="#6B6259" />
          <rect x="139" y="54.5" width="44" height="12.5" rx="2.5" fill="#232425" />
          <text x="146" y="63.5" fontSize="6" fill="#F5EDE1">agent.py</text>
          {CODE.map((l, i) => (
            <g key={l.n} fontSize="6.6">
              <text x="110" y={82 + l.n * 10.6} fill="#6B6259">
                {String(l.n).padStart(2, " ")}
              </text>
              <text x="124" y={82 + l.n * 10.6} xmlSpace="preserve">
                {l.parts.map(([t, c], j) => (
                  <tspan key={j} fill={c}>
                    {t}
                  </tspan>
                ))}
              </text>
              {i === CODE.length - 1 && <rect className="caret" x="244" y={82 + l.n * 10.6 - 6} width="3.2" height="7.5" fill="#F18A45" />}
            </g>
          ))}
          {/* terminal */}
          <rect x="104" y="240" width="208" height="32" fill="#171819" />
          <text x="110" y="252" fontSize="5.6" fill="#6B6259">TERMINAL</text>
          <text x="110" y="264" fontSize="6" fill="#F18A45">✓ deployed · api ready on :8000</text>

          {/* dashboard */}
          <rect x="316" y="67" width="140" height="205" fill="#151617" />
          <rect x="322" y="74" width="128" height="80" rx="5" fill="#1D1E1F" />
          <text x="329" y="86" fontSize="5.4" fill="#D4CDC3">Requests / day</text>
          <text x="329" y="101" fontSize="12" fontWeight="700" fill="#F5EDE1" style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}>1,000+</text>
          {BARS.map((h, i) => (
            <rect key={i} x={329 + i * 11.6} y={148 - h * 0.4} width="7" height={h * 0.4} rx="1.6" fill={i === BARS.length - 1 ? "#F18A45" : "url(#ls-bar)"} />
          ))}
          <rect x="322" y="160" width="128" height="62" rx="5" fill="#1D1E1F" />
          <text x="329" y="172" fontSize="5.4" fill="#D4CDC3">Uptime</text>
          <text x="329" y="187" fontSize="12" fontWeight="700" fill="#F5EDE1" style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}>99%</text>
          <path d="M329 210c8-6 12 2 20-3s10-7 18-2 12 4 20-1 12-6 20-2 10 3 22-1" stroke="#F18A45" strokeWidth="1.4" />
          <rect x="322" y="228" width="128" height="38" rx="5" fill="#1D1E1F" />
          <circle cx="333" cy="247" r="5" fill="#F18A45" fillOpacity=".3" />
          <circle cx="333" cy="247" r="2.6" fill="#F18A45" />
          <text x="342" y="249.5" fontSize="6" fill="#F5EDE1">online · 2 tools</text>
        </g>
        <circle cx="280" cy="40" r="1.4" fill="#232425" />

        {/* hinge + deck */}
        <rect x="104" y="288" width="352" height="6" rx="3" fill="#1D1E1F" />
        <path d="M88 294H472L540 380H20Z" fill="url(#ls-deck)" />
        <path d="M118 302H442L470 346H90Z" fill="#1D1E1F" />
        <g stroke="#121314" strokeWidth="5" strokeLinecap="round" opacity=".9">
          <path d="M124 311H436" strokeDasharray="14 6" />
          <path d="M116 322H444" strokeDasharray="15 6" />
          <path d="M108 333H452" strokeDasharray="16 6" />
          <path d="M186 342H374" />
        </g>
        <path d="M236 354H324L330 374H230Z" fill="#2A2B2C" />
        <path d="M20 380H540L536 390H24Z" fill="#202122" />
        <path d="M24 389H536" stroke="url(#ls-rim)" strokeWidth="1.5" />
      </g>

      {/* notebook */}
      <g className="float-slower">
        <path d="M468 392L574 380L596 428L486 442Z" fill="#232425" />
        <path d="M486 442L596 428V436L486 450Z" fill="#E7DFD3" />
        <path d="M486 450L596 436V440L486 454Z" fill="#232425" />
        <path d="M553 383L576 432V440" stroke="#D84D27" strokeWidth="4" />
        <path d="M468 392L574 380" stroke="#F18A45" strokeOpacity=".5" />
      </g>
    </svg>
  );
}
