import type { CSSProperties, ReactNode } from "react";

export type Segment = { text: string; accent?: boolean };

type Props = {
  segments: Segment[];
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  /** class for accent words (italic serif colour) */
  accentClassName?: string;
  /** rendered inside the accent span, e.g. a hairline */
  accentDecoration?: ReactNode;
  /** start the accent segment on a new line */
  breakAccent?: boolean;
  /** seconds before the first word rises */
  delay?: number;
};

/**
 * Kinetic title: each word rises out of its own mask, staggered, when the title scrolls into view
 * (CSS transition toggled by the shared RevealObserver). Spaces stay real text, so screen readers read a
 * normal sentence.
 */
export default function KineticTitle({
  segments,
  as: Tag = "h2",
  id,
  className = "",
  accentClassName = "font-display italic text-flame",
  accentDecoration,
  breakAccent = true,
  delay = 0,
}: Props) {
  let n = 0;
  const parts = segments.map((seg, si) => {
    const words = seg.text.split(/(\s+)/).map((w, wi) => {
      if (!w) return null;
      if (/^\s+$/.test(w)) return " ";
      const i = n++;
      return (
        <span key={wi} className="kin-mask">
          <span className="kin-w" style={{ "--i": i } as CSSProperties}>
            {w}
          </span>
        </span>
      );
    });
    if (seg.accent) {
      return (
        <span key={si}>
          {breakAccent ? <br /> : " "}
          <span className={`relative inline ${accentClassName}`}>
            {words}
            {accentDecoration}
          </span>
        </span>
      );
    }
    return <span key={si}>{words}</span>;
  });

  return (
    <Tag id={id} className={className} data-reveal="kin" style={delay ? ({ "--d": `${delay}s` } as CSSProperties) : undefined}>
      {parts}
    </Tag>
  );
}
