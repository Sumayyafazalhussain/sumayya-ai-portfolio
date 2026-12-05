import type { CSSProperties, ReactNode } from "react";
import type { ServiceArtName } from "@/data/services";

/*
 * Custom line illustrations, one per service (200 × 250 grid). Lines draw themselves (.art-draw, staggered by
 * --k) and accents pop in (.art-pop) when the illustration's `on` flag turns true; a dotted orbit turns slowly
 * behind every piece so the set reads as one family. Strokes use currentColor; accents are tangerine.
 */

const TANGERINE = "#F18A45";
const k = (n: number) => ({ "--k": n }) as CSSProperties;

function D({ d, n = 0, tangerine, w = 1.4 }: { d: string; n?: number; tangerine?: boolean; w?: number }) {
  return <path d={d} pathLength={1} className="art-draw" style={k(n)} stroke={tangerine ? TANGERINE : "currentColor"} strokeWidth={w} />;
}
function Dot({ x, y, r = 3, n = 0, tangerine = true, blink }: { x: number; y: number; r?: number; n?: number; tangerine?: boolean; blink?: boolean }) {
  return <circle cx={x} cy={y} r={r} className={`art-pop ${blink ? "art-blink" : ""}`} style={k(n)} fill={tangerine ? TANGERINE : "currentColor"} />;
}
function Ring({ x, y, r, n = 0, tangerine }: { x: number; y: number; r: number; n?: number; tangerine?: boolean }) {
  return <circle cx={x} cy={y} r={r} pathLength={1} className="art-draw" style={k(n)} stroke={tangerine ? TANGERINE : "currentColor"} strokeWidth={1.4} />;
}
const Spark = ({ x, y, s = 1, n = 0 }: { x: number; y: number; s?: number; n?: number }) => (
  <path
    className="art-pop"
    style={k(n)}
    fill={TANGERINE}
    d={`M${x} ${y - 10 * s}c${1 * s} ${7 * s} ${3 * s} ${9 * s} ${10 * s} ${10 * s}c${-7 * s} ${1 * s} ${-9 * s} ${3 * s} ${-10 * s} ${10 * s}c${-1 * s} ${-7 * s} ${-3 * s} ${-9 * s} ${-10 * s} ${-10 * s}c${7 * s} ${-1 * s} ${9 * s} ${-3 * s} ${10 * s} ${-10 * s}z`}
  />
);

const ART: Record<ServiceArtName, ReactNode> = {
  webapp: (
    <>
      <D n={0} d="M40 58h120a10 10 0 0 1 10 10v96a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10V68a10 10 0 0 1 10-10z" />
      <D n={1} d="M30 80h140" />
      <Dot x={42} y={69} r={2.2} n={1} tangerine={false} />
      <Dot x={50} y={69} r={2.2} n={2} tangerine={false} />
      <Dot x={58} y={69} r={2.2} n={3} />
      <D n={2} d="M44 98h46M44 110h34M44 122h40" />
      <D n={3} d="M106 96h50v46h-50z" tangerine />
      <Spark x={131} y={119} s={0.9} n={4} />
      <D n={4} d="M44 156h112" />
      <D n={5} d="M100 174v24M70 206h60" />
    </>
  ),
  chat: (
    <>
      <D n={0} d="M42 64h86a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H76l-18 15v-15H42a12 12 0 0 1-12-12V76a12 12 0 0 1 12-12z" />
      <Dot x={62} y={92} n={1} tangerine={false} blink />
      <Dot x={76} y={92} n={2} tangerine={false} blink />
      <Dot x={90} y={92} n={3} tangerine={false} blink />
      <D n={2} tangerine d="M82 142h76a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12h-6v14l-16-14H82a12 12 0 0 1-12-12v-26a12 12 0 0 1 12-12z" />
      <D n={4} d="M84 167h8l5-12 7 24 7-19 7 14 6-9 6 5h12" />
      <Spark x={150} y={62} s={0.8} n={5} />
    </>
  ),
  agent: (
    <>
      <D n={1} d="M100 66L54 122M100 66l46 56M54 122h92M54 122l18 66M146 122l-18 66M72 188h56" />
      <Ring x={100} y={62} r={13} n={0} tangerine />
      <Dot x={100} y={62} r={4} n={2} />
      {[
        [54, 122],
        [146, 122],
        [72, 188],
        [128, 188],
      ].map(([x, y], i) => (
        <g key={i}>
          <Ring x={x} y={y} r={9} n={2 + i} />
          <Dot x={x} y={y} r={2.6} n={3 + i} tangerine={false} blink />
        </g>
      ))}
      <Dot x={100} y={122} r={3} n={6} blink />
    </>
  ),
  code: (
    <>
      <D n={0} d="M50 48h100M58 40h84" />
      <D n={1} d="M72 82l-36 43 36 43" w={1.8} />
      <D n={1} d="M128 82l36 43-36 43" w={1.8} />
      <D n={2} d="M113 72l-26 106" tangerine w={1.8} />
      <D n={3} d="M58 202h84M66 210h68" />
      <Dot x={36} y={125} n={4} />
      <Dot x={164} y={125} n={5} />
    </>
  ),
  mobile: (
    <>
      <D n={0} d="M74 34h52a12 12 0 0 1 12 12v158a12 12 0 0 1-12 12H74a12 12 0 0 1-12-12V46a12 12 0 0 1 12-12z" />
      <D n={1} d="M90 46h20" />
      <D n={2} d="M74 66h52v38H74z" tangerine />
      <D n={3} d="M74 114h52M74 126h36M74 138h44" />
      <D n={4} d="M74 156h24v24H74zM102 156h24v24h-24z" />
      <D n={5} d="M92 200h16" />
      <Dot x={126} y={66} r={5} n={6} />
      <Spark x={156} y={92} s={0.7} n={6} />
    </>
  ),
  business: (
    <>
      <D n={0} d="M40 84l12-26h96l12 26" />
      <D n={1} d="M40 84a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0" tangerine />
      <D n={2} d="M48 96v62h104V96M88 158v-30h24v30" />
      <D n={3} d="M100 158v20M56 196v-18h88v18M100 178v18" />
      {[56, 100, 144].map((x, i) => (
        <rect key={x} x={x - 9} y={198} width={18} height={18} rx={4} className="art-pop" style={k(4 + i)} fill={i === 1 ? TANGERINE : "currentColor"} />
      ))}
    </>
  ),
  cloud: (
    <>
      <D n={0} d="M62 112a26 26 0 0 1 3-52a34 34 0 0 1 64-7a25 25 0 0 1 11 59z" />
      <D n={1} d="M100 180v-56M86 138l14-14 14 14" tangerine w={1.8} />
      <D n={2} d="M44 188h34v26H44zM83 188h34v26H83zM122 188h34v26h-34z" />
      <D n={3} d="M52 197h18M91 197h18M130 197h18" />
      <Dot x={61} y={206} r={2.4} n={4} blink />
      <Dot x={100} y={206} r={2.4} n={5} blink />
      <Dot x={139} y={206} r={2.4} n={6} blink />
    </>
  ),
  consult: (
    <>
      <Ring x={100} y={125} r={62} n={0} />
      <Ring x={100} y={125} r={42} n={1} tangerine />
      <D n={2} d="M100 55v12M100 183v12M30 125h12M158 125h12" />
      <D n={3} d="M100 89l12 36-12 36-12-36z" tangerine w={1.6} />
      <Dot x={100} y={125} r={4} n={4} />
      <Spark x={152} y={70} s={0.8} n={5} />
    </>
  ),
};

export default function ServiceArt({ name, on, className = "" }: { name: ServiceArtName; on: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 250" fill="none" strokeLinecap="round" strokeLinejoin="round" className={`art ${className}`} data-on={on}>
      <g className="art-orbit" opacity="0.5">
        <circle cx="100" cy="125" r="94" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="1 6" />
        <circle cx="100" cy="31" r="2.5" fill={TANGERINE} />
      </g>
      {ART[name]}
    </svg>
  );
}
