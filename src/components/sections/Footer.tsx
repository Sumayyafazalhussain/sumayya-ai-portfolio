import { contact, footer, person, socials } from "@/data/site";
import { ArrowUpIcon, MailIcon, SocialIcon, WhatsAppIcon } from "@/components/ui/Icons";
import InPageLink from "@/components/ui/InPageLink";
import { sfhSvg } from "@/lib/sfh";

/** Compact burgundy footer: logo + name, role, social links, copyright and back to top. Simple fade-in only. */
export default function Footer() {
  const links = [
    ...socials.map((s) => ({ id: s.id, label: s.label, href: s.href })),
    { id: "email", label: "Email", href: `mailto:${contact.email}` },
    { id: "whatsapp", label: "WhatsApp", href: contact.whatsapp.href },
  ];

  return (
    <footer className="deep-footer on-deep relative z-0 -mt-10 px-5 pt-16 md:-mt-12 md:px-8 md:pt-20">
      <div data-reveal="fade" className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <span aria-hidden className="block h-11 w-11 shrink-0 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: sfhSvg({ color: "#F6EFE6", id: "sfh-foot", outline: false, sparkles: false, base: 0.75 }) }} />
            <div>
              <p className="font-display text-[1.45rem] leading-tight text-cream">{person.name}</p>
              <p className="text-[0.9rem] text-cream-dim">Full-Stack AI Developer &amp; DevOps Engineer</p>
            </div>
          </div>

          <ul className="flex flex-wrap gap-2" aria-label="Social and contact links">
            {links.map((l) => {
              const ext = !l.href.startsWith("mailto:");
              return (
                <li key={l.id}>
                  <a
                    href={l.href}
                    {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={ext ? `${l.label} (opens in a new tab)` : l.label}
                    data-cursor-hover
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream-dim transition-colors duration-300 hover:border-pink hover:text-pink"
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

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-cream/10 py-5 text-[0.86rem] text-cream-dim">
          <p>{footer.copyright}</p>
          <InPageLink href="#top" className="group inline-flex items-center gap-2 text-cream transition-colors hover:text-pink">
            Back to top
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/25 transition-colors duration-300 group-hover:border-pink">
              <ArrowUpIcon className="h-3.5 w-3.5" />
            </span>
          </InPageLink>
        </div>
      </div>
    </footer>
  );
}
