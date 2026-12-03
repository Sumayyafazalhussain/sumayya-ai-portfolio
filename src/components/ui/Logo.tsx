"use client";

import { scrollLinkProps } from "@/components/ui/scrollLink";
import ParticleLogo from "@/components/ui/ParticleLogo";

/** Navbar SFH particle monogram (burgundy grain on cream); links back to the top. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      {...scrollLinkProps("#top")}
      aria-label="SFH: Sumayya Fazal Hussain, back to top"
      data-cursor-hover
      className={`inline-flex items-center rounded-full ${className}`}
    >
      <ParticleLogo tone="wine" id="sfh-nav" className="h-11 w-11" maxCount={900} density={1.4} base={0.55} />
    </a>
  );
}
