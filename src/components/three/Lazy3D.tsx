"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { getMotionProfile, hasWebGL } from "@/lib/device";
import type { SceneVariant } from "./Scene3D";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

type Mode = "idle" | "static" | "live";

/**
 * 3D slot that never costs page-load time:
 *  - touch devices, narrow screens, reduced motion or no WebGL: the hero shows a pre-rendered image of the
 *    same objects (public/hero-objects.webp) with a gentle CSS float; three.js is never downloaded.
 *  - desktop: the live scene is loaded after the visitor's first interaction (mouse move, scroll, key),
 *    when the slot is near the viewport and the browser is idle. Rendering pauses whenever it's off-screen.
 */
export default function Lazy3D({ variant, className = "" }: { variant: SceneVariant; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState({ lowPower: true, reduced: false });

  useEffect(() => {
    const p = getMotionProfile();
    // phones / tablets / reduced motion get the static render; desktops get live 3D (fewer objects when low-power)
    const light = p.touch || p.reduced || window.innerWidth < 768;
    if (light) {
      if (variant === "hero") queueMicrotask(() => setMode("static"));
      return;
    }
    queueMicrotask(() => setProfile({ lowPower: p.lowPower, reduced: p.reduced }));

    let near = false;
    let engaged = false;
    let done = false;
    let idle = 0;
    const tryMount = () => {
      if (done || !near || !engaged) return;
      done = true;
      // probe WebGL only now (creating a context is not free), never during hydration
      if (!hasWebGL()) {
        if (variant === "hero") setMode("static");
        return;
      }
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => setMode("live"), { timeout: 1200 });
      else setMode("live");
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        setActive(e.isIntersecting);
        tryMount();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(ref.current!);

    const events = ["pointermove", "wheel", "scroll", "keydown", "touchstart"] as const;
    const engage = () => {
      engaged = true;
      events.forEach((ev) => window.removeEventListener(ev, engage));
      tryMount();
    };
    events.forEach((ev) => window.addEventListener(ev, engage, { passive: true }));

    return () => {
      io.disconnect();
      events.forEach((ev) => window.removeEventListener(ev, engage));
      if (idle) window.cancelIdleCallback?.(idle);
    };
  }, [variant]);

  return (
    <div ref={ref} aria-hidden className={`pointer-events-none ${className}`}>
      {mode === "static" && (
        <div className="hero-objects-float absolute inset-0">
          <Image src="/hero-objects.webp" alt="" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-contain" />
        </div>
      )}
      {mode === "live" && (
        <div
          className={`absolute inset-0 transition-[opacity,scale] duration-[1400ms] ease-[var(--ease-silk)] ${
            ready ? "scale-100 opacity-100" : "scale-[0.94] opacity-0"
          }`}
        >
          <Scene3D variant={variant} active={active} lowPower={profile.lowPower} reduced={profile.reduced} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
