import type { CSSProperties, ReactNode } from "react";

export type Segment = { text: string; accent?: boolean };

type Props = {
  segments: Segment[];
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  /** class for accent words (italic serif colour) */
  accentClassName?: string;
  /** rendered inside the accent span, e.g. a doodle */
  accentDecoration?: ReactNode;
};

/**
 * Kinetic section title: each word rises out of its own mask, staggered, when the title scrolls into view
 * (CSS transition toggled by the shared RevealObserver). Spaces stay real text, so screen readers read a
 * normal sentence.
 */
export default function KineticTitle({ segments, as: Tag = "h2", id, className = "", accentClassName = "italic text-rose", accentDecoration }: Props) {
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
    return seg.accent ? (
      <span key={si} className={`relative inline ${accentClassName}`}>
        {words}
        {accentDecoration}
      </span>
    ) : (
      <span key={si}>{words}</span>
    );
  });

  return (
    <Tag id={id} className={className} data-reveal="kin">
      {parts}
    </Tag>
  );
}
