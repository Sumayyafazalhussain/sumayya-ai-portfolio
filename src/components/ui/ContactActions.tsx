"use client";

import { useRef, useState } from "react";
import { contact } from "@/data/site";
import { CheckIcon, CopyIcon, DownloadIcon, MailIcon, WhatsAppIcon } from "@/components/ui/Icons";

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

const row =
  "group flex w-full items-center gap-4 rounded-2xl border border-cream/15 px-4 py-3.5 text-left transition-[border-color,background-color] duration-300 hover:border-pink/70 hover:bg-cream/[0.06]";
const iconBox = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream/10 text-pink transition-colors duration-300 group-hover:bg-pink group-hover:text-deep";

/** Copy email (with success state), email, WhatsApp and a CV download that never links to a missing file. */
export default function ContactActions() {
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = async () => {
    await copyText(contact.email);
    setCopied(true);
    setNotice("Email address copied to clipboard.");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2400);
  };

  const downloadCv = async () => {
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
  };

  return (
    <div>
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
      <ul className="grid gap-2.5">
        <li>
          <button type="button" onClick={copy} data-cursor-hover className={row}>
            <span className={iconBox}>{copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.78rem] uppercase tracking-[0.14em] text-cream-dim">{copied ? "Copied" : "Copy email"}</span>
              <span className="block truncate text-[1.02rem] text-cream">{contact.email}</span>
            </span>
          </button>
        </li>
        <li>
          <a href={`mailto:${contact.email}`} data-cursor-hover className={row}>
            <span className={iconBox}>
              <MailIcon className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="block text-[0.78rem] uppercase tracking-[0.14em] text-cream-dim">Email</span>
              <span className="block text-[1.02rem] text-cream">Write to me</span>
            </span>
          </a>
        </li>
        <li>
          <a href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" data-cursor-hover className={row} aria-label={`WhatsApp ${contact.whatsapp.label} (opens in a new tab)`}>
            <span className={iconBox}>
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="block text-[0.78rem] uppercase tracking-[0.14em] text-cream-dim">WhatsApp</span>
              <span className="block text-[1.02rem] text-cream">{contact.whatsapp.label}</span>
            </span>
          </a>
        </li>
        <li>
          <button type="button" onClick={downloadCv} data-cursor-hover className={row}>
            <span className={iconBox}>
              <DownloadIcon className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="block text-[0.78rem] uppercase tracking-[0.14em] text-cream-dim">Résumé</span>
              <span className="block text-[1.02rem] text-cream">{contact.cv.label}</span>
            </span>
          </button>
        </li>
      </ul>
      {notice && !notice.startsWith("Email address") && notice !== "Downloading CV." && <p className="mt-3 text-[0.92rem] text-pink">{notice}</p>}
    </div>
  );
}
