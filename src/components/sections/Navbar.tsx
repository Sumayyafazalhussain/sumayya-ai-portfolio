"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { nav, hireCta, person, socials } from "@/data/site";
import { scrollState, scrollToTarget } from "@/lib/scroll";
import MagneticButton from "@/components/ui/MagneticButton";
import Logo from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/Icons";

/** the site-wide motion curve (expo out), same as --ease-silk in globals.css */
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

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
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="on-dark fixed inset-x-0 top-0 z-[100]"
      >
        {/* glass bar: transparent over the hero, Carbon + blur with a Graphite hairline once the page scrolls */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 border-b backdrop-blur-xl transition-[opacity,border-color] duration-[600ms] ease-[var(--ease-silk)] ${
            scrolled || open ? "border-graphite bg-carbon/75 opacity-100" : "border-transparent bg-carbon/0 opacity-0"
          }`}
        />
        <nav aria-label="Primary" className="nav-in relative mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-6 px-5 md:px-8">
          <Logo />

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
            {nav.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="relative">
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    aria-current={isActive ? "location" : undefined}
                    data-cursor-hover
                    className={`relative block px-3.5 py-2 font-heading text-[0.9375rem] font-medium tracking-[-0.01em] transition-colors duration-300 ${
                      isActive ? "text-pearl" : "text-pearl/80 hover:text-pearl"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <m.span
                        layoutId="nav-underline"
                        aria-hidden
                        className="absolute inset-x-3.5 -bottom-px h-px bg-flame"
                        transition={{ duration: 0.6, ease: EASE_OUT }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <MagneticButton label={hireCta.label} href={hireCta.href} size="sm" tone="flame" className="max-sm:hidden" />
            <button
              ref={burger}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-graphite bg-carbon/80 backdrop-blur-xl lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 top-0 h-[1.5px] w-full bg-pearl transition-transform duration-[600ms] ease-[var(--ease-silk)] ${
                    open ? "translate-y-[4.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] w-full bg-tangerine transition-transform duration-[600ms] ease-[var(--ease-silk)] ${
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
            className="surface-carbon on-dark fixed inset-0 z-[95] flex flex-col overflow-y-auto lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3, delay: reduce ? 0 : 0.1 } }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          >
            <p className="mono relative mt-24 px-6 text-tangerine">Menu</p>
            <ul className="relative flex flex-1 flex-col justify-center px-6">
              {nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden border-b border-pearl/10">
                  <m.a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    className="group block py-3"
                    initial={reduce ? false : { y: "105%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "105%", transition: { duration: 0.3, ease: EASE_OUT } }}
                    transition={{ duration: 0.6, ease: EASE_OUT, delay: reduce ? 0 : 0.08 + i * 0.05 }}
                  >
                    <span className="font-heading text-[clamp(2.4rem,11vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-pearl transition-colors group-hover:text-tangerine">
                      {item.label}
                    </span>

                  </m.a>
                </li>
              ))}
            </ul>
            <m.div
              className="relative flex flex-wrap items-center justify-between gap-4 px-6 py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.4, duration: 0.6 } }}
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
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/20 text-pearl-dim hover:border-tangerine hover:text-pearl"
                    >
                      <SocialIcon id={s.id} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={hireCta.href}
                onClick={(e) => go(e, hireCta.href)}
                className="inline-flex h-11 items-center rounded-full bg-flame px-6 font-heading text-[0.9375rem] font-bold text-carbon-2"
              >
                {hireCta.label}
              </a>
              <p className="mono w-full text-pearl-dim">{person.location}</p>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
