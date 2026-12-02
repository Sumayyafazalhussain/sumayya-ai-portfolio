"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";
import { getMotionProfile } from "@/lib/device";
import { attribute, createProgramAsync, getGL, PALETTE, sampleText, uniforms } from "@/lib/gl";
import { person } from "@/data/site";

const VS = /* glsl */ `
precision highp float;
attribute vec2 a_target;
attribute vec4 a_seed;   // x: angle, y: radius/speed, z: delay, w: size
uniform float u_assemble;
uniform float u_explode;
uniform float u_time;
uniform vec2 u_scale;    // monogram half-size in clip space (x,y)
uniform float u_dpr;
varying float v_alpha;
varying float v_mix;

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

void main(){
  float delay = a_seed.z * 0.45;
  float p = clamp((u_assemble - delay) / 0.55, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - p, 4.0);

  // start: a wide spiral galaxy around the centre
  float ang = a_seed.x * 6.2831853;
  vec2 start = vec2(cos(ang), sin(ang)) * (1.6 + a_seed.y * 2.6);
  vec2 pos = mix(start, a_target, e);
  pos = rot((1.0 - e) * (2.4 + a_seed.y * 2.0)) * pos;

  // settled shimmer
  pos += vec2(sin(u_time * 2.1 + a_seed.x * 40.0), cos(u_time * 1.7 + a_seed.y * 30.0)) * 0.006 * e;

  // explosion: outward with a swirl
  float ex = u_explode;
  vec2 dir = normalize(a_target + vec2(cos(ang), sin(ang)) * 0.35);
  pos += dir * (ex * ex) * (1.4 + a_seed.y * 3.2);
  pos = rot(ex * (a_seed.x - 0.5) * 1.6) * pos;

  gl_Position = vec4(pos * u_scale, 0.0, 1.0);
  gl_PointSize = (1.2 + a_seed.w * 2.4) * u_dpr * (1.0 + ex * 1.8);
  v_alpha = mix(0.25, 1.0, e) * (1.0 - smoothstep(0.35, 1.0, ex));
  v_mix = a_seed.w;
}
`;

const FS = /* glsl */ `
precision mediump float;
uniform vec3 u_rose;
uniform vec3 u_gold;
uniform vec3 u_glow;
varying float v_alpha;
varying float v_mix;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * v_alpha;
  vec3 col = v_mix > 0.72 ? u_gold : mix(u_glow, u_rose, smoothstep(0.0, 0.72, v_mix));
  gl_FragColor = vec4(col * a, a);
}
`;

/** Particle monogram preloader. Skipped on repeat visits within a session and with reduced motion. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    (window as unknown as { __sfReady: boolean }).__sfReady = true;

    if (html.hasAttribute("data-preloaded") || !html.classList.contains("js-anim")) {
      markIntroDone();
      queueMicrotask(() => setGone(true));
      return;
    }

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    html.style.overflow = "hidden";

    const profile = getMotionProfile();
    const cv = canvas.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let disposed = false;
    let raf = 0;
    let render: ((t: number) => void) | null = null;
    const state = { assemble: 0, explode: 0, count: 0 };

    const gl = getGL(cv, { antialias: false });
    const setup = async () => {
      if (!gl) return;
      const family = getComputedStyle(html).getPropertyValue("--font-bricolage").trim() || "sans-serif";
      const fontStr = `800 {size} ${family}`;
      try {
        await Promise.race([
          document.fonts.load(fontStr.replace("{size}", "200px")),
          new Promise((r) => setTimeout(r, 500)),
        ]);
      } catch {}
      if (disposed) return;

      const count = profile.lowPower ? 2200 : 5200;
      const { points, aspect } = sampleText(person.monogram, fontStr, count);
      const seeds = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        seeds[i * 4] = Math.random();
        seeds[i * 4 + 1] = Math.random();
        // particles nearer the centre land first
        seeds[i * 4 + 2] = Math.min(1, Math.hypot(points[i * 2], points[i * 2 + 1]) * 0.6 + Math.random() * 0.4);
        seeds[i * 4 + 3] = Math.pow(Math.random(), 2.2);
      }

      const prog = await createProgramAsync(gl, VS, FS);
      if (disposed) return;
      gl.useProgram(prog);
      attribute(gl, prog, "a_target", points, 2);
      attribute(gl, prog, "a_seed", seeds, 4);
      const u = uniforms(gl, prog, ["u_assemble", "u_explode", "u_time", "u_scale", "u_dpr", "u_rose", "u_gold", "u_glow"]);
      gl.uniform3fv(u.u_rose, PALETTE.rose);
      gl.uniform3fv(u.u_gold, PALETTE.gold);
      gl.uniform3fv(u.u_glow, PALETTE.glow);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      const resize = () => {
        cv.width = Math.round(window.innerWidth * dpr);
        cv.height = Math.round(window.innerHeight * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        // monogram width ≈ 34vw on desktop, 62vw on phones
        const halfW = Math.min(vw < 768 ? 0.62 : 0.34, (0.42 * vh * aspect) / vw);
        gl.uniform2f(u.u_scale, halfW, (halfW * vw) / vh);
      };
      resize();
      window.addEventListener("resize", resize);

      render = (t: number) => {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(u.u_assemble, state.assemble);
        gl.uniform1f(u.u_explode, state.explode);
        gl.uniform1f(u.u_time, t);
        gl.uniform1f(u.u_dpr, dpr);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      const loop = (ms: number) => {
        render?.(ms / 1000);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => window.removeEventListener("resize", resize);
    };

    let cleanupGL: (() => void) | undefined;
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({ paused: true });
    tl.to(state, { assemble: 1, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(
        state,
        {
          count: 100,
          duration: 1.5,
          ease: "power2.inOut",
          onUpdate: () => {
            if (counter.current) counter.current.textContent = String(Math.round(state.count)).padStart(3, "0");
          },
        },
        0,
      )
      .to(q("[data-pl-line]"), { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(state, { explode: 1, duration: 1.0, ease: "power2.in" }, 1.6)
      .to(q("[data-pl-meta]"), { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" }, 1.55)
      .add(() => {
        html.style.overflow = "";
        markIntroDone();
      }, 1.7)
      .to(q("[data-pl-top]"), { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 1.6)
      .to(q("[data-pl-bottom]"), { yPercent: 100, duration: 0.85, ease: "expo.inOut" }, 1.6)
      .to(cv, { opacity: 0, duration: 0.45 }, 1.95)
      .add(() => {
        try {
          sessionStorage.setItem("sf-preloaded", "1");
        } catch {}
        setGone(true);
      }, 2.45);

    setup()
      .then((c) => {
        cleanupGL = c;
        if (!disposed) tl.play();
      })
      .catch(() => {
        if (!disposed) tl.play();
      });

    return () => {
      disposed = true;
      tl.kill();
      cancelAnimationFrame(raf);
      cleanupGL?.();
      html.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="preloader fixed inset-0 z-[150]" aria-hidden>
      <div data-pl-top className="absolute inset-x-0 top-0 h-[50.5%] bg-bg">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gold/20" />
      </div>
      <div data-pl-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-bg" />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div data-pl-meta className="absolute inset-x-5 bottom-6 flex items-end justify-between gap-6 md:inset-x-10 md:bottom-10">
        <div className="relative mb-4 h-px flex-1 overflow-hidden bg-line">
          <span data-pl-line className="absolute inset-0 origin-left scale-x-0 bg-gold" />
        </div>
        <span
          ref={counter}
          className="font-serif text-[clamp(3.5rem,9vw,8rem)] italic leading-[0.8] tabular-nums text-ivory"
        >
          000
        </span>
      </div>
    </div>
  );
}
