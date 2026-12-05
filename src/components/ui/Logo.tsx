"use client";

import { scrollLinkProps } from "@/components/ui/scrollLink";
import { SF_D, SF_DOT, SF_STROKE, SF_VIEWBOX } from "@/lib/sf";

/** The "SF" lettermark in Pearl with a Flame full stop. The dot lifts slightly on hover. */
export function SFMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox={SF_VIEWBOX} fill="none" className={className}>
      <path d={SF_D} stroke="currentColor" strokeWidth={SF_STROKE} strokeLinejoin="round" />
      <circle
        cx={SF_DOT[0]}
        cy={SF_DOT[1]}
        r={SF_DOT[2]}
        fill="var(--color-flame)"
        className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-[3px]"
      />
    </svg>
  );
}

/** Navbar logo: the SF lettermark with the first name; links back to the top. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      {...scrollLinkProps("#top")}
      aria-label="SF: Sumayya Fazal Hussain, back to top"
      data-cursor-hover
      className={`group inline-flex h-11 items-center gap-2.5 rounded-full px-1 text-pearl ${className}`}
    >
      <SFMark className="h-[22px] w-auto" />
      <span aria-hidden className="font-heading text-[1.0625rem] font-semibold tracking-[-0.02em]">
        Sumayya
      </span>
    </a>
  );
}
