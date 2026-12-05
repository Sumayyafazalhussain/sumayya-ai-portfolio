import { SF_D, SF_DOT, SF_STROKE, SF_VIEWBOX } from "@/lib/sf";

/*
 * First-visit preloader (under 1 s, once per session): the SF lettermark draws itself, a Flame line and a
 * 0→100 counter run, then the carbon curtain splits open. Pure CSS (.preloader in globals.css), so it never
 * waits for the app's JavaScript; the inline script only remembers that it has played this session.
 */
const script = `(function(){try{var d=document.documentElement;if(!d.hasAttribute('data-preloaded')&&d.classList.contains('js-anim'))sessionStorage.setItem('sf-preloaded','1')}catch(e){}})();`;

export default function Preloader() {
  return (
    <div className="preloader" aria-hidden>
      <div className="preloader__panel preloader__panel--top" />
      <div className="preloader__panel preloader__panel--bot" />
      <div className="preloader__content">
        <div className="flex flex-col items-center">
          <svg viewBox={SF_VIEWBOX} fill="none" className="h-14 w-auto text-pearl md:h-16">
            <path d={SF_D} pathLength={1} stroke="currentColor" strokeWidth={SF_STROKE} strokeLinejoin="round" className="preloader__draw" />
            <circle cx={SF_DOT[0]} cy={SF_DOT[1]} r={SF_DOT[2]} fill="var(--color-flame)" className="preloader__dot" />
          </svg>
          <div className="mt-8 flex w-[200px] items-center gap-3 font-mono text-[0.7rem] tracking-[0.2em] text-tangerine">
            <span className="relative h-px flex-1 overflow-hidden bg-pearl/15">
              <span className="preloader__bar absolute inset-0 bg-[linear-gradient(90deg,var(--color-flame),var(--color-tangerine))]" />
            </span>
            <span className="preloader__pct w-8 text-right tabular-nums" />
          </div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </div>
    </div>
  );
}
