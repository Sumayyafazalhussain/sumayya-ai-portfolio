import type { CSSProperties } from "react";
import type { ProjectPreview as Kind } from "@/data/projects";

/**
 * Live, looping app previews for the project windows (pure CSS/SVG, decorative).
 * Content is illustrative UI, not claims about a specific project.
 */

const rise = (i: number, cycle = 7): CSSProperties => ({
  animation: `rise-in ${cycle}s var(--ease-silk) ${i * 0.55}s infinite both`,
});

function Terminal() {
  const lines = [
    { t: "$ uv run main.py --env prod", c: "text-fg" },
    { t: "→ loading config", c: "text-muted" },
    { t: "→ connecting to vector store", c: "text-muted" },
    { t: "✓ agents online (3)", c: "text-orchid" },
    { t: "✓ api listening on :8000", c: "text-orchid" },
    { t: "→ processing queue · 128 jobs", c: "text-muted" },
  ];
  return (
    <div className="mono flex h-full flex-col gap-1.5 p-5 text-[0.72rem] md:text-[0.76rem]">
      {lines.map((l, i) => (
        <p key={i} className={l.c} style={rise(i, 8)}>
          {l.t}
        </p>
      ))}
      <p className="text-fg" style={rise(lines.length, 8)}>
        $ <span className="caret inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-fg/80" />
      </p>
    </div>
  );
}

function Agents() {
  const nodes = [
    { x: 60, y: 50 },
    { x: 200, y: 30 },
    { x: 340, y: 60 },
    { x: 120, y: 160 },
    { x: 290, y: 170 },
  ];
  const edges: [number, number][] = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [1, 3]];
  return (
    <svg viewBox="0 0 400 210" className="h-full w-full p-4" aria-hidden>
      <defs>
        <linearGradient id="pp-a" x1="0" x2="1">
          <stop offset="0" stopColor="#F59AC2" />
          <stop offset="1" stopColor="#B794F6" />
        </linearGradient>
      </defs>
      {edges.map(([a, b], i) => {
        const d = `M${nodes[a].x} ${nodes[a].y} L${nodes[b].x} ${nodes[b].y}`;
        return (
          <g key={i}>
            <path d={d} stroke="#2E2E35" fill="none" />
            <circle
              r={2.6}
              fill="url(#pp-a)"
              className="packet"
              style={{ offsetPath: `path("${d}")`, "--dur": `${1.6 + (i % 3) * 0.5}s`, "--delay": `${i * 0.35}s` } as CSSProperties}
            />
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={13} fill="#16161A" stroke={i === 1 ? "url(#pp-a)" : "#34343C"} />
          <circle cx={n.x} cy={n.y} r={3.5} fill={i === 1 ? "#B794F6" : "#5C5C66"} className="node-pulse" style={{ animationDelay: `${i * 0.4}s` }} />
        </g>
      ))}
    </svg>
  );
}

function Dashboard() {
  const bars = [0.45, 0.7, 0.55, 0.9, 0.62, 0.8, 0.5, 0.95, 0.72];
  return (
    <div className="grid h-full grid-cols-3 grid-rows-[auto_1fr] gap-2.5 p-4">
      {["Revenue", "Users", "Latency"].map((k, i) => (
        <div key={k} className="rounded-lg border border-line bg-bg/60 p-2.5">
          <p className="mono text-[0.58rem] text-muted">{k}</p>
          <div className="mt-2 h-1.5 rounded-full bg-line">
            <div className={`h-full rounded-full ${i === 0 ? "bg-accent" : "bg-fg/40"}`} style={{ width: `${[72, 58, 34][i]}%` }} />
          </div>
        </div>
      ))}
      <div className="col-span-3 flex items-end gap-2 rounded-lg border border-line bg-bg/60 p-3">
        {bars.map((h, i) => (
          <span
            key={i}
            className={`flex-1 origin-bottom rounded-t-[3px] ${i === 7 ? "bg-accent" : "bg-fg/15"}`}
            style={{ height: `${h * 100}%`, animation: `bar-grow ${3 + (i % 3) * 0.6}s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

function Chat() {
  const msgs = [
    { me: true, w: "62%" },
    { me: false, w: "78%" },
    { me: true, w: "44%" },
    { me: false, w: "70%" },
  ];
  return (
    <div className="flex h-full flex-col justify-end gap-2.5 p-5">
      {msgs.map((m, i) => (
        <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`} style={rise(i, 7)}>
          <div
            className={`rounded-2xl px-3.5 py-2.5 ${m.me ? "rounded-br-md bg-fg/90" : "rounded-bl-md border border-line bg-surface-2"}`}
            style={{ width: m.w }}
          >
            <div className={`h-1.5 rounded-full ${m.me ? "bg-bg/40" : "bg-fg/25"}`} />
            <div className={`mt-1.5 h-1.5 w-2/3 rounded-full ${m.me ? "bg-bg/25" : "bg-fg/15"}`} />
            {!m.me && (
              <span className="mono mt-2 inline-flex rounded border border-orchid/40 px-1 text-[0.55rem] text-orchid">source</span>
            )}
          </div>
        </div>
      ))}
      <div className="flex gap-1 pl-1" style={rise(msgs.length, 7)}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="node-pulse h-1.5 w-1.5 rounded-full bg-muted" style={{ animationDelay: `${i * 0.2}s`, animationDuration: "1s" }} />
        ))}
      </div>
    </div>
  );
}

function Pipeline() {
  const steps = ["ingest", "clean", "enrich", "LLM", "export"];
  return (
    <div className="flex h-full flex-col justify-center gap-5 p-5">
      <div className="flex items-center gap-1.5">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-1.5">
            <div
              className={`mono flex-1 rounded-md border px-1 py-2 text-center text-[0.6rem] md:text-[0.64rem] ${
                s === "LLM" ? "border-orchid/50 text-fg" : "border-line text-muted"
              } node-pulse`}
              style={{ animationDelay: `${i * 0.5}s` }}
            >
              {s}
            </div>
            {i < steps.length - 1 && <span className="h-px w-2 shrink-0 bg-line-strong" />}
          </div>
        ))}
      </div>
      <div className="relative h-1 overflow-hidden rounded-full bg-line">
        <div className="bg-accent beam-x absolute inset-y-0 w-1/4 rounded-full" style={{ animationDuration: "2.6s" }} />
      </div>
      <div className="mono grid grid-cols-3 gap-2 text-[0.6rem] text-muted">
        {["rows 12,480", "errors 0", "eta 00:42"].map((t) => (
          <span key={t} className="rounded border border-line px-2 py-1.5">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectPreview({ kind }: { kind: Kind }) {
  switch (kind) {
    case "terminal":
      return <Terminal />;
    case "agents":
      return <Agents />;
    case "dashboard":
      return <Dashboard />;
    case "chat":
      return <Chat />;
    case "pipeline":
      return <Pipeline />;
  }
}
