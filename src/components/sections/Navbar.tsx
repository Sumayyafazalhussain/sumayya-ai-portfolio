"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { nav, hireCta, person, socials } from "@/data/site";
import { scrollState, scrollToTarget } from "@/lib/scroll";
import MagneticButton from "@/components/ui/MagneticButton";
import Logo from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/Icons";

const EASE = [0.76, 0, 0.24, 1] as const;

export default function Navbar() {
  const [active, setActive] = useState<string>("");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // hide on scroll down, reveal on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) > 4) {
        setHidden(delta > 0 && y > 160);
        last = y;
      }
      setScrolled(y > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // active-section indicator
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const top = () => window.scrollY < window.innerHeight * 0.4 && setActive("");
    window.addEventListener("scroll", top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", top);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => burger.current?.focus());
  }, []);

  // mobile menu: lock scroll, Escape closes, focus stays inside
  useEffect(() => {
    if (!open) return;
    scrollState.lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key === "Tab" && menu.current) {
        const f = menu.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0];
        const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => menu.current?.querySelector<HTMLElement>("a")?.focus(), 350);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      scrollState.lenis?.start();
    };
  }, [open, close]);

  const go = (e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    const wasOpen = open;
    if (wasOpen) setOpen(false);
    setTimeout(
      () => {
        scrollToTarget(hash);
        history.replaceState(null, "", hash);
        const el = document.querySelector<HTMLElement>(hash);
        if (el) {
          if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
          el.focus({ preventScroll: true });
        }
      },
      wasOpen ? 450 : 0,
    );
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !open ? "-120%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[100]"
      >
        <div
          aria-hidden
          className={`absolute inset-0 border-b transition-[background-color,border-color,opacity] duration-700 ${
            scrolled && !open ? "border-line/80 bg-bg/80 backdrop-blur-md" : "border-transparent bg-transparent"
          }`}
        />
        <nav aria-label="Primary" className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-[4.5rem] md:px-8">
          <Logo className="-ml-1 px-1 py-1" />

          <ul className="glass hidden items-center gap-0.5 rounded-full p-1 lg:flex">
            {nav.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="relative">
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-surface-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.07)]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    >
                      <span className="bg-accent absolute -bottom-px left-1/2 h-px w-6 -translate-x-1/2" />
                    </motion.span>
                  )}
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    aria-current={isActive ? "location" : undefined}
                    className={`group relative block rounded-full px-4 py-1.5 text-[0.86rem] transition-colors duration-300 ${
                      isActive ? "text-fg" : "text-muted hover:text-fg"
                    }`}
                  >
                    <span className="roll">
                      <span className="roll__inner">
                        <span>{item.label}</span>
                        <span aria-hidden>{item.label}</span>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <MagneticButton label={hireCta.label} href={hireCta.href} cursor="Hire" size="sm" className="max-sm:hidden" />
            <button
              ref={burger}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="glass relative flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 top-0 h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "translate-y-[4.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "-translate-y-[4.5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[95] flex flex-col overflow-y-auto bg-bg lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div aria-hidden className="backdrop" />
            <ul className="relative mt-24 flex flex-1 flex-col justify-center gap-1 px-6">
              {nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden border-b border-line">
                  <motion.a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    className="group flex items-baseline gap-4 py-3"
                    initial={reduce ? false : { y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "110%" }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.2 + i * 0.05 }}
                  >
                    <span className="mono text-xs text-dim">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-fg transition-colors group-hover:text-orchid">
                      {item.label}
                    </span>
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="relative flex flex-wrap items-center justify-between gap-4 px-6 py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <ul className="flex gap-2">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="glass flex h-10 w-10 items-center justify-center rounded-full text-muted hover:text-fg"
                    >
                      <SocialIcon id={s.id} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={hireCta.href}
                onClick={(e) => go(e, hireCta.href)}
                className="rounded-full bg-fg px-6 py-2.5 text-sm font-medium text-bg"
              >
                {hireCta.label}
              </a>
              <p className="label w-full">{person.location}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
