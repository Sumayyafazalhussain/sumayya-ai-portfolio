"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { getMotionProfile, hasWebGL } from "@/lib/device";
import { scrollState } from "@/lib/scroll";
import type { MugMotion } from "./MugScene";

const MugScene = dynamic(() => import("./MugScene"), { ssr: false });

/** The sections the mug rests in, in scroll order. Each has an empty `[data-mug-spot]` box reserved for it. */
const ORDER = ["about-stats", "services", "experience", "projects", "contact"];
/** Size of the fixed canvas box; it is scaled to each spot. */
const BOX = 220;

type Spot = { x: number; y: number; size: number };
type Pose = { x: number; y: number; scale: number; opacity: number; rotY: number; tilt: number };

/** Document position of an element, ignoring transforms (parallax, wipes) so spots don't drift while measuring. */
function docRect(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function measure(): Spot[] {
  const out: Spot[] = [];
  for (const id of ORDER) {
    const el = document.querySelector<HTMLElement>(`[data-mug-spot="${id}"]`);
    if (!el || !el.offsetParent) continue; // hidden at this width
    const r = docRect(el);
    const size = Math.min(r.w, r.h, 200);
    if (size < 110) continue; // too tight here: skip the spot rather than crowd the content
    out.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, size });
  }
  return out;
}

/**
 * Where the mug is for a given scroll position. While a spot is on screen the mug sits exactly in it and moves
 * with the page, so it can never cover content. Between spots it lifts out of one (rising faster than the page,
 * turning and fading) and glides up into the next, from below, with the opposite turn: the transit happens inside
 * the empty spot boxes and the few pixels around them, and it is nearly transparent while it moves.
 */
function poseAt(spots: Spot[], s: number, vh: number, ease: { in: (t: number) => number; out: (t: number) => number; settle: (t: number) => number }): Pose | null {
  if (!spots.length) return null;
  const D = vh * 0.3;
  const arrive = (sp: Spot) => sp.y - vh * 0.62; // spot centre at 62% of the viewport: settled
  const leave = (sp: Spot) => sp.y - vh * 0.22; // spot centre at 22%: starts to lift away
  const spin = s * 0.0011; // a slow turn tied to scroll

  for (let i = 0; i < spots.length; i++) {
    const sp = spots[i];
    const next = spots[i + 1];
    const a = arrive(sp);
    const l = next ? leave(sp) : Infinity; // the last spot keeps the mug
    // room for the hand-over between this spot and the next
    const gap = next ? arrive(next) - l : Infinity;
    const d = Math.max(1, Math.min(D, gap / 2));
    const inD = i === 0 ? D : Math.max(1, Math.min(D, (a - leave(spots[i - 1])) / 2));

    if (s < a - inD) {
      if (i === 0) return null; // before About: not shown yet
      continue;
    }
    const base = { x: sp.x, y: sp.y - s, scale: sp.size / BOX };
    if (s < a) {
      // arriving: glides up into the spot
      const raw = (s - (a - inD)) / inD;
      const t = ease.out(raw);
      const land = ease.settle(raw); // overshoots a hair, then settles: a tiny bounce as it lands
      const prevX = i > 0 ? spots[i - 1].x : sp.x;
      return {
        x: prevX + (sp.x - prevX) * t,
        y: base.y + (1 - land) * vh * 0.3,
        scale: base.scale * (0.82 + 0.18 * t),
        opacity: t * t,
        rotY: spin - (1 - t) * 1.6,
        tilt: (1 - t) * -0.18,
      };
    }
    if (s <= l) return { ...base, opacity: 1, rotY: spin, tilt: 0 };
    if (s < l + d) {
      // leaving: lifts out of the spot, faster than the page
      const t = ease.in((s - l) / d);
      return {
        x: base.x,
        y: base.y - t * vh * 0.3,
        scale: base.scale * (1 - 0.18 * t),
        opacity: (1 - t) * (1 - t),
        rotY: spin + t * 1.6,
        tilt: t * 0.18,
      };
    }
  }
  return null;
}

/**
 * The travelling coffee mug. One fixed, small canvas, positioned by a GSAP ScrollTrigger: it appears in About,
 * then rests in Services, Experience, Projects and Contact, each time inside an empty box reserved for it.
 *  - desktop only (fine pointer, ≥1024px, WebGL), loaded after the first interaction when the browser is idle
 *  - rendering stops whenever the mug is off screen, fully faded, or the tab is hidden
 *  - phones, tablets and reduced motion keep the static SVG mug in About (MugStatic) and never load three.js
 */
export default function MugTraveller() {
  const box = useRef<HTMLDivElement>(null);
  const motion = useRef<MugMotion>({ rotY: 0, tilt: 0 });
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(false);

  // gate: desktop, no reduced motion, after first interaction
  useEffect(() => {
    const p = getMotionProfile();
    if (p.touch || p.reduced || window.innerWidth < 1024) return;
    let idle = 0;
    const events = ["pointermove", "wheel", "scroll", "keydown"] as const;
    const engage = () => {
      events.forEach((ev) => window.removeEventListener(ev, engage));
      if (!hasWebGL()) return;
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => setLive(true), { timeout: 2000 });
      else setLive(true);
    };
    events.forEach((ev) => window.addEventListener(ev, engage, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, engage));
      if (idle) window.cancelIdleCallback?.(idle);
    };
  }, []);

  // scroll choreography
  useEffect(() => {
    if (!live) return;
    let dead = false;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (dead || !box.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const el = box.current;
      const ease = { in: gsap.parseEase("power3.in"), out: gsap.parseEase("power3.out"), settle: gsap.parseEase("back.out(1.3)") };
      let spots = measure();
      let shown = false;

      const setShown = (v: boolean) => {
        const on = v && !document.hidden;
        if (on === shown) return;
        shown = on;
        setActive(on);
      };

      const render = () => {
        const vh = window.innerHeight;
        const pose = poseAt(spots, window.scrollY, vh, ease);
        if (!pose || pose.opacity < 0.01) {
          gsap.set(el, { autoAlpha: 0 });
          setShown(false);
          return;
        }
        const half = (BOX * pose.scale) / 2;
        const onScreen = pose.y + half > 0 && pose.y - half < vh;
        gsap.set(el, { x: pose.x - BOX / 2, y: pose.y - BOX / 2, scale: pose.scale, autoAlpha: pose.opacity });
        motion.current.rotY = pose.rotY;
        motion.current.tilt = pose.tilt;
        setShown(onScreen);
      };

      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: render,
        onRefresh: () => {
          spots = measure();
          render();
        },
      });
      // layout shifts that don't fire a resize (fonts, images, sections growing): re-measure, debounced
      let timer = 0;
      const ro = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          spots = measure();
          render();
        }, 150);
      });
      ro.observe(document.body);
      // with Lenis, also position in the same frame Lenis moves the page, so a resting mug never lags its spot
      const offLenis = scrollState.lenis?.on("scroll", render);
      const onVis = () => render();
      document.addEventListener("visibilitychange", onVis);
      render();

      cleanup = () => {
        st.kill();
        offLenis?.();
        ro.disconnect();
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", onVis);
      };
    });
    return () => {
      dead = true;
      cleanup();
    };
  }, [live]);

  if (!live) return null;
  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none invisible fixed left-0 top-0 z-[40] opacity-0"
      style={{ width: BOX, height: BOX, transformOrigin: "50% 50%" }}
    >
      <MugScene motion={motion} active={active} onReady={() => document.documentElement.classList.add("mug3d")} />
    </div>
  );
}
