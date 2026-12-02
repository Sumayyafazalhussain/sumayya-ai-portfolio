"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { nav, hireCta, person } from "@/data/site";
import { scrollState, scrollToTarget } from "@/lib/scroll";
import MagneticButton from "@/components/ui/MagneticButton";

const ParticleLogo = dynamic(() => import("@/components/three/ParticleLogo"), {
  ssr: false,
  loading: () => (
    <span className="inline-flex h-10 w-14 items-center justify-center font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.06em] text-gold">
      {person.monogram}
    </span>
  ),
});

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

  // active-section tracking
  useEffect(() => {
    const ids = nav.map((n) => n.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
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

  // mobile menu: lock scroll, Escape closes, keep focus inside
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
    setTimeout(() => menu.current?.querySelector<HTMLElement>("a")?.focus(), 350);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      scrollState.lenis?.start();
    };
  }, [open, close]);

  const go = (e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    const wasOpen = open;
    if (wasOpen) setOpen(false);
    setTimeout(() => {
      scrollToTarget(hash);
      history.replaceState(null, "", hash);
    }, wasOpen ? 450 : 0);
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[100]"
      >
        <div
          className={`absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-700 ${
            scrolled && !open
              ? "border-line/70 bg-bg/72 backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        />
        <nav aria-label="Primary" className="relative mx-auto flex h-20 max-w-[1680px] items-center justify-between px-5 md:px-10">
          <a
            href="#top"
            onClick={(e) => go(e, "#top")}
            className="relative -ml-2 rounded-lg p-1"
            data-cursor-magnet
          >
            <span className="sr-only">{person.name}, back to top</span>
            <ParticleLogo />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, `#${item.id}`)}
                  aria-current={active === item.id ? "true" : undefined}
                  className={`group relative block rounded-full px-4 py-2 text-[0.92rem] transition-colors duration-500 ${
                    active === item.id ? "text-ivory" : "text-muted hover:text-ivory"
                  }`}
                >
                  <span className="roll">
                    <span className="roll__inner">
                      <span>{item.label}</span>
                      <span aria-hidden>{item.label}</span>
                    </span>
                  </span>
                  {active === item.id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute -bottom-0.5 left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-gold"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <MagneticButton
              label={hireCta.label}
              href={hireCta.href}
              cursor="Hire"
              className="!h-11 !px-6 text-sm max-sm:hidden"
            />
            <button
              ref={burger}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 top-0 h-px w-full bg-ivory transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "translate-y-1.5 rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-px w-full bg-ivory transition-transform duration-500 ease-[var(--ease-curtain)] ${
                    open ? "-translate-y-[5px] -rotate-45" : ""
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
            className="fixed inset-0 z-[95] flex flex-col bg-surface lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 42px) 40px)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 42px) 40px)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 42px) 40px)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div aria-hidden className="pointer-events-none absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] bg-[radial-gradient(closest-side,rgb(199_91_120/0.22),rgb(199_91_120/0.077)_45%,transparent)]" />
            <ul className="relative mt-28 flex flex-1 flex-col justify-center gap-1 px-6">
              {nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden">
                  <motion.a
                    href={`#${item.id}`}
                    onClick={(e) => go(e, `#${item.id}`)}
                    className="group flex items-baseline gap-4 py-1.5"
                    initial={reduce ? false : { y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "110%" }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.25 + i * 0.06 }}
                  >
                    <span className="font-serif text-lg italic text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-[clamp(2.6rem,11vw,4.5rem)] font-bold leading-[1] tracking-[-0.045em] text-ivory transition-colors group-hover:text-rose">
                      {item.label}
                    </span>
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="relative flex items-center justify-between border-t border-line px-6 py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <span className="eyebrow">{person.location}</span>
              <a
                href={hireCta.href}
                onClick={(e) => go(e, hireCta.href)}
                className="rounded-full bg-rose px-6 py-3 text-sm font-medium text-bg"
              >
                {hireCta.label}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
