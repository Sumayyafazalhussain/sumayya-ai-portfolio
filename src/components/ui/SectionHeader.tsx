import type { ReactNode } from "react";
import KineticTitle from "@/components/animations/KineticTitle";
import Doodle, { type DoodleKind } from "@/components/animations/Doodle";
import Reveal from "@/components/animations/Reveal";

type Props = {
  index: number;
  label: string;
  id: string;
  title: string;
  accent?: string;
  lede?: string;
  /** doodle drawn around/under the accent words */
  doodle?: DoodleKind;
  deep?: boolean;
  aside?: ReactNode;
  className?: string;
};

const DOODLE_POS: Partial<Record<DoodleKind, string>> = {
  underline: "absolute -bottom-[0.12em] left-0 h-[0.28em] w-full",
  squiggle: "absolute -bottom-[0.16em] left-0 h-[0.26em] w-full",
  circle: "absolute -inset-x-[0.22em] -inset-y-[0.12em] h-[calc(100%+0.24em)] w-[calc(100%+0.44em)]",
};

/** Eyebrow + kinetic serif title (accent words italic, with a self-drawing doodle) + optional lede. */
export default function SectionHeader({ index, label, id, title, accent, lede, doodle, deep, aside, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-[52rem]">
        <Reveal variant="fade">
          <p className="eyebrow flex items-center gap-3">
            <span className={deep ? "text-pink" : "text-rose"}>{String(index).padStart(2, "0")}</span>
            <span aria-hidden className={`h-px w-8 ${deep ? "bg-cream/30" : "bg-line-strong"}`} />
            {label}
          </p>
        </Reveal>
        <KineticTitle
          id={id}
          className={`font-display mt-4 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.02] ${deep ? "text-cream" : "text-wine"}`}
          accentClassName={`italic ${deep ? "text-pink" : "text-rose"}`}
          segments={accent ? [{ text: `${title} ` }, { text: accent, accent: true }] : [{ text: title }]}
          accentDecoration={doodle ? <Doodle kind={doodle} className={DOODLE_POS[doodle] ?? ""} delay={0.7} /> : undefined}
        />
        {lede && (
          <Reveal delay={0.15}>
            <p className={`mt-5 max-w-[46ch] text-[1.05rem] leading-relaxed ${deep ? "text-cream-dim" : "text-muted"}`}>{lede}</p>
          </Reveal>
        )}
      </div>
      {aside}
    </div>
  );
}
