"use client";

import { useRef } from "react";
import { gsap, useLazyGSAP, MQ } from "@/lib/gsap";
import { contact, footer, nav, person, socials, type SocialId } from "@/data/site";
import { scrollToTarget } from "@/lib/scroll";
import { ArrowUpIcon, SocialIcon } from "@/components/ui/Icons";
import Logo from "@/components/ui/Logo";
import { scrollLinkProps } from "@/components/ui/scrollLink";

const channels: { id: SocialId; label: string; href: string; external: boolean }[] = [
  ...socials.map((s) => ({ id: s.id as SocialId, label: s.label, href: s.href, external: true })),
  { id: "email", label: "Email", href: `mailto:${contact.email}`, external: false },
  { id: "whatsapp", label: "WhatsApp", href: contact.whatsapp.href, external: true },
];

/** Footer: a giant outlined monogram that fills with the accent light as you reach the end. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useLazyGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-fill]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: "[data-mono]", start: "top 95%", end: "bottom bottom", scrub: 0.5 },
          },
        );
        gsap.from("[data-mono]", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 md:px-8 md:pt-20">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo />
            <p className="mt-4 max-w-[34ch] text-[0.95rem] text-muted">
              {person.name}. AI Engineer & Full-Stack Developer, {person.location}.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-[0.92rem] sm:grid-cols-3">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} {...scrollLinkProps(`#${n.id}`)} className="link-underline text-muted hover:text-fg">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col items-start gap-5 md:items-end">
            <ul className="flex flex-wrap gap-2" aria-label="Contact and social links">
              {channels.map((c) => (
                <li key={c.id}>
                  <a
                    href={c.href}
                    aria-label={c.external ? `${c.label} (opens in a new tab)` : c.label}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors duration-300 hover:border-orchid/50 hover:text-fg"
                  >
                    <SocialIcon id={c.id} className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5" />
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                scrollToTarget(0);
                document.getElementById("main")?.focus({ preventScroll: true });
              }}
              className="group inline-flex items-center gap-2 text-[0.88rem] text-muted transition-colors hover:text-fg"
            >
              <span className="link-underline">Back to top</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-colors group-hover:border-orchid/50">
                <ArrowUpIcon className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* giant monogram: outline, with a gradient fill that rises on scroll */}
      <div aria-hidden className="relative mt-10 select-none overflow-hidden">
        <div data-mono className="relative mx-auto max-w-[1440px] px-3 leading-[0.8]">
          <p className="text-center text-[31vw] font-bold tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_var(--color-line-strong)] xl:text-[27rem]">
            {person.monogram}
          </p>
          <p
            data-fill
            className="text-accent absolute inset-0 px-3 text-center text-[31vw] font-bold tracking-[-0.04em] xl:text-[27rem]"
            style={{ clipPath: "inset(0% 0% 0% 0%)" }}
          >
            {person.monogram}
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-6 md:px-8">
        <p className="text-[0.85rem] text-muted">{footer.copyright}</p>
        <p className="mono text-[0.7rem] text-dim">built with Next.js</p>
      </div>
    </footer>
  );
}
