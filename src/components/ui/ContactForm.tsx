"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { contactSchema, type ContactField } from "@/lib/contact-schema";
import { contact } from "@/data/site";

type Values = { name: string; email: string; projectType: string; message: string; consent: boolean; company: string };
type Errors = Partial<Record<ContactField, string>>;
type Status = "idle" | "loading" | "success" | "mailto" | "error";

const EMPTY: Values = { name: "", email: "", projectType: "", message: "", consent: false, company: "" };
const ORDER: ContactField[] = ["name", "email", "projectType", "message", "consent"];

function validate(values: Values): Errors {
  const r = contactSchema.safeParse(values);
  if (r.success) return {};
  const out: Errors = {};
  for (const issue of r.error.issues) {
    const k = issue.path[0] as ContactField;
    if (ORDER.includes(k) && !out[k]) out[k] = issue.message;
  }
  return out;
}

function mailtoHref(v: Values) {
  const subject = `New inquiry: ${v.projectType || "Project"} from ${v.name}`;
  const body = `${v.message}\n\n${v.name}\n${v.email}`;
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ContactForm() {
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [announce, setAnnounce] = useState("");

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      const n = Object.keys(errs).length;
      setAnnounce(`${n} ${n === 1 ? "field needs" : "fields need"} attention. ${errs[first]}`);
      form.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }

    setStatus("loading");
    setAnnounce("Sending your message…");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("success");
        setAnnounce("Thank you. Your message has been sent.");
        return;
      }
      if (data.fieldErrors) {
        const fe: Errors = {};
        for (const k of ORDER) if (data.fieldErrors[k]?.[0]) fe[k] = data.fieldErrors[k][0];
        setErrors(fe);
        setStatus("idle");
        setAnnounce("Please check the highlighted fields.");
        return;
      }
      if (data.fallback === "mailto") {
        setStatus("mailto");
        setAnnounce("Opening your email app with your message.");
        window.location.href = mailtoHref(values);
        return;
      }
      throw new Error("send failed");
    } catch {
      setStatus("error");
      setAnnounce("Something went wrong. You can email me directly instead.");
    }
  };

  const field =
    "peer w-full border-0 border-b border-line-strong bg-transparent px-0 pb-3 pt-2 text-base text-ink outline-none transition-colors duration-500 focus:border-wine focus:shadow-[0_1px_0_0_var(--color-wine)] focus-visible:outline-none aria-[invalid=true]:border-rose";
  const label = "block text-[0.78rem] font-medium uppercase tracking-[0.14em] text-muted";
  const err = (k: ContactField) =>
    errors[k] ? (
      <m.p
        id={id(`${k}-error`)}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 flex items-center gap-2 text-[0.9rem] font-medium text-rose"
      >
        <span aria-hidden className="h-1 w-1 rotate-45 bg-rose" />
        {errors[k]}
      </m.p>
    ) : null;
  const a11y = (k: ContactField) => ({
    id: id(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? id(`${k}-error`) : undefined,
  });

  return (
    <div className="relative">
      <p aria-live="polite" role="status" className="sr-only">
        {announce}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <m.div
            key="ok"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[420px] flex-col items-start justify-center"
          >
            <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
              <defs>
                <linearGradient id="okg" x1="0" x2="1">
                  <stop offset="0" stopColor="#D9A6A9" />
                  <stop offset="1" stopColor="#6B1F2E" />
                </linearGradient>
              </defs>
              <m.circle
                cx="32" cy="32" r="30" fill="none" stroke="var(--color-pink)" strokeWidth="1"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
              />
              <m.path
                d="M20 33 L28.5 41 L45 24" fill="none" stroke="url(#okg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <h3 className="mt-10 text-[clamp(2rem,3.4vw,3.2rem)] font-display leading-[1] text-wine">
              Thank you, <span className="italic text-rose">{values.name.split(" ")[0]}</span>.
            </h3>
            <p className="mt-5 max-w-[40ch] text-lg text-muted">Your message is on its way. I&apos;ll reply to {values.email} soon.</p>
          </m.div>
        ) : (
          <m.form
            key="form"
            ref={form}
            noValidate
            onSubmit={onSubmit}
            exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
            transition={{ duration: 0.5 }}
            className="grid gap-8"
            aria-describedby={id("required-note")}
          >
            <p id={id("required-note")} className="sr-only">
              All fields are required.
            </p>
            <div className="grid gap-8 md:grid-cols-2 md:gap-8">
              <div>
                <label htmlFor={id("name")} className={label}>Name</label>
                <input {...a11y("name")} name="name" autoComplete="name" required value={values.name} onChange={(e) => set("name", e.target.value)} className={field} />
                {err("name")}
              </div>
              <div>
                <label htmlFor={id("email")} className={label}>Email</label>
                <input {...a11y("email")} name="email" type="email" autoComplete="email" inputMode="email" required value={values.email} onChange={(e) => set("email", e.target.value)} className={field} />
                {err("email")}
              </div>
            </div>

            <div>
              <label htmlFor={id("projectType")} className={label}>Project type</label>
              <div className="relative">
                <select
                  {...a11y("projectType")}
                  name="projectType"
                  required
                  value={values.projectType}
                  onChange={(e) => set("projectType", e.target.value)}
                  className={`${field} appearance-none pr-10 ${values.projectType ? "" : "text-muted"}`}
                >
                  <option value="" disabled>Select one</option>
                  {contact.projectTypes.map((t) => (
                    <option key={t} value={t} className="bg-cream text-ink">{t}</option>
                  ))}
                </select>
                <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-muted">
                  <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </div>
              {err("projectType")}
            </div>

            <div>
              <label htmlFor={id("message")} className={label}>Message</label>
              <textarea {...a11y("message")} name="message" rows={5} required value={values.message} onChange={(e) => set("message", e.target.value)} className={`${field} resize-y`} />
              {err("message")}
            </div>

            {/* honeypot: hidden from people and assistive tech */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id("company")}>Company</label>
              <input id={id("company")} name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
            </div>

            <div>
              <label htmlFor={id("consent")} className="group/c relative flex cursor-pointer items-start gap-4">
                <input
                  {...a11y("consent")}
                  type="checkbox"
                  name="consent"
                  required
                  checked={values.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  className="peer mt-0.5 grid h-5 w-5 shrink-0 cursor-pointer appearance-none place-content-center rounded-[6px] border border-wine/50 bg-cream transition-colors duration-300 checked:border-wine checked:bg-wine aria-[invalid=true]:border-rose"
                />
                <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute mt-0.5 h-5 w-5 scale-50 p-0.5 text-cream opacity-0 transition-all duration-300 peer-checked:scale-100 peer-checked:opacity-100">
                  <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[0.98rem] leading-relaxed text-ink">{contact.consent}</span>
              </label>
              {err("consent")}
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="submit"
                disabled={status === "loading"}
                data-cursor="Send"
                className="group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full bg-wine pl-8 pr-2 text-[0.95rem] font-medium text-cream transition-[background-color,box-shadow] duration-500 hover:bg-deep hover:shadow-[0_14px_34px_-14px_rgb(107_31_46/0.7)] disabled:cursor-wait"
              >
                <span className="roll">
                  <span className="roll__inner">
                    <span>{status === "loading" ? "Sending…" : "Send message"}</span>
                    <span aria-hidden>{status === "loading" ? "Sending…" : "Send message"}</span>
                  </span>
                </span>
                <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-wine">
                  {status === "loading" ? (
                    <span className="h-4 w-4 animate-spin rounded-full border border-wine border-t-transparent" />
                  ) : (
                    <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5">
                      <path d="M2 8h12M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  )}
                </span>
              </button>
              {status === "mailto" && (
                <p className="text-muted">
                  Your email app should open now. If it doesn&apos;t,{" "}
                  <a className="link-underline font-medium text-wine" href={mailtoHref(values)}>
                    click here
                  </a>
                  .
                </p>
              )}
              {status === "error" && (
                <p className="text-muted">
                  Something went wrong.{" "}
                  <a className="link-underline font-medium text-wine" href={mailtoHref(values)}>
                    Email me directly
                  </a>
                  .
                </p>
              )}
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
