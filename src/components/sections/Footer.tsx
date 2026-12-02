"use client";

import { contact, footer, person } from "@/data/site";
import { scrollToTarget } from "@/lib/scroll";

/**
 * Curtain footer: the page scrolls away to reveal it from underneath.
 * The wrapper's clip-path confines the fixed footer to the wrapper's box — no JS needed.
 */
export default function Footer() {
  const toTop = () => {
    scrollToTarget(0);
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <div className="relative h-[min(92svh,680px)] [clip-path:polygon(0%_0,100%_0%,100%_100%,0_100%)]">
      <footer className="fixed bottom-0 left-0 flex h-[min(92svh,680px)] w-full flex-col justify-between overflow-hidden bg-surface px-5 pb-8 pt-16 md:px-10 md:pb-10">
        <div aria-hidden className="pointer-events-none absolute -bottom-1/2 left-1/2 h-full w-[80%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(199_91_120/0.24),rgb(199_91_120/0.084)_45%,transparent)]" />

        <div className="relative mx-auto flex w-full max-w-[1680px] items-start justify-between gap-8">
          <nav aria-label="Social" className="flex flex-col gap-3">
            {[contact.github, contact.linkedin].map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline w-fit font-display text-[clamp(1.6rem,3vw,2.6rem)] font-semibold tracking-[-0.035em] text-ivory transition-colors hover:text-rose"
              >
                {l.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={toTop}
            className="group flex flex-col items-center gap-3 text-[0.78rem] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ivory"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/20 transition-all duration-700 ease-[var(--ease-silk)] group-hover:border-rose group-hover:bg-rose group-hover:text-bg md:h-20 md:w-20">
              <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5">
                <path d="M8 14V2M3 7l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </span>
            Back to top
          </button>
        </div>

        <p
          aria-hidden
          className="relative select-none text-center font-display text-[clamp(10rem,42vw,40rem)] font-extrabold leading-[0.72] tracking-[-0.08em] text-transparent [-webkit-text-stroke:1px_rgb(205_174_122/0.5)]"
        >
          {person.monogram}
        </p>

        <div className="relative mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[0.88rem] text-muted">
          <p>{footer.copyright}</p>
        </div>
      </footer>
    </div>
  );
}
