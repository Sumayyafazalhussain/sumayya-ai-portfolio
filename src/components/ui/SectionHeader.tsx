import type { ReactNode } from "react";
import KineticTitle from "@/components/animations/KineticTitle";
import Reveal, { Line } from "@/components/animations/Reveal";

type Props = {
  index: number;
  label: string;
  id: string;
  /** plain words (sans heading face) */
  title: string;
  /** expressive words (italic serif) */
  accent?: string;
  /** put the accent on its own line */
  breakAccent?: boolean;
  dark?: boolean;
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
};

/**
 * Section opener, the same in every section: a small mono label ("02 — SERVICES") on a hairline rail, then a
 * large Inter Tight title with one Instrument Serif italic accent in Tangerine. Words rise out of their own masks.
 */
export default function SectionHeader({ index, label, id, title, accent, breakAccent, aside, className = "", titleClassName = "" }: Props) {
  const num = String(index).padStart(2, "0");
  return (
    <div className={className}>
      <div className="flex items-center gap-4">
        <Reveal variant="fade" as="p" className="mono flex shrink-0 items-center gap-2.5 text-pearl">
          <span className="text-tangerine">{num}</span>
          <span aria-hidden className="text-pearl-dim">—</span>
          <span>{label}</span>
        </Reveal>
        <Line className="h-px flex-1 bg-[linear-gradient(90deg,var(--color-flame),rgb(245_237_225/0.12)_22%)]" delay={0.15} />
      </div>
      <div className="mt-8 flex flex-col gap-8 md:mt-10 lg:flex-row lg:items-end lg:justify-between">
        <KineticTitle
          id={id}
          className={`t-section max-w-[16ch] text-pearl ${titleClassName}`}
          accentClassName="t-accent text-tangerine"
          breakAccent={breakAccent}
          segments={accent ? [{ text: title }, { text: accent, accent: true }] : [{ text: title }]}
        />
        {/* empty box between the title and the aside, reserved for the travelling coffee mug (MugTraveller) */}
        <div aria-hidden data-mug-spot={id.replace(/-title$/, "")} className="hidden min-w-0 flex-1 self-stretch lg:block" />
        {aside}
      </div>
    </div>
  );
}
