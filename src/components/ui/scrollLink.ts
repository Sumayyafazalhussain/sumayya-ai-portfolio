"use client";

import type { MouseEvent } from "react";
import { scrollToTarget } from "@/lib/scroll";

/** onClick props for in-page hash links: smooth scroll via Lenis, then move focus for keyboard users. */
export function scrollLinkProps(href: string, after?: () => void) {
  return {
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (!href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      after?.();
      if (href === "#top") {
        scrollToTarget(0);
        history.replaceState(null, "", " ");
        return;
      }
      scrollToTarget(href);
      history.replaceState(null, "", href);
      const el = document.querySelector<HTMLElement>(href);
      if (el) {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    },
  };
}
