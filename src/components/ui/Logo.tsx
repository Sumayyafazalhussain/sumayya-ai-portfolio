"use client";

import { scrollLinkProps } from "@/components/ui/scrollLink";

/**
 * SFH monogram. Always fully readable: on hover a light shimmer sweeps across the letters
 * and a small four-point spark appears — nothing ever breaks apart.
 */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      {...scrollLinkProps("#top")}
      aria-label="Sumayya Fazal Hussain, back to top"
      data-cursor-hover
      className={`group relative inline-flex items-center gap-2 rounded-md ${className}`}
    >
      <span className="logo-shimmer text-[1.05rem] font-semibold tracking-[0.08em]">SFH</span>
      <svg aria-hidden viewBox="0 0 24 24" className="logo-spark -ml-1 -mt-3 h-2.5 w-2.5">
        <defs>
          <linearGradient id="spark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F59AC2" />
            <stop offset="1" stopColor="#B794F6" />
          </linearGradient>
        </defs>
        <path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="url(#spark)" />
      </svg>
    </a>
  );
}
