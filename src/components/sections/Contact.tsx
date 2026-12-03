import { contact, socials } from "@/data/site";
import KineticTitle from "@/components/animations/KineticTitle";
import Doodle from "@/components/animations/Doodle";
import Reveal from "@/components/animations/Reveal";
import ContactActions from "@/components/ui/ContactActions";
import ContactForm from "@/components/ui/ContactForm";
import Lazy3D from "@/components/three/Lazy3D";
import { SocialIcon } from "@/components/ui/Icons";

export default function Contact() {
  const plain = contact.headline.replace(contact.headlineAccent, "").trim();
  return (
    <section id="contact" data-fx="wipe" aria-labelledby="contact-title" className="deep-surface on-deep relative overflow-hidden rounded-b-[36px] px-5 pb-14 pt-16 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] md:rounded-b-[48px] md:px-8 md:pb-20 md:pt-20">
      <div className="relative mx-auto max-w-[1320px]">
        <Lazy3D variant="contact" className="absolute -top-16 right-0 hidden h-[200px] w-[240px] lg:block xl:h-[230px] xl:w-[270px]" />

        <Reveal variant="fade">
          <p className="eyebrow flex items-center gap-3">
            <span className="text-pink">07</span>
            <span aria-hidden className="h-px w-8 bg-cream/30" />
            Contact
          </p>
        </Reveal>
        <div className="relative">
          <KineticTitle
            id="contact-title"
            className="font-display relative z-10 mt-5 text-[clamp(3rem,6.6vw,6.4rem)] leading-[0.98] text-cream"
            accentClassName="italic text-pink"
            segments={[{ text: `${plain} ` }, { text: contact.headlineAccent, accent: true }]}
            accentDecoration={<Doodle kind="underline" className="absolute -bottom-[0.1em] left-0 h-[0.22em] w-full" delay={0.9} strokeWidth={2.5} />}
          />
        </div>

        <div className="mt-10 grid gap-10 md:mt-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <Reveal>
              <p className="max-w-[40ch] text-[1.08rem] leading-relaxed text-cream-dim">
                Tell me about your business and what you want to build.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8">
              <ContactActions />
            </Reveal>
            <Reveal delay={0.2} className="mt-8">
              <ul className="flex flex-wrap gap-2" aria-label="Social profiles">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor-hover
                      aria-label={`${s.label} ${s.handle} (opens in a new tab)`}
                      className="group inline-flex h-11 items-center gap-2.5 rounded-full border border-cream/15 pl-3 pr-4 text-[0.9rem] text-cream transition-[border-color,background-color] duration-300 hover:border-pink hover:bg-cream/[0.06]"
                    >
                      <SocialIcon id={s.id} className="h-4 w-4 text-pink" />
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
            {/* hand-drawn arrow toward the form (desktop, in its own space) */}
            <Doodle kind="arrow" className="ml-auto mr-6 mt-8 hidden h-16 w-28 lg:block" delay={0.4} strokeWidth={1.8} />
          </div>

          <Reveal variant="up" delay={0.1}>
            <div className="rounded-[28px] bg-cream p-6 text-ink shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] md:p-10">
              <h3 className="font-display text-[2rem] leading-tight text-wine">Start a project</h3>
              <p className="mt-1 text-[0.95rem] text-muted">All fields are required.</p>
              <div className="mt-7">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
