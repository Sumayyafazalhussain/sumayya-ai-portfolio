"use client";

import { useEffect, useRef } from "react";
import { bindQuad, createProgram, getGL, rgb, uniforms } from "@/lib/gl";

const SIZE = 440; // CSS px of the canvas that travels with the cursor
const TRAIL = 4;

const VS = /* glsl */ `
attribute vec2 a_pos;
varying vec2 v_p;
uniform float u_half;
void main(){ v_p = a_pos * u_half; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FS = /* glsl */ `
precision highp float;
varying vec2 v_p;              // px, origin = head centre, y up
uniform vec2 u_trail[${TRAIL}];  // px offsets of trailing blobs
uniform float u_trailR[${TRAIL}];
uniform vec2 u_box;            // head half-size (px)
uniform float u_round;         // head corner radius (px)
uniform vec2 u_dir;            // unit velocity direction
uniform float u_stretch;       // >= 1
uniform vec3 u_color;
uniform vec3 u_color2;
uniform float u_alpha;
uniform float u_ring;

float sdRoundBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
void main(){
  // stretch the head along its velocity
  vec2 d = u_dir;
  vec2 n = vec2(-d.y, d.x);
  vec2 q = vec2(dot(v_p, d) / u_stretch, dot(v_p, n) * mix(1.0, 0.82, clamp(u_stretch - 1.0, 0.0, 1.0)));
  vec2 p = mix(v_p, q, step(1.001, u_stretch) * step(u_box.x - u_box.y, 0.5));
  float dist = sdRoundBox(p, u_box, u_round);
  for (int i = 0; i < ${TRAIL}; i++) {
    float c = length(v_p - u_trail[i]) - u_trailR[i];
    dist = smin(dist, c, 16.0);
  }
  float fill = smoothstep(0.9, -0.9, dist);
  float ring = smoothstep(1.4, 0.2, abs(dist + 1.2));
  float a = mix(fill * 0.95, max(ring, fill * 0.08), u_ring) * u_alpha;
  vec3 col = mix(u_color, u_color2, clamp(v_p.x / (u_box.x * 2.2) + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(col * a, a);
}
`;

type Mode = { kind: "dot" | "hover" | "label" | "text"; label?: string };

/** WebGL gooey cursor. Only mounted on fine pointers without reduced motion. */
export default function LiquidCursor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labelEl = useRef<HTMLDivElement>(null);
  const labelText = useRef<HTMLSpanElement>(null);
  const sparkles = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = canvas.current!;
    if (!fine || reduced) return;
    const gl = getGL(cv, { antialias: false });
    if (!gl) return;

    const html = document.documentElement;
    let prog: WebGLProgram;
    try {
      prog = createProgram(gl, VS, FS);
    } catch {
      return; // keep the native cursor
    }
    html.classList.add("has-liquid-cursor");

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = cv.height = SIZE * dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(prog);
    bindQuad(gl, prog);
    const u = uniforms(gl, prog, ["u_half", "u_trail", "u_trailR", "u_box", "u_round", "u_dir", "u_stretch", "u_color", "u_color2", "u_alpha", "u_ring"]);
    gl.uniform1f(u.u_half, SIZE / 2);
    gl.uniform3fv(u.u_color, rgb("#F18A45"));
    gl.uniform3fv(u.u_color2, rgb("#6B6259"));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const mouse = { x: -200, y: -200 };
    const head = { x: -200, y: -200 };
    const trail = Array.from({ length: TRAIL }, () => ({ x: -200, y: -200 }));
    const trailBuf = new Float32Array(TRAIL * 2);
    const trailR = new Float32Array(TRAIL);
    const box = { w: 6, h: 6, r: 6 };
    const target = { w: 6, h: 6, r: 6 };
    let dir = { x: 1, y: 0 };
    let stretch = 1;
    let alpha = 0;
    let ring = 0;
    let targetAlpha = 0;
    let pressed = false;
    let mode: Mode = { kind: "dot" };
    let raf = 0;
    let idleFrames = 0;
    // tangerine sparkle trail while hovering buttons/links (small pool of reused nodes, WAAPI)
    const pool = Array.from(sparkles.current?.children ?? []) as HTMLElement[];
    let poolIdx = 0;
    let lastSpark = 0;
    const spark = (x: number, y: number) => {
      const el = pool[poolIdx++ % pool.length];
      if (!el) return;
      const dx = (Math.random() - 0.5) * 36;
      const dy = (Math.random() - 0.5) * 36 + 10;
      const s0 = 0.5 + Math.random() * 0.7;
      el.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${s0}) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x + dx}px, ${y + dy}px) scale(0) rotate(${90 + Math.random() * 90}deg)`, opacity: 0 },
        ],
        { duration: 650 + Math.random() * 300, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "both" },
      );
    };

    const setMode = (m: Mode) => {
      if (m.kind === mode.kind && m.label === mode.label) return;
      mode = m;
      const lab = labelEl.current!;
      if (m.kind === "label" && m.label) {
        labelText.current!.textContent = m.label;
        const w = Math.max(84, labelText.current!.offsetWidth + 8);
        target.w = w / 2;
        target.h = 22;
        target.r = 22;
        lab.style.width = `${w}px`;
        lab.dataset.on = "1";
      } else {
        lab.dataset.on = "";
        const r = m.kind === "hover" ? 28 : m.kind === "text" ? 2.5 : 6;
        target.w = target.h = target.r = r;
      }
    };

    const resolve = (el: Element | null): Mode => {
      if (!el || !(el instanceof Element)) return { kind: "dot" };
      const field = el.closest("input:not([type=checkbox]),textarea");
      if (field) return { kind: "text" };
      const labelled = el.closest<HTMLElement>("[data-cursor]");
      const interactive = el.closest("a,button,select,label,[role=button],input[type=checkbox]");
      if (labelled?.dataset.cursor && (!interactive || labelled.contains(interactive) || interactive === labelled)) {
        // inside a labelled card, plain buttons still swell; the card label wins otherwise
        if (interactive && interactive !== labelled && !interactive.hasAttribute("data-cursor")) return { kind: "hover" };
        return { kind: "label", label: labelled.dataset.cursor };
      }
      if (interactive) return { kind: "hover" };
      return { kind: "dot" };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (targetAlpha === 0) {
        // first appearance: jump into place instead of flying in from the corner
        if (alpha < 0.05) {
          head.x = mouse.x;
          head.y = mouse.y;
          trail.forEach((t) => ((t.x = mouse.x), (t.y = mouse.y)));
        }
        targetAlpha = 1;
      }
      wake();
    };
    const onOver = (e: PointerEvent) => {
      setMode(resolve(e.target as Element));
      wake();
    };
    const onLeave = () => {
      targetAlpha = 0;
      wake();
    };
    const onDown = () => {
      pressed = true;
      wake();
    };
    const onUp = () => {
      pressed = false;
      wake();
    };

    const frame = () => {
      raf = 0;
      const k = 0.2;
      const px = head.x;
      const py = head.y;
      // a label pill sits beside the pointer (below-right), never on top of the content being pointed at
      const label = mode.kind === "label";
      head.x += (mouse.x + (label ? box.w + 18 : 0) - head.x) * k;
      head.y += (mouse.y + (label ? box.h + 20 : 0) - head.y) * k;
      const vx = head.x - px;
      const vy = head.y - py;
      const speed = Math.hypot(vx, vy);
      if (speed > 0.15) {
        const nx = vx / speed;
        const ny = vy / speed;
        dir = { x: dir.x + (nx - dir.x) * 0.3, y: dir.y + (ny - dir.y) * 0.3 };
        const l = Math.hypot(dir.x, dir.y) || 1;
        dir = { x: dir.x / l, y: dir.y / l };
      }
      const targetStretch = mode.kind === "label" ? 1 : 1 + Math.min(speed * 0.035, 0.9);
      stretch += (targetStretch - stretch) * 0.18;

      const press = pressed ? 0.78 : 1;
      box.w += (target.w * press - box.w) * 0.16;
      box.h += (target.h * press - box.h) * 0.16;
      box.r += (target.r * press - box.r) * 0.16;
      alpha += (targetAlpha - alpha) * 0.14;
      const targetRing = mode.kind === "hover" ? 1 : 0;
      ring += (targetRing - ring) * 0.18;

      let prev = head;
      const factors = [0.42, 0.36, 0.3, 0.25];
      let moving = speed;
      trail.forEach((t, i) => {
        t.x += (prev.x - t.x) * factors[i];
        t.y += (prev.y - t.y) * factors[i];
        // keep the tail inside the canvas
        const dx = t.x - head.x;
        const dy = t.y - head.y;
        const d = Math.hypot(dx, dy);
        const max = SIZE / 2 - 40;
        if (d > max) {
          t.x = head.x + (dx / d) * max;
          t.y = head.y + (dy / d) * max;
        }
        trailBuf[i * 2] = dx;
        trailBuf[i * 2 + 1] = -dy;
        const base = Math.min(box.h, 14);
        trailR[i] = base * (0.82 - i * 0.14) * (mode.kind === "text" ? 0.4 : 1);
        moving += Math.abs(t.x - prev.x) + Math.abs(t.y - prev.y);
        prev = t;
      });

      const now = performance.now();
      if ((mode.kind === "hover" || mode.kind === "label") && speed > 1.2 && now - lastSpark > 45) {
        lastSpark = now;
        spark(head.x + (Math.random() - 0.5) * 24, head.y + (Math.random() - 0.5) * 24);
      }

      cv.style.transform = `translate3d(${head.x - SIZE / 2}px, ${head.y - SIZE / 2}px, 0)`;
      const lab = labelEl.current!;
      lab.style.transform = `translate3d(${head.x}px, ${head.y}px, 0) translate(-50%, -50%)`;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2fv(u.u_trail, trailBuf);
      gl.uniform1fv(u.u_trailR, trailR);
      gl.uniform2f(u.u_box, box.w, box.h);
      gl.uniform1f(u.u_round, Math.min(box.r, box.w, box.h));
      gl.uniform2f(u.u_dir, dir.x, -dir.y);
      gl.uniform1f(u.u_stretch, stretch);
      gl.uniform1f(u.u_alpha, alpha);
      gl.uniform1f(u.u_ring, ring);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const settling =
        moving > 0.05 ||
        Math.abs(box.w - target.w * (pressed ? 0.78 : 1)) > 0.05 ||
        Math.abs(alpha - targetAlpha) > 0.01 ||
        Math.abs(ring - targetRing) > 0.01 ||
        Math.abs(stretch - targetStretch) > 0.005;
      idleFrames = settling ? 0 : idleFrames + 1;
      if (idleFrames < 3) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      idleFrames = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // scrolling moves content under a still cursor → re-resolve hover state
    const onScroll = () => {
      const el = document.elementFromPoint(mouse.x, mouse.y);
      setMode(resolve(el));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-liquid-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[120]">
      <canvas
        ref={canvas}
        className="absolute left-0 top-0 will-change-transform"
        style={{ width: SIZE, height: SIZE, transform: "translate3d(-999px,-999px,0)" }}
      />
      <div ref={sparkles}>
        {Array.from({ length: 14 }).map((_, i) => (
          <svg key={i} viewBox="0 0 20 20" className="absolute -left-[7px] -top-[7px] h-3.5 w-3.5 opacity-0" fill={i % 3 ? "#F18A45" : "#B2ADA5"}>
            <path d="M10 0C10.6 6 14 9.4 20 10C14 10.6 10.6 14 10 20C9.4 14 6 10.6 0 10C6 9.4 9.4 6 10 0Z" />
          </svg>
        ))}
      </div>
      <div
        ref={labelEl}
        data-on=""
        className="absolute left-0 top-0 flex h-11 items-center justify-center rounded-full bg-tangerine font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-carbon-2 shadow-[0_8px_30px_-8px_rgb(15_16_17/0.6)] opacity-0 transition-[opacity,scale] duration-300 ease-[var(--ease-silk)] [scale:0.4] data-[on=1]:opacity-100 data-[on=1]:[scale:1]"
      >
        <span ref={labelText} className="whitespace-nowrap px-5" />
      </div>
    </div>
  );
}
