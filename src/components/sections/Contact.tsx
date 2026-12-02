"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { contact, person } from "@/data/site";
import SectionHeader from "@/components/ui/SectionHeader";
import MagneticButton from "@/components/ui/MagneticButton";
import RevealHeading from "@/components/animations/RevealHeading";
import Reveal from "@/components/animations/Reveal";

// split into its own chunk (keeps zod out of the initial bundle); still server-rendered
const ContactForm = dynamic(() => import("@/components/ui/ContactForm"));

const ArrowOut = () => (
  <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 transition-transform duration-500 ease-[var(--ease-silk)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
    <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      const t = document.createElement("textarea");
      t.value = contact.email;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <a
        href={`mailto:${contact.email}`}
        className="link-underline break-all font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-semibold tracking-[-0.03em] text-ivory transition-colors hover:text-rose"
      >
        {contact.email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full border border-ivory/20 px-4 text-[0.85rem] text-ivory transition-colors duration-500 hover:border-rose"
        aria-label={copied ? "Email address copied" : "Copy email address"}
      >
        <span className="relative h-4 w-4" aria-hidden>
          <AnimatePresence initial={false} mode="wait">
            {copied ? (
              <motion.svg key="ok" viewBox="0 0 16 16" className="absolute inset-0 h-4 w-4 text-rose" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
                <motion.path d="M3 8.5l3.2 3.2L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />
              </motion.svg>
            ) : (
              <motion.svg key="copy" viewBox="0 0 16 16" className="absolute inset-0 h-4 w-4" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>
                <rect x="5" y="5" width="8.5" height="8.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M10.5 3.2V3a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </motion.svg>
            )}
          </AnimatePresence>
        </span>
        <span aria-hidden className="min-w-[3.6rem] text-left">{copied ? "Copied" : "Copy"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}

function DownloadCV() {
  const [missing, setMissing] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <MagneticButton
        label={contact.cv.label}
        href={contact.cv.href}
        download
        cursor="CV"
        icon={
          <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-y-0.5">
            <path d="M8 1.5v10M3.5 7.5 8 12l4.5-4.5M2.5 14.5h11" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        }
        onClick={async (e) => {
          // Don't navigate to a 404 if the CV hasn't been added yet.
          e.preventDefault();
          try {
            const res = await fetch(contact.cv.href, { method: "HEAD", cache: "no-store" });
            const type = res.headers.get("content-type") ?? "";
            if (!res.ok || !type.includes("pdf")) throw new Error("missing");
            const a = document.createElement("a");
            a.href = contact.cv.href;
            a.download = "Sumayya-Fazal-Hussain-CV.pdf";
            document.body.appendChild(a);
            a.click();
            a.remove();
          } catch {
            setMissing(true);
          }
        }}
      />
      <p role="status" aria-live="polite" className="text-[0.92rem] text-muted">
        {missing ? "My CV will be available here soon. Email me and I'll send it right away." : ""}
      </p>
    </div>
  );
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-channel]", {
          y: 30,
          opacity: 0,
          duration: 1.2,
          stagger: 0.08,
          scrollTrigger: { trigger: "[data-channels]", start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  const links = [
    { label: "WhatsApp", value: contact.whatsapp.label, href: contact.whatsapp.href },
    { label: "LinkedIn", value: person.name, href: contact.linkedin.href },
    { label: "GitHub", value: "Sumayyafazalhussain", href: contact.github.href },
  ];

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="relative px-5 pb-28 pt-28 md:px-10 md:pb-40 md:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/4 mx-auto h-[60vh] max-w-[1200px] bg-[radial-gradient(closest-side,rgb(199_91_120/0.16),rgb(199_91_120/0.056)_45%,transparent)]" />
      <div className="relative mx-auto max-w-[1680px]">
        <SectionHeader index={7} label="Contact" />

        <RevealHeading
          id="contact-title"
          variant="scale"
          segments={contact.headline}
          className="mt-14 font-display text-[clamp(3.2rem,10.5vw,12.5rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ivory md:mt-20"
        />

        <Reveal shape="circle" duration={1.9} className="mt-20 grid gap-16 md:mt-32 lg:grid-cols-12 lg:gap-6">
          <div data-channels className="lg:col-span-5">
            <p data-channel className="eyebrow">Email</p>
            <div data-channel className="mt-4">
              <CopyEmail />
            </div>

            <ul className="mt-14 border-t border-line">
              {links.map((l) => (
                <li key={l.label} data-channel className="border-b border-line">
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-6 py-6 transition-colors duration-500 hover:text-rose"
                  >
                    <span className="eyebrow transition-colors duration-500 group-hover:text-rose">{l.label}</span>
                    <span className="flex items-center gap-3 text-lg text-ivory transition-colors duration-500 group-hover:text-rose">
                      <span className="link-underline">{l.value}</span>
                      <ArrowOut />
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>

            <div data-channel className="mt-12">
              <DownloadCV />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
