import RevealHeading from "@/components/animations/RevealHeading";

/**
 * Section intro: a mono index label ("01 — About"), a kinetic title, and an optional lede.
 * `accent` is the part of the title that catches the light.
 */
export default function SectionHeader({
  index,
  label,
  title,
  accent,
  id,
  lede,
  className = "",
}: {
  index: number;
  label: string;
  title: string;
  accent?: string;
  id: string;
  lede?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="label flex items-center gap-3">
        <span className="text-fg">{String(index).padStart(2, "0")}</span>
        <span aria-hidden className="h-px w-8 bg-line-strong" />
        <span>{label}</span>
      </p>
      <RevealHeading
        id={id}
        segments={accent ? [{ text: title + " " }, { text: accent, accent: true }] : [{ text: title }]}
        className="mt-6 max-w-[18ch] text-[clamp(2.4rem,6vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg"
      />
      {lede && <p className="mt-6 max-w-[52ch] text-[1.05rem] leading-relaxed text-muted md:text-lg">{lede}</p>}
    </div>
  );
}
