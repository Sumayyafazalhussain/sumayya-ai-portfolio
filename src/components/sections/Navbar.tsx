"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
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
      <m.header
        initial={false}
        animate={{ y: hidden && !open ? "-120%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[100]"
      >
        <nav aria-label="Primary" className="relative mx-auto mt-3 flex h-14 max-w-[1320px] items-center justify-between px-3 md:mt-4 md:px-8">
          <span className={`flex h-12 items-center rounded-full border px-1.5 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 ${scrolled || open ? "border-line bg-cream/90 shadow-[0_10px_30px_-18px_rgb(74_20_32/0.5)]" : "border-cream/15 bg-cream/95"}`}>
            <Logo />
          </span>

          <ul className="hidden h-12 items-center gap-0.5 rounded-full border border-line bg-cream/90 p-1 shadow-[0_10px_30px_-18px_rgb(74_20_32/0.5)] backdrop-blur-md lg:flex">
            {nav.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="relative">
                  {isActive && (
                    <m.span
                      layoutId="nav-active"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-wine"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    >
                    </m.span>
                  )}
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    aria-current={isActive ? "location" : undefined}
                    className={`group relative block rounded-full px-4 py-1.5 text-[0.86rem] transition-colors duration-300 ${
                      isActive ? "text-cream" : "text-ink hover:text-wine"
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
            <MagneticButton label={hireCta.label} href={hireCta.href} cursor="Hire" size="sm" tone="wine" className="ring-1 ring-cream/40 max-sm:hidden" />
            <button
              ref={burger}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-line bg-cream/95 backdrop-blur-md lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 top-0 h-[1.5px] w-full bg-wine transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "translate-y-[4.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] w-full bg-wine transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "-translate-y-[4.5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </m.header>

      <AnimatePresence>
        {open && (
          <m.div
            ref={menu}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="deep-surface on-deep fixed inset-0 z-[95] flex flex-col overflow-y-auto lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul className="relative mt-24 flex flex-1 flex-col justify-center gap-1 px-6">
              {nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden border-b border-cream/10">
                  <m.a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    className="group flex items-baseline gap-4 py-3"
                    initial={reduce ? false : { y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "110%" }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.2 + i * 0.05 }}
                  >
                    <span className="text-xs tabular-nums text-pink">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-[clamp(2.4rem,11vw,3.8rem)] leading-[1.05] text-cream transition-colors group-hover:text-pink">
                      {item.label}
                    </span>
                  </m.a>
                </li>
              ))}
            </ul>
            <m.div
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
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream-dim hover:border-pink hover:text-cream"
                    >
                      <SocialIcon id={s.id} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={hireCta.href}
                onClick={(e) => go(e, hireCta.href)}
                className="rounded-full bg-cream px-6 py-2.5 text-sm font-medium text-deep"
              >
                {hireCta.label}
              </a>
              <p className="eyebrow w-full">{person.location}</p>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
