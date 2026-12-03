import type { ReactNode } from "react";

type Props = {
  text: string;
  /** words (without punctuation) that get the decode/scramble effect */
  decode?: string[];
  /** a phrase rendered emphasised (italic serif, burgundy) */
  emphasis?: { phrase: string; render: (words: ReactNode) => ReactNode };
  /** colour the words fill to as you scroll (the starting colour comes from className) */
  fillTo?: string;
  className?: string;
};

const PUNCT = /^([("']*)(.*?)([),.;:!?'"]*)$/;

function Words({ text, decode, startKey, cls = "fw" }: { text: string; decode: string[]; startKey: string; cls?: string }) {
  return (
    <>
      {text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((w, i) => {
          if (/^\s+$/.test(w)) return " ";
          const [, lead, core, trail] = w.match(PUNCT) ?? ["", "", w, ""];
          const isTech = decode.includes(core);
          return (
            <span key={`${startKey}${i}`} className={cls}>
              {lead}
              {isTech ? (
                <span className="font-medium">
                  <span className="sr-only">{core}</span>
                  <span aria-hidden data-decode={core}>
                    {core}
                  </span>
                </span>
              ) : (
                core
              )}
              {trail}
            </span>
          );
        })}
    </>
  );
}

/**
 * Paragraph whose words fill with colour one by one as it scrolls through the viewport (GSAP, see scrollfx.ts).
 * Server-rendered and already readable in its starting colour (AA), so nothing depends on the effect.
 */
export default function FillText({ text, decode = [], emphasis, fillTo, className = "" }: Props) {
  let body: ReactNode;
  const at = emphasis ? text.indexOf(emphasis.phrase) : -1;
  if (emphasis && at >= 0) {
    body = (
      <>
        <Words text={text.slice(0, at)} decode={decode} startKey="a" />
        {emphasis.render(<Words text={emphasis.phrase} decode={[]} startKey="e" cls="" />)}
        <Words text={text.slice(at + emphasis.phrase.length)} decode={decode} startKey="b" />
      </>
    );
  } else body = <Words text={text} decode={decode} startKey="a" />;

  return (
    <p className={className} data-fx={fillTo ? "fill" : undefined} data-fill-to={fillTo}>
      {body}
    </p>
  );
}
