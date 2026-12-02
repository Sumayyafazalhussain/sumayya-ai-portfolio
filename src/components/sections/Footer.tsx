"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { contact, footer, nav, person, socials } from "@/data/site";
import { scrollLinkProps } from "@/components/ui/scrollLink";
import { ArrowUpIcon, MailIcon, SocialIcon, WhatsAppIcon } from "@/components/ui/Icons";

/** Burgundy footer continuing the contact section; the giant monogram fills with dusty pink as it scrolls in. */
export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const fill = useTransform(scrollYProgress, [0.2, 1], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);

  const links = [
    { id: "email", label: "Email", href: `mailto:${contact.email}` },
    { id: "whatsapp", label: "WhatsApp", href: contact.whatsapp.href },
    ...socials.map((s) => ({ id: s.id, label: s.label, href: s.href })),
  ];

  return (
    <footer ref={ref} className="deep-footer on-deep relative overflow-hidden px-5 pt-4 md:px-8 md:pt-6">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-10 border-t border-cream/10 pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-[2rem] leading-tight text-cream">{person.name}</p>
            <p className="mt-2 text-[0.95rem] text-cream-dim">Full-Stack AI Developer &amp; DevOps Engineer · {person.location}</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow">Sections</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} {...scrollLinkProps(`#${n.id}`)} className="link-underline text-[0.95rem] text-cream">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow">Elsewhere</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {links.map((l) => {
                const ext = !l.href.startsWith("mailto:");
                return (
                  <li key={l.id}>
                    <a
                      href={l.href}
                      {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      aria-label={ext ? `${l.label} (opens in a new tab)` : l.label}
                      data-cursor-hover
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream-dim transition-[color,border-color,background-color] duration-300 hover:border-pink hover:bg-pink/10 hover:text-cream"
                    >
                      {l.id === "email" ? (
                        <MailIcon className="h-4 w-4" />
                      ) : l.id === "whatsapp" ? (
                        <WhatsAppIcon className="h-4 w-4" />
                      ) : (
                        <SocialIcon id={l.id as (typeof socials)[number]["id"]} className="h-4 w-4" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* giant monogram */}
        <div aria-hidden className="relative mt-12 select-none md:mt-14">
          <p className="font-display text-center text-[clamp(7rem,30vw,26rem)] leading-[0.78] text-transparent [-webkit-text-stroke:1px_rgb(246_239_230/0.22)]">
            S<span className="italic">F</span>H
          </p>
          <m.p
            style={{ clipPath: fill }}
            className="font-display absolute inset-0 text-center text-[clamp(7rem,30vw,26rem)] leading-[0.78] text-pink/90"
          >
            S<span className="italic">F</span>H
          </m.p>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-cream/10 py-6 text-[0.88rem] text-cream-dim sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>
          <a href="#top" {...scrollLinkProps("#top")} data-cursor-hover className="group inline-flex items-center gap-2 text-cream">
            <span className="link-underline">Back to top</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/25 transition-[transform,border-color] duration-500 group-hover:-translate-y-1 group-hover:border-pink">
              <ArrowUpIcon className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
