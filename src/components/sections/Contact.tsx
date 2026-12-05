import type { CSSProperties } from "react";
import { contact, socials } from "@/data/site";
import KineticTitle from "@/components/animations/KineticTitle";
import Reveal, { Line } from "@/components/animations/Reveal";
import ContactActions from "@/components/ui/ContactActions";
import ContactForm from "@/components/ui/ContactForm";
import Spotlight from "@/components/ui/Spotlight";
import { ArrowIcon } from "@/components/ui/Icons";

/**
 * 07 Contact: the conversion moment. Carbon expands out of an inset rounded mask (desktop GSAP); the headline is
 * set huge and rises word by word; a tangerine light follows the pointer; the form sits on a graphite card.
 * The form's validation, consent, honeypot and Resend delivery live in ContactForm and /api/contact.
 */
export default function Contact() {
  const plain = contact.headline.replace(contact.headlineAccent, "").trim();
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="surface-carbon grain on-dark curtain z-20 overflow-hidden rounded-b-[2.25rem] px-5 pb-20 pt-20 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] md:rounded-b-[3.5rem] md:px-8 md:pb-28 md:pt-28"
    >
      <Spotlight />
      <div className="relative mx-auto max-w-[1440px]">
        {/* empty box beside the headline, above the form: the coffee mug's last resting place (MugTraveller) */}
        <div aria-hidden data-mug-spot="contact" className="pointer-events-none absolute right-[8%] top-16 hidden h-[200px] w-[28%] lg:block" />

        <div className="flex items-center gap-4">
          <Reveal variant="fade" as="p" className="mono flex shrink-0 items-center gap-2.5 text-pearl">
            <span className="text-tangerine">07</span>
            <span aria-hidden className="text-pearl-dim">—</span>
            <span>Contact</span>
          </Reveal>
          <Line className="h-px flex-1 bg-[linear-gradient(90deg,var(--color-flame),rgb(245_237_225/0.12)_22%)]" delay={0.15} />
        </div>

        <KineticTitle
          id="contact-title"
          className="t-section relative z-10 mt-8 max-w-[14ch] text-pearl md:mt-10"
          accentClassName="t-accent text-tangerine"
          segments={[{ text: plain }, { text: contact.headlineAccent, accent: true }]}
          accentDecoration={<span aria-hidden data-reveal="line" className="hairline-tangerine absolute -bottom-[0.06em] left-0 block h-[2px] w-full" style={{ "--d": "0.8s" } as CSSProperties} />}
        />

        <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal variant="blur">
              <p className="t-lead max-w-[30ch] font-medium text-pearl">
                Tell me about your business and what you want to build.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10">
              <ContactActions />
            </Reveal>
            <Reveal delay={0.2} className="mt-10">
              <p className="mono text-tangerine">Elsewhere</p>
              <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3" aria-label="Social profiles">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor-hover
                      aria-label={`${s.label} ${s.handle} (opens in a new tab)`}
                      className="group inline-flex items-center gap-2 font-heading text-[1rem] font-semibold text-pearl transition-colors duration-300 hover:text-tangerine"
                    >
                      <span className="link-underline">{s.label}</span>
                      <ArrowIcon className="h-3 w-3 text-tangerine transition-transform duration-500 ease-[var(--ease-expo)] group-hover:rotate-45" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal variant="tilt" delay={0.1} className="lg:col-span-7">
            <div className="card relative overflow-hidden rounded-[2rem] p-6 text-pearl md:p-12">
              <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgb(241_138_69/0.35),transparent)]" />
              <div className="relative flex items-end justify-between gap-4">
                <h3 className="font-heading text-[clamp(1.75rem,2.6vw,2.375rem)] font-semibold leading-none tracking-[-0.03em] text-pearl">
                  Start a <span className="t-accent text-tangerine">project</span>
                </h3>
                <p className="mono text-pearl-dim">All fields required</p>
              </div>
              <span aria-hidden className="mt-6 block h-px bg-pearl/12" />
              <div className="relative mt-8">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
