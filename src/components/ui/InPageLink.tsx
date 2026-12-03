"use client";

import type { ReactNode } from "react";
import { scrollLinkProps } from "@/components/ui/scrollLink";

/** In-page link with smooth scrolling and focus hand-off (usable from server components). */
export default function InPageLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} {...scrollLinkProps(href)} data-cursor-hover className={className}>
      {children}
    </a>
  );
}
