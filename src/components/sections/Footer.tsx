import { contact, footer, hero, person, socials } from "@/data/site";
import { ArrowUpIcon, MailIcon, SocialIcon } from "@/components/ui/Icons";
import InPageLink from "@/components/ui/InPageLink";
import { SFMark } from "@/components/ui/Logo";

/**
 * Small, quiet footer on deep carbon: the SF lettermark with the first name, the title, social icons, a
 * back-to-top control, and the copyright as the very last line.
 */
export default function Footer() {
  const byId = Object.fromEntries(socials.map((s) => [s.id, s]));
  const links = [
    { id: "email" as const, label: "Email", href: `mailto:${contact.email}` },
    ...(["linkedin", "github", "x", "instagram"] as const).map((id) => ({ id, label: byId[id].label, href: byId[id].href })),
  ];
  const first = person.nameLines[0];

  return (
    <footer className="surface-deep on-dark relative z-0 -mt-14 px-5 pt-24 md:-mt-16 md:px-8 md:pt-28">
      <div data-reveal="up" className="relative mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="flex items-center gap-3 text-pearl">
              <SFMark className="h-7 w-auto shrink-0" />
              <span className="font-heading text-[1.35rem] font-bold tracking-[-0.02em]">{first}</span>
            </p>
            <p className="mt-2 text-[1rem] text-pearl-dim">{hero.role}</p>
          </div>

          <ul className="flex flex-wrap gap-2 md:col-span-5 md:justify-center" aria-label="Email and social links">
            {links.map((l) => {
              const ext = l.id !== "email";
              return (
                <li key={l.id}>
                  <a
                    href={l.href}
                    {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={ext ? `${l.label} (opens in a new tab)` : `Email ${contact.email}`}
                    data-cursor-hover
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/20 text-pearl transition-[color,border-color,transform,background-color] duration-500 hover:-translate-y-1 hover:border-tangerine hover:bg-tangerine/10 hover:text-tangerine"
                  >
                    {l.id === "email" ? <MailIcon className="h-4 w-4" /> : <SocialIcon id={l.id} className="h-4 w-4" />}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="md:col-span-2 md:justify-self-end">
            <InPageLink href="#top" className="group mono inline-flex items-center gap-3 text-pearl transition-colors hover:text-tangerine">
              Back to top
              <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-pearl/25 transition-colors duration-500 group-hover:border-tangerine">
                <ArrowUpIcon className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-[260%]" />
                <ArrowUpIcon className="absolute h-4 w-4 translate-y-[260%] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0" aria-hidden />
              </span>
            </InPageLink>
          </div>
        </div>

        {/* the copyright is always the last line */}
        <p className="mt-10 border-t border-pearl/10 py-6 text-[0.9375rem] text-pearl-dim">{footer.copyright}</p>
      </div>
    </footer>
  );
}
