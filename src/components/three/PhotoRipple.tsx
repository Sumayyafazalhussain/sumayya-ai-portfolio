"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { bindQuad, createProgram, getGL, uniforms } from "@/lib/gl";

const VS = /* glsl */ `
attribute vec2 a_pos;
varying vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FS = /* glsl */ `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_mouse;
uniform vec2 u_vel;
uniform float u_strength;
uniform float u_time;
uniform float u_aspect;   // width / height
void main(){
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 m = vec2(u_mouse.x, u_mouse.y);
  vec2 dv = (uv - m) * vec2(u_aspect, 1.0);
  float d = length(dv);
  // soft liquid ripple rings travelling outward from the pointer
  float ring = sin(d * 46.0 - u_time * 5.5) * exp(-d * 6.0);
  vec2 dir = d > 0.0001 ? dv / d : vec2(0.0);
  uv += dir * ring * 0.0085 * u_strength / vec2(u_aspect, 1.0);
  // drag: pixels near the pointer follow its motion
  uv -= u_vel * exp(-d * 9.0) * 0.9 * u_strength;
  vec4 c = texture2D(u_tex, clamp(uv, 0.0, 1.0));
  gl_FragColor = c;
}
`;

/**
 * Overlays the portrait with a WebGL copy that ripples under the pointer.
 * It only takes over (and hides the <img>) while the ripple is active.
 */
export default function PhotoRipple({ hostSelector }: { hostSelector: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const cv = canvas.current!;
    const host = cv.closest(hostSelector) as HTMLElement | null;
    const img = host?.querySelector<HTMLImageElement>("img[data-photo]");
    if (!host || !img) return;
    const gl = getGL(cv, { premultipliedAlpha: false });
    if (!gl) return;

    let disposed = false;
    let raf = 0;
    let ready = false;
    const st = { strength: 0, mx: 0.5, my: 0.4, vx: 0, vy: 0, tmx: 0.5, tmy: 0.4 };
    let prog: WebGLProgram;
    try {
      prog = createProgram(gl, VS, FS);
    } catch {
      return;
    }
    gl.useProgram(prog);
    bindQuad(gl, prog);
    const u = uniforms(gl, prog, ["u_tex", "u_mouse", "u_vel", "u_strength", "u_time", "u_aspect"]);
    const tex = gl.createTexture();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      cv.width = Math.round(host.clientWidth * dpr);
      cv.height = Math.round(host.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform1f(u.u_aspect, host.clientWidth / Math.max(1, host.clientHeight));
    };

    const load = () => {
      const src = img.currentSrc || img.src;
      const im = new Image();
      im.decoding = "async";
      im.onload = () => {
        if (disposed) return;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(u.u_tex, 0);
        ready = true;
      };
      im.src = src;
    };
    if (img.complete && img.naturalWidth) load();
    else img.addEventListener("load", load, { once: true });
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const frame = (ms: number) => {
      raf = 0;
      if (!ready) return;
      const px = st.mx;
      const py = st.my;
      st.mx += (st.tmx - st.mx) * 0.12;
      st.my += (st.tmy - st.my) * 0.12;
      st.vx += ((st.mx - px) - st.vx) * 0.25;
      st.vy += ((st.my - py) - st.vy) * 0.25;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.u_mouse, st.mx, st.my);
      gl.uniform2f(u.u_vel, st.vx, st.vy);
      gl.uniform1f(u.u_strength, st.strength);
      gl.uniform1f(u.u_time, ms / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const on = st.strength > 0.002;
      cv.style.opacity = on ? "1" : "0";
      img.style.opacity = on ? "0" : "";
      if (on) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const pos = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      st.tmx = (e.clientX - r.left) / r.width;
      st.tmy = (e.clientY - r.top) / r.height;
    };
    const enter = (e: PointerEvent) => {
      pos(e);
      st.mx = st.tmx;
      st.my = st.tmy;
      gsap.to(st, { strength: 1, duration: 0.9, ease: "power2.out", onUpdate: wake });
    };
    const move = (e: PointerEvent) => {
      pos(e);
      wake();
    };
    const leave = () => gsap.to(st, { strength: 0, duration: 1.4, ease: "power2.out", onUpdate: wake });
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      gsap.killTweensOf(st);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      img.style.opacity = "";
    };
  }, [hostSelector]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />;
}
