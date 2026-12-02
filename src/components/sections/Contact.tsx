"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { contact, socials, person } from "@/data/site";
import RevealHeading from "@/components/animations/RevealHeading";
import { CheckIcon, CopyIcon, DownloadIcon, MailIcon, SearchIcon, SocialIcon, WhatsAppIcon } from "@/components/ui/Icons";

// own chunk (keeps zod out of the initial bundle); still server-rendered
const ContactForm = dynamic(() => import("@/components/ui/ContactForm"));

type Action = {
  id: string;
  group: "Contact" | "Profiles" | "Files";
  label: string;
  detail: string;
  icon: ReactNode;
  run: () => void | Promise<void>;
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}

const open = (href: string) => {
  window.open(href, "_blank", "noopener,noreferrer");
};

/** copy-success reset timer (module scope: not render state) */
let copyTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * ⌘K-style command palette: a combobox that filters actions; ↑/↓ to move, Enter to run.
 * ⌘K / Ctrl+K anywhere on the page jumps here.
 */
function CommandPalette() {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");

  const actions: Action[] = useMemo(
    () => [
      {
        id: "copy",
        group: "Contact",
        label: "Copy email",
        detail: contact.email,
        icon: <CopyIcon className="h-4 w-4" />,
        run: async () => {
          await copyText(contact.email);
          setCopied(true);
          setNotice("Email address copied to clipboard.");
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => setCopied(false), 2400);
        },
      },
      {
        id: "mail",
        group: "Contact",
        label: "Send an email",
        detail: "opens your mail app",
        icon: <MailIcon className="h-4 w-4" />,
        run: () => {
          window.location.href = `mailto:${contact.email}`;
        },
      },
      {
        id: "whatsapp",
        group: "Contact",
        label: "WhatsApp",
        detail: contact.whatsapp.label,
        icon: <WhatsAppIcon className="h-4 w-4" />,
        run: () => open(contact.whatsapp.href),
      },
      ...socials.map<Action>((s) => ({
        id: s.id,
        group: "Profiles",
        label: s.label,
        detail: s.handle,
        icon: <SocialIcon id={s.id} className="h-4 w-4" />,
        run: () => open(s.href),
      })),
      {
        id: "cv",
        group: "Files",
        label: contact.cv.label,
        detail: "PDF",
        icon: <DownloadIcon className="h-4 w-4" />,
        run: async () => {
          // never navigate to a 404 if the CV hasn't been added yet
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
            setNotice("Downloading CV.");
          } catch {
            setNotice("The CV will be available here soon. Email me and I'll send it right away.");
          }
        },
      },
    ],
    [],
  );

  const filtered = actions.filter((a) => `${a.label} ${a.detail} ${a.group}`.toLowerCase().includes(query.trim().toLowerCase()));
  const safeActive = Math.min(active, Math.max(0, filtered.length - 1));

  // ⌘K / Ctrl+K focuses the palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const el = input.current;
        if (!el) return;
        el.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
        el.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const optId = (i: number) => `${uid}-opt-${i}`;
  let lastGroup = "";

  return (
    <div className="glass edge-light overflow-hidden rounded-[20px]">
      <div className="flex h-14 items-center gap-3 border-b border-line px-4">
        <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
        <label htmlFor={`${uid}-input`} className="sr-only">
          Search contact actions
        </label>
        <input
          ref={input}
          id={`${uid}-input`}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${uid}-list`}
          aria-activedescendant={filtered.length ? optId(safeActive) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder="Type a command or search…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((safeActive + 1) % Math.max(1, filtered.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((safeActive - 1 + filtered.length) % Math.max(1, filtered.length));
            } else if (e.key === "Enter" && filtered[safeActive]) {
              e.preventDefault();
              filtered[safeActive].run();
            } else if (e.key === "Escape") {
              setQuery("");
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-[0.95rem] text-fg outline-none placeholder:text-dim focus-visible:outline-none"
        />
        <kbd className="mono rounded-md border border-line px-1.5 py-0.5 text-[0.66rem] text-muted">⌘K</kbd>
      </div>

      <ul id={`${uid}-list`} role="listbox" aria-label="Contact actions" className="max-h-[460px] overflow-y-auto p-2 lg:max-h-none" data-lenis-prevent>
        {filtered.length === 0 && <li className="px-3 py-8 text-center text-[0.9rem] text-muted">No matching actions.</li>}
        {filtered.map((a, i) => {
          const header = a.group !== lastGroup;
          lastGroup = a.group;
          const on = i === safeActive;
          const isCopy = a.id === "copy" && copied;
          return (
            <li key={a.id} role="presentation">
              {header && (
                <p aria-hidden className="label px-3 pb-1.5 pt-3 !text-[0.62rem] first:pt-1">
                  {a.group}
                </p>
              )}
              <div
                id={optId(i)}
                role="option"
                aria-selected={on}
                onPointerMove={() => setActive(i)}
                onClick={() => a.run()}
                data-cursor-hover
                className={`relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 ${
                  on ? "bg-surface-2" : ""
                }`}
              >
                {on && <span aria-hidden className="bg-accent absolute inset-y-2.5 left-0 w-[2px] rounded-full" />}
                <span
                  aria-hidden
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 ${
                    isCopy ? "border-orchid/60 text-orchid" : on ? "border-line-strong text-fg" : "border-line text-muted"
                  }`}
                >
                  {isCopy ? <CheckIcon className="check-pop h-4 w-4" /> : a.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.92rem] text-fg">{isCopy ? "Copied to clipboard" : a.label}</span>
                  <span className="mono block truncate text-[0.7rem] text-muted">{a.detail}</span>
                </span>
                <span aria-hidden className={`mono text-[0.7rem] text-muted transition-opacity ${on ? "opacity-100" : "opacity-0"}`}>
                  ↵
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 mono text-[0.64rem] text-dim">
        <span>↑↓ navigate · ↵ run</span>
        <span>{person.location}</span>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
      {notice && !notice.startsWith("Email") && !notice.startsWith("Downloading") && (
        <p className="border-t border-line px-4 py-3 text-[0.85rem] text-muted">{notice}</p>
      )}
    </div>
  );
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-rise]", {
          y: 50,
          opacity: 0,
          duration: 1.3,
          stagger: 0.1,
          scrollTrigger: { trigger: "[data-contact-grid]", start: "top 82%", once: true },
        });
      });
    },
    { scope: root },
  );

  const accentAt = contact.headline.lastIndexOf(contact.headlineAccent);

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden px-5 py-28 md:px-8 md:py-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[60%] w-[90%] -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_0%,rgb(183_148_246/0.1),transparent)]" />
      <div className="relative mx-auto max-w-[1440px]">
        <p className="label flex items-center gap-3">
          <span className="text-fg">07</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          <span>Contact</span>
        </p>
        <RevealHeading
          id="contact-title"
          segments={[
            { text: contact.headline.slice(0, accentAt) },
            { text: contact.headlineAccent, accent: true },
          ]}
          className="mt-6 max-w-[14ch] text-[clamp(2.9rem,8vw,7.5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-fg"
        />

        <div data-contact-grid className="mt-16 grid gap-6 md:mt-24 lg:grid-cols-12 lg:gap-8">
          <div data-rise className="lg:col-span-5">
            <p className="mb-4 text-[1.02rem] text-muted">Pick a channel, or press ⌘K anywhere.</p>
            <CommandPalette />
          </div>
          <div data-rise className="glass rounded-[20px] p-6 md:p-10 lg:col-span-7">
            <p className="label">new inquiry</p>
            <p className="mt-3 text-[1.35rem] font-semibold tracking-[-0.03em] text-fg">Tell me about your project.</p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
