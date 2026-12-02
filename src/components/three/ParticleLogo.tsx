"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { getMotionProfile } from "@/lib/device";
import { attribute, createProgramAsync, getGL, PALETTE, sampleText, uniforms } from "@/lib/gl";
import { scrollState } from "@/lib/scroll";
import { person } from "@/data/site";

const VS = /* glsl */ `
precision highp float;
attribute vec2 a_target;
attribute vec4 a_seed;
uniform float u_time;
uniform float u_disperse;
uniform float u_vel;
uniform vec2 u_scale;
uniform float u_dpr;
varying float v_heat;
varying float v_seed;
// Analytic curl of a sum-of-sines stream function: divergence-free, smoke-like, and
// a handful of ALU ops instead of dozens of noise lookups (fast to compile and run).
vec2 curl(vec2 p, float t){
  vec2 v = vec2(0.0);
  vec2 k1 = vec2(1.7, 2.3);  float a1 = dot(k1, p) + t * 0.9;
  vec2 k2 = vec2(-2.9, 1.3); float a2 = dot(k2, p) - t * 1.3 + 1.7;
  vec2 k3 = vec2(3.7, -4.1); float a3 = dot(k3, p) + t * 1.7 + 4.1;
  vec2 k4 = vec2(-6.3, -5.2); float a4 = dot(k4, p) - t * 2.1 + 2.3;
  v += cos(a1) * vec2(k1.y, -k1.x) * 0.55;
  v += cos(a2) * vec2(k2.y, -k2.x) * 0.35;
  v += cos(a3) * vec2(k3.y, -k3.x) * 0.16;
  v += cos(a4) * vec2(k4.y, -k4.x) * 0.08;
  return v * 0.32;
}
void main(){
  vec2 p = a_target;
  float d = u_disperse * (0.55 + a_seed.y * 0.9);
  vec2 c = curl(a_target * 1.2 + a_seed.xy * 0.6, u_time * 0.35 + a_seed.x * 6.0);
  p += c * d * 0.95;
  p.y += d * d * (0.25 + a_seed.z * 0.6);          // dust lifts as it scatters
  p += vec2(sin(u_time * 1.3 + a_seed.x * 50.0), cos(u_time * 1.1 + a_seed.z * 40.0)) * 0.008;
  // scroll velocity: vertical smear + slight shear, varied per particle
  p.y += u_vel * (0.15 + a_seed.w * 0.85) * 0.05;
  p.x += u_vel * a_target.y * 0.025;
  gl_Position = vec4(p * u_scale, 0.0, 1.0);
  gl_PointSize = (1.0 + a_seed.w * 1.3 + d * 1.8) * u_dpr;
  v_heat = clamp(d * 1.4 + abs(u_vel) * 0.06, 0.0, 1.0);
  v_seed = a_seed.x;
}
`;

const FS = /* glsl */ `
precision mediump float;
uniform vec3 u_gold;
uniform vec3 u_rose;
uniform vec3 u_glow;
varying float v_heat;
varying float v_seed;
void main(){
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, r);
  vec3 dust = mix(u_glow, u_rose, v_seed);
  vec3 col = mix(u_gold, dust, v_heat);
  a *= mix(1.0, 0.75, v_heat);
  gl_FragColor = vec4(col * a, a);
}
`;

/** GPU particle "SF" monogram for the navbar. Falls back to a typeset monogram. */
export default function ParticleLogo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hit = useRef<HTMLSpanElement>(null);
  const [fallback, setFallback] = useState(true);

  useEffect(() => {
    const profile = getMotionProfile();
    if (profile.reduced) return;
    const cv = canvas.current!;
    const gl = getGL(cv);
    if (!gl) return;

    let disposed = false;
    let raf = 0;
    const html = document.documentElement;
    const state = { disperse: 0, vel: 0 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const listeners: (() => void)[] = [];

    (async () => {
      const family = getComputedStyle(html).getPropertyValue("--font-bricolage").trim() || "sans-serif";
      const fontStr = `800 {size} ${family}`;
      try {
        await document.fonts.load(fontStr.replace("{size}", "120px"));
      } catch {}
      if (disposed) return;

      const count = profile.lowPower ? 650 : 1500;
      const { points } = sampleText(person.monogram, fontStr, count, 220);
      const seeds = new Float32Array(count * 4).map(() => Math.random());
      let prog: WebGLProgram;
      try {
        prog = await createProgramAsync(gl, VS, FS);
      } catch {
        return;
      }
      if (disposed) return;
      gl.useProgram(prog);
      attribute(gl, prog, "a_target", points, 2);
      attribute(gl, prog, "a_seed", seeds, 4);
      const u = uniforms(gl, prog, ["u_time", "u_disperse", "u_vel", "u_scale", "u_dpr", "u_gold", "u_rose", "u_glow"]);
      gl.uniform3fv(u.u_gold, PALETTE.gold);
      gl.uniform3fv(u.u_rose, PALETTE.rose);
      gl.uniform3fv(u.u_glow, PALETTE.glow);
      gl.uniform1f(u.u_dpr, dpr);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const w = cv.clientWidth;
      const h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      // the monogram itself is ~44px wide, centred in a larger canvas the dust can drift into
      const halfW = 22 / (w / 2);
      gl.uniform2f(u.u_scale, halfW, halfW * (w / h));
      setFallback(false);

      const loop = (ms: number) => {
        raf = requestAnimationFrame(loop);
        if (document.visibilityState !== "visible") return;
        const target = gsap.utils.clamp(-6, 6, scrollState.velocity * 0.5);
        state.vel += (target - state.vel) * 0.12;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(u.u_time, ms / 1000);
        gl.uniform1f(u.u_disperse, state.disperse);
        gl.uniform1f(u.u_vel, state.vel);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      raf = requestAnimationFrame(loop);

      const el = hit.current?.closest("a");
      if (!el) return;
      let tween: gsap.core.Timeline | null = null;
      const burst = () => {
        tween?.kill();
        tween = gsap
          .timeline()
          .to(state, { disperse: 1, duration: 0.7, ease: "power2.out" })
          .to(state, { disperse: 0, duration: 1.6, ease: "elastic.out(1, 0.55)" }, "+=0.15");
      };
      el.addEventListener("pointerenter", burst);
      el.addEventListener("focus", burst);
      listeners.push(() => {
        el.removeEventListener("pointerenter", burst);
        el.removeEventListener("focus", burst);
        tween?.kill();
      });
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      listeners.forEach((f) => f());
    };
  }, []);

  return (
    <span ref={hit} className="relative inline-flex h-10 w-14 items-center justify-center">
      <span
        aria-hidden
        className={`font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.06em] text-gold transition-opacity duration-500 ${
          fallback ? "opacity-100" : "opacity-0"
        }`}
      >
        {person.monogram}
      </span>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[140px] w-[220px] -translate-x-1/2 -translate-y-1/2"
      />
    </span>
  );
}
