"use client";

import { useRef, useState } from "react";
import { contact } from "@/data/site";
import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from "@/components/ui/Icons";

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
  "card card-lift group flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left";
const iconBox = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pearl/[0.08] text-tangerine transition-colors duration-500 group-hover:bg-tangerine group-hover:text-carbon-2";

/** Copy email (with success state), email and the CV download (public/cv.pdf). */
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
              <span className="mono block text-pearl-dim">{copied ? "Copied" : "Copy email"}</span>
              <span className="block truncate text-[1.0625rem] font-heading font-semibold tracking-[-0.02em] text-pearl">{contact.email}</span>
            </span>
          </button>
        </li>
        <li>
          <a href={`mailto:${contact.email}`} data-cursor-hover className={row}>
            <span className={iconBox}>
              <MailIcon className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="mono block text-pearl-dim">Email</span>
              <span className="block text-[1.0625rem] font-heading font-semibold tracking-[-0.02em] text-pearl">Write to me</span>
            </span>
          </a>
        </li>
        <li>
          <a href={contact.cv.href} download={contact.cv.fileName} data-cursor-hover className={row}>
            <span className={iconBox}>
              <DownloadIcon className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="mono block text-pearl-dim">Résumé · PDF</span>
              <span className="block text-[1.0625rem] font-heading font-semibold tracking-[-0.02em] text-pearl">{contact.cv.label}</span>
            </span>
          </a>
        </li>
      </ul>
    </div>
  );
}
