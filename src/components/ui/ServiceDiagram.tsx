"use client";

import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";

/** Unique gradient-id prefix per rendered diagram (the same diagram can exist twice: mobile + desktop). */
const Uid = createContext("");
const useUid = (id: string) => `${useContext(Uid)}${id}`;
import type { ServiceDiagramName } from "@/data/services";

/**
 * Live system diagrams for the Services section (SVG + CSS motion paths).
 * Decorative: aria-hidden. Loops pause when the parent sets [data-paused].
 */

const LINE = "#34343C";
const NODE = "#16161A";

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F59AC2" />
        <stop offset="1" stopColor="#B794F6" />
      </linearGradient>
      <radialGradient id={`${id}-g`}>
        <stop offset="0" stopColor="#B794F6" stopOpacity="0.35" />
        <stop offset="1" stopColor="#B794F6" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** A glowing dot that travels along `d`. */
function Packet({ d, dur = 2.4, delay = 0, r = 3, id }: { d: string; dur?: number; delay?: number; r?: number; id: string }) {
  return (
    <circle
      r={r}
      fill={`url(#${id}-a)`}
      className="packet"
      style={{ offsetPath: `path("${d}")`, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}
    />
  );
}

function Node({
  x,
  y,
  w = 84,
  h = 30,
  label,
  accent,
  id,
  pulse,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  accent?: boolean;
  id: string;
  pulse?: number;
}) {
  return (
    <g>
      {accent && <rect x={x - w / 2 - 14} y={y - h / 2 - 14} width={w + 28} height={h + 28} rx={20} fill={`url(#${id}-g)`} />}
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={8}
        fill={NODE}
        stroke={accent ? `url(#${id}-a)` : LINE}
        strokeWidth={accent ? 1.25 : 1}
        className={pulse !== undefined ? "node-pulse" : undefined}
        style={pulse !== undefined ? { animationDelay: `${pulse}s` } : undefined}
      />
      <text x={x} y={y + 3.5} textAnchor="middle" className="fill-fg font-mono text-[10px]">
        {label}
      </text>
    </g>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 280" className="h-full w-full" aria-hidden focusable="false">
      {children}
    </svg>
  );
}

function Agents() {
  const id = useUid("dg-agents");
  const hub = { x: 200, y: 140 };
  const agents = [
    { x: 80, y: 56, label: "planner" },
    { x: 320, y: 56, label: "researcher" },
    { x: 80, y: 224, label: "tool-caller" },
    { x: 320, y: 224, label: "reviewer" },
  ];
  return (
    <Frame>
      <Defs id={id} />
      {agents.map((a, i) => {
        const d = `M${hub.x} ${hub.y} L${a.x} ${a.y}`;
        const back = `M${a.x} ${a.y} L${hub.x} ${hub.y}`;
        return (
          <g key={a.label}>
            <path d={d} stroke={LINE} strokeWidth={1} className="dash-flow" fill="none" />
            <Packet id={id} d={d} dur={2.2} delay={i * 0.55} />
            <Packet id={id} d={back} dur={2.2} delay={1.1 + i * 0.55} r={2.2} />
          </g>
        );
      })}
      <path d="M80 56 L320 56" stroke={LINE} strokeDasharray="2 6" fill="none" />
      <path d="M80 224 L320 224" stroke={LINE} strokeDasharray="2 6" fill="none" />
      {agents.map((a, i) => (
        <Node key={a.label} id={id} x={a.x} y={a.y} w={96} label={a.label} pulse={i * 0.6} />
      ))}
      <Node id={id} x={hub.x} y={hub.y} w={112} h={36} label="orchestrator" accent />
      <text x={200} y={176} textAnchor="middle" className="fill-muted font-mono text-[8.5px]">
        LangGraph · shared state
      </text>
    </Frame>
  );
}

function Rag() {
  const id = useUid("dg-rag");
  const top = "M40 70 L360 70";
  const down = "M360 70 L360 210";
  const bottom = "M360 210 L40 210";
  return (
    <Frame>
      <Defs id={id} />
      <path d={top} stroke={LINE} fill="none" />
      <path d={down} stroke={LINE} fill="none" />
      <path d={bottom} stroke={LINE} fill="none" />
      <Packet id={id} d={`${top} L360 210 L40 210`} dur={5} />
      <Packet id={id} d={`${top} L360 210 L40 210`} dur={5} delay={1.66} />
      <Packet id={id} d={`${top} L360 210 L40 210`} dur={5} delay={3.33} />
      <Node id={id} x={58} y={70} w={70} label="docs" />
      <Node id={id} x={158} y={70} w={70} label="chunk" />
      <Node id={id} x={258} y={70} w={70} label="embed" />
      {/* vector store */}
      <g>
        <ellipse cx={342} cy={128} rx={34} ry={9} fill={NODE} stroke={`url(#${id}-a)`} />
        <path d="M308 128 V160 A34 9 0 0 0 376 160 V128" fill={NODE} stroke={`url(#${id}-a)`} />
        <text x={342} y={150} textAnchor="middle" className="fill-fg font-mono text-[9px]">
          vectors
        </text>
      </g>
      <Node id={id} x={268} y={210} w={76} label="retrieve" pulse={0} />
      <Node id={id} x={160} y={210} w={70} label="LLM" accent />
      <Node id={id} x={58} y={210} w={70} label="answer" />
      <text x={160} y={246} textAnchor="middle" className="fill-muted font-mono text-[8.5px]">
        grounded · cited · text, voice, image
      </text>
    </Frame>
  );
}

function Deploy() {
  const id = useUid("dg-deploy");
  const stages = ["discover", "build", "test", "deploy", "monitor"];
  return (
    <Frame>
      <Defs id={id} />
      <rect x={30} y={28} width={340} height={224} rx={12} fill="#0C0C0F" stroke={LINE} />
      <path d="M30 52 H370" stroke={LINE} />
      <circle cx={46} cy={40} r={3.5} fill={LINE} />
      <circle cx={58} cy={40} r={3.5} fill={LINE} />
      <circle cx={70} cy={40} r={3.5} fill={LINE} />
      <text x={200} y={43} textAnchor="middle" className="fill-muted font-mono text-[9px]">
        client-infra / ai-rollout
      </text>
      {stages.map((s, i) => (
        <g key={s} className="deploy-step" style={{ animationDelay: `${i * 0.7}s` }}>
          <circle cx={60} cy={82 + i * 30} r={7} fill="none" stroke={`url(#${id}-a)`} />
          <path d={`M56.5 ${82 + i * 30} l2.5 2.5 l4.5 -5`} stroke="#EDEDEF" strokeWidth={1.4} fill="none" />
          <text x={78} y={85 + i * 30} className="fill-fg font-mono text-[10px]">
            {s}
          </text>
          <text x={350} y={85 + i * 30} textAnchor="end" className="fill-muted font-mono text-[9px]">
            {["mapped workflows", "agent + API", "evals passed", "prod · zero downtime", "99% uptime"][i]}
          </text>
        </g>
      ))}
      <rect x={60} y={234} width={280} height={2} rx={1} fill={LINE} />
      <rect x={60} y={234} width={280} height={2} rx={1} fill={`url(#${id}-a)`} className="deploy-bar" />
    </Frame>
  );
}

function FullStack() {
  const id = useUid("dg-fs");
  const l = "M128 92 C170 92 160 140 200 140";
  const m = "M128 200 C170 200 160 140 200 140";
  const r = "M200 140 C240 140 240 140 282 140";
  return (
    <Frame>
      <Defs id={id} />
      {/* web */}
      <rect x={28} y={50} width={100} height={78} rx={8} fill={NODE} stroke={LINE} />
      <path d="M28 64 H128" stroke={LINE} />
      <rect x={38} y={74} width={50} height={6} rx={3} fill={LINE} />
      <rect x={38} y={86} width={80} height={4} rx={2} fill="#24242A" />
      <rect x={38} y={95} width={64} height={4} rx={2} fill="#24242A" />
      <rect x={38} y={108} width={34} height={10} rx={5} fill={`url(#${id}-a)`} opacity={0.85} />
      <text x={78} y={146} textAnchor="middle" className="fill-muted font-mono text-[9px]">
        Next.js
      </text>
      {/* mobile */}
      <rect x={62} y={164} width={44} height={78} rx={9} fill={NODE} stroke={LINE} />
      <rect x={70} y={178} width={28} height={4} rx={2} fill={LINE} />
      <rect x={70} y={188} width={22} height={4} rx={2} fill="#24242A" />
      <rect x={70} y={222} width={28} height={8} rx={4} fill={`url(#${id}-a)`} opacity={0.85} />
      <text x={84} y={258} textAnchor="middle" className="fill-muted font-mono text-[9px]">
        React Native
      </text>
      <path d={l} stroke={LINE} fill="none" />
      <path d={m} stroke={LINE} fill="none" />
      <path d={r} stroke={LINE} fill="none" />
      <Packet id={id} d={l} dur={1.8} />
      <Packet id={id} d={m} dur={1.8} delay={0.9} />
      <Packet id={id} d={r} dur={1.6} delay={0.4} />
      {/* AI core */}
      <g>
        <circle cx={200} cy={140} r={34} fill={`url(#${id}-g)`} />
        <rect x={180} y={120} width={40} height={40} rx={9} fill={NODE} stroke={`url(#${id}-a)`} strokeWidth={1.25} />
        <text x={200} y={144} textAnchor="middle" className="fill-fg font-mono text-[10px]">
          AI
        </text>
      </g>
      {/* api */}
      <rect x={282} y={104} width={92} height={72} rx={8} fill={NODE} stroke={LINE} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={296} cy={122 + i * 18} r={2.5} fill={i === 0 ? "#B794F6" : LINE} className="node-pulse" style={{ animationDelay: `${i * 0.5}s` }} />
          <rect x={304} y={120 + i * 18} width={56 - i * 10} height={4} rx={2} fill="#24242A" />
        </g>
      ))}
      <text x={328} y={194} textAnchor="middle" className="fill-muted font-mono text-[9px]">
        FastAPI
      </text>
    </Frame>
  );
}

function Business() {
  const id = useUid("dg-biz");
  const layers = ["brand website", "backend", "AI automation", "payments", "dashboards", "deployment"];
  return (
    <Frame>
      <Defs id={id} />
      {layers.map((l, i) => {
        const y = 222 - i * 34;
        return (
          <g key={l} className="biz-layer" style={{ animationDelay: `${i * 0.45}s` }}>
            <path
              d={`M110 ${y} L200 ${y - 16} L290 ${y} L200 ${y + 16} Z`}
              fill={NODE}
              stroke={i === 2 ? `url(#${id}-a)` : LINE}
              strokeWidth={i === 2 ? 1.3 : 1}
            />
            <path d={`M290 ${y} H318`} stroke={LINE} />
            <text x={324} y={y + 3} className="fill-fg font-mono text-[9.5px]">
              {l}
            </text>
          </g>
        );
      })}
      <text x={24} y={26} className="fill-muted font-mono text-[9px]">
        idea → live business
      </text>
      <path d="M200 252 V30" stroke={`url(#${id}-a)`} strokeWidth={1} className="dash-flow" opacity={0.6} />
    </Frame>
  );
}

export default function ServiceDiagram({ name }: { name: ServiceDiagramName }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <Uid.Provider value={uid}>{pick(name)}</Uid.Provider>;
}

function pick(name: ServiceDiagramName) {
  switch (name) {
    case "agents":
      return <Agents />;
    case "rag":
      return <Rag />;
    case "deploy":
      return <Deploy />;
    case "fullstack":
      return <FullStack />;
    case "business":
      return <Business />;
  }
}
