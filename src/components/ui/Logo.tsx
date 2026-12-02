"use client";

import { scrollLinkProps } from "@/components/ui/scrollLink";

/** SFH monogram in the display serif; the F tilts into italic dusty pink on hover. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      {...scrollLinkProps("#top")}
      aria-label="SFH: Sumayya Fazal Hussain, back to top"
      data-cursor-hover
      className={`group inline-flex items-center rounded-full ${className}`}
    >
      <span className="font-display text-[1.6rem] leading-none text-wine">
        S
        <span className="inline-block transition-[transform,color] duration-500 ease-[var(--ease-silk)] group-hover:-rotate-6 group-hover:text-rose">F</span>
        H
      </span>
    </a>
  );
}
