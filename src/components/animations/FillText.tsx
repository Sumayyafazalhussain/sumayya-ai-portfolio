import type { ReactNode } from "react";

type Props = {
  text: string;
  /** a phrase rendered emphasised (italic serif, accent colour) */
  emphasis?: { phrase: string; render: (words: ReactNode) => ReactNode };
  /** colour the words fill to as you scroll (the starting colour comes from className) */
  fillTo?: string;
  className?: string;
};

function Words({ text, startKey, cls = "fw" }: { text: string; startKey: string; cls?: string }) {
  return (
    <>
      {text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((w, i) =>
          /^\s+$/.test(w) ? (
            " "
          ) : (
            <span key={`${startKey}${i}`} className={cls}>
              {w}
            </span>
          ),
        )}
    </>
  );
}

/**
 * Paragraph whose words fill with colour one by one as it scrolls through the viewport (GSAP, see scrollfx.ts).
 * Server-rendered and already readable in its starting colour (AA), so nothing depends on the effect.
 */
export default function FillText({ text, emphasis, fillTo, className = "" }: Props) {
  let body: ReactNode;
  const at = emphasis ? text.indexOf(emphasis.phrase) : -1;
  if (emphasis && at >= 0) {
    body = (
      <>
        <Words text={text.slice(0, at)} startKey="a" />
        {emphasis.render(<Words text={emphasis.phrase} startKey="e" cls="" />)}
        <Words text={text.slice(at + emphasis.phrase.length)} startKey="b" />
      </>
    );
  } else body = <Words text={text} startKey="a" />;

  return (
    <p className={className} data-fx={fillTo ? "fill" : undefined} data-fill-to={fillTo}>
      {body}
    </p>
  );
}
