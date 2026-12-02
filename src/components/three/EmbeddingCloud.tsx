"use client";

import { useEffect, useRef } from "react";
import { createProgramAsync, getGL, rgb, visibleLoop, type GL } from "@/lib/gl";
import { getMotionProfile } from "@/lib/device";

/** Shared, mutable state the RAG demo writes and the cloud reads every frame. */
export type DemoBus = {
  /** Index of the current query (picks the cluster the query lands in). */
  qi: number;
  /** 0 typing · 1 embedded · 2 retrieved · 3 generating · 4 done · 5 clearing */
  phase: number;
};

const K = 6;

/** Number of document vectors drawn (fewer on phones / low-power devices). */
export const cloudSize = (lowPower: boolean) => (lowPower ? 1536 : 4096);

const PROJECT = /* glsl */ `
uniform float u_time;
uniform vec2 u_rot;      // mouse-driven extra rotation
uniform float u_aspect;
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
vec4 project(vec3 p, out float depth){
  vec3 r = rotX(0.32 + u_rot.y) * rotY(u_time * 0.07 + u_rot.x) * p;
  float z = r.z + 2.7;
  depth = clamp((3.4 - z) / 1.4, 0.0, 1.0);
  float f = 2.6;
  return vec4(r.x * f / u_aspect, r.y * f, 0.0, z);
}
`;

const POINT_VS = /* glsl */ `
precision highp float;
attribute vec3 a_pos;
attribute vec2 a_seed;   // x: size jitter, y: kind (0 point, 1 query)
uniform float u_dpr;
uniform float u_q;       // query appear 0..1
uniform float u_hl;      // neighbour highlight 0..1
uniform vec3 u_qpos;
uniform vec3 u_nb[${K}];
varying float v_depth;
varying float v_hl;
varying float v_kind;
varying float v_x;
${PROJECT}
void main(){
  float depth;
  vec3 p = a_pos;
  float isQ = step(0.5, a_seed.y);
  if (isQ > 0.5) p = u_qpos;
  gl_Position = project(p, depth);
  float hl = 0.0;
  for (int i = 0; i < ${K}; i++) { if (distance(a_pos, u_nb[i]) < 0.0001) hl = 1.0; }
  hl *= u_hl;
  // points near the query warm up a little
  float near = (1.0 - smoothstep(0.0, 0.42, distance(a_pos, u_qpos))) * u_q * (1.0 - isQ);
  v_hl = max(hl, near * 0.35);
  v_depth = depth;
  v_kind = isQ;
  v_x = gl_Position.x / gl_Position.w;
  float size = (1.1 + a_seed.x * 1.5) * (0.65 + depth * 0.7);
  size = mix(size, 6.0, hl);
  size = mix(size, 22.0 * u_q, isQ);
  gl_PointSize = size * u_dpr;
}
`;

const POINT_FS = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 u_rose;
uniform vec3 u_orchid;
uniform float u_q;
varying float v_depth;
varying float v_hl;
varying float v_kind;
varying float v_x;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  vec3 accent = mix(u_rose, u_orchid, clamp(v_x * 0.6 + 0.5, 0.0, 1.0));
  if (v_kind > 0.5) {
    // the query: bright core, accent halo
    float core = smoothstep(0.12, 0.0, d);
    float halo = smoothstep(0.5, 0.05, d) * 0.55;
    vec3 col = accent * halo + vec3(1.0) * core;
    float a = (core + halo) * u_q;
    gl_FragColor = vec4(col * u_q, a);
    return;
  }
  float disc = smoothstep(0.5, 0.18, d);
  vec3 base = mix(vec3(0.33, 0.33, 0.38), vec3(0.93), v_depth);
  vec3 col = mix(base, accent * 1.25, v_hl);
  float a = disc * mix(0.22 + v_depth * 0.5, 1.0, v_hl);
  gl_FragColor = vec4(col * a, a);
}
`;

const BEAM_VS = /* glsl */ `
precision highp float;
attribute vec3 a_from;
attribute vec3 a_to;
attribute float a_t;
uniform float u_grow;
varying float v_t;
varying float v_x;
${PROJECT}
void main(){
  float depth;
  vec3 p = mix(a_from, a_to, a_t * u_grow);
  gl_Position = project(p, depth);
  v_t = a_t;
  v_x = gl_Position.x / gl_Position.w;
}
`;

const BEAM_FS = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 u_rose;
uniform vec3 u_orchid;
uniform float u_time;
uniform float u_grow;
varying float v_t;
varying float v_x;
void main(){
  vec3 accent = mix(u_rose, u_orchid, clamp(v_x * 0.6 + 0.5, 0.0, 1.0));
  float pulse = smoothstep(0.18, 0.0, abs(v_t - fract(u_time * 0.7)));
  float a = (0.35 + pulse * 0.65) * u_grow;
  gl_FragColor = vec4(accent * a, a);
}
`;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
}

/** Builds clustered "document embeddings" (deterministic). */
function buildCloud(n: number) {
  const r = rng(7);
  const clusters: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = 0.45 + r() * 0.3;
    clusters.push([s * Math.cos(th) * rad, u * rad * 0.8, s * Math.sin(th) * rad]);
  }
  const pos = new Float32Array((n + 1) * 3);
  const seed = new Float32Array((n + 1) * 2);
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (r() < 0.16) {
      x = (r() * 2 - 1) * 0.95;
      y = (r() * 2 - 1) * 0.7;
      z = (r() * 2 - 1) * 0.95;
    } else {
      const c = clusters[i % clusters.length];
      const spread = 0.11 + (i % 3) * 0.03;
      x = c[0] + gauss(r) * spread;
      y = c[1] + gauss(r) * spread * 0.85;
      z = c[2] + gauss(r) * spread;
    }
    pos.set([x, y, z], i * 3);
    seed.set([r(), 0], i * 2);
  }
  seed.set([0, 1], n * 2); // last vertex is the query
  return { pos, seed, clusters, n };
}

function nearest(pos: Float32Array, n: number, q: [number, number, number], k: number) {
  const best: { i: number; d: number }[] = [];
  for (let i = 0; i < n; i++) {
    const dx = pos[i * 3] - q[0];
    const dy = pos[i * 3 + 1] - q[1];
    const dz = pos[i * 3 + 2] - q[2];
    const d = dx * dx + dy * dy + dz * dz;
    if (best.length < k || d < best[best.length - 1].d) {
      best.push({ i, d });
      best.sort((a, b) => a.d - b.d);
      if (best.length > k) best.pop();
    }
  }
  return best.map((b) => [pos[b.i * 3], pos[b.i * 3 + 1], pos[b.i * 3 + 2]] as [number, number, number]);
}

/**
 * WebGL point cloud of document embeddings. The query lands in a cluster and beams of light
 * reach its nearest neighbours. Rotates slowly, leans toward the pointer, pauses off-screen.
 * Decorative: the parent provides the accessible description.
 */
export default function EmbeddingCloud({ bus, className = "" }: { bus: React.RefObject<DemoBus>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const gl = getGL(el, { antialias: true });
    if (!gl) return;
    const { reduced, lowPower } = getMotionProfile();
    const cloud = buildCloud(cloudSize(lowPower));
    let disposed = false;
    let stop: (() => void) | null = null;
    const offPointer: (() => void)[] = [];

    (async () => {
      let pointProg: WebGLProgram, beamProg: WebGLProgram;
      try {
        [pointProg, beamProg] = await Promise.all([
          createProgramAsync(gl, POINT_VS, POINT_FS),
          createProgramAsync(gl, BEAM_VS, BEAM_FS),
        ]);
      } catch (err) {
        console.warn("[EmbeddingCloud] shader setup failed", err);
        return;
      }
      if (disposed) return;

      const loc = (p: WebGLProgram, names: string[]) =>
        Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<string, WebGLUniformLocation | null>;
      const common = ["u_time", "u_rot", "u_aspect", "u_rose", "u_orchid"];
      const pu = loc(pointProg, [...common, "u_dpr", "u_q", "u_hl", "u_qpos", "u_nb"]);
      const bu = loc(beamProg, [...common, "u_grow"]);

      // point buffers
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, cloud.pos, gl.STATIC_DRAW);
      const seedBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.bufferData(gl.ARRAY_BUFFER, cloud.seed, gl.STATIC_DRAW);
      const beamBuf = gl.createBuffer();
      const beamData = new Float32Array(K * 2 * 7);

      const pa = { pos: gl.getAttribLocation(pointProg, "a_pos"), seed: gl.getAttribLocation(pointProg, "a_seed") };
      const ba = {
        from: gl.getAttribLocation(beamProg, "a_from"),
        to: gl.getAttribLocation(beamProg, "a_to"),
        t: gl.getAttribLocation(beamProg, "a_t"),
      };

      let qpos: [number, number, number] = [0, 0, 0];
      let nb: [number, number, number][] = [];
      const nbFlat = new Float32Array(K * 3);
      let currentQi = -1;
      const setQuery = (qi: number) => {
        currentQi = qi;
        const c = cloud.clusters[(qi * 4 + 1) % cloud.clusters.length];
        qpos = [c[0] + 0.05, c[1] + 0.04, c[2] - 0.03];
        nb = nearest(cloud.pos, cloud.n, qpos, K);
        nb.forEach((p, i) => nbFlat.set(p, i * 3));
        nb.forEach((p, i) => {
          beamData.set([...qpos, ...p, 0], i * 14);
          beamData.set([...qpos, ...p, 1], i * 14 + 7);
        });
        gl.bindBuffer(gl.ARRAY_BUFFER, beamBuf);
        gl.bufferData(gl.ARRAY_BUFFER, beamData, gl.DYNAMIC_DRAW);
      };
      setQuery(bus.current?.qi ?? 0);

      const rose = rgb("#F59AC2");
      const orchid = rgb("#B794F6");
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
      let w = 0, h = 0;
      const resize = () => {
        const r = el.getBoundingClientRect();
        w = Math.max(1, Math.round(r.width * dpr));
        h = Math.max(1, Math.round(r.height * dpr));
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
        }
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      offPointer.push(() => ro.disconnect());

      // pointer → gentle rotation offset
      let tx = 0, ty = 0, rx = 0, ry = 0;
      if (!reduced) {
        const move = (e: PointerEvent) => {
          tx = (e.clientX / window.innerWidth - 0.5) * 0.9;
          ty = (e.clientY / window.innerHeight - 0.5) * 0.35;
        };
        window.addEventListener("pointermove", move, { passive: true });
        offPointer.push(() => window.removeEventListener("pointermove", move));
      }

      const anim = { q: 0, grow: 0, hl: 0 };
      let time = reduced ? 3 : 0;

      const draw = (g: GL) => {
        g.viewport(0, 0, w, h);
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
        g.enable(g.BLEND);
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        const aspect = w / h;

        // beams
        if (anim.grow > 0.001) {
          g.useProgram(beamProg);
          g.bindBuffer(g.ARRAY_BUFFER, beamBuf);
          g.enableVertexAttribArray(ba.from);
          g.vertexAttribPointer(ba.from, 3, g.FLOAT, false, 28, 0);
          g.enableVertexAttribArray(ba.to);
          g.vertexAttribPointer(ba.to, 3, g.FLOAT, false, 28, 12);
          g.enableVertexAttribArray(ba.t);
          g.vertexAttribPointer(ba.t, 1, g.FLOAT, false, 28, 24);
          g.uniform1f(bu.u_time, time);
          g.uniform2f(bu.u_rot, rx, ry);
          g.uniform1f(bu.u_aspect, aspect);
          g.uniform3fv(bu.u_rose, rose);
          g.uniform3fv(bu.u_orchid, orchid);
          g.uniform1f(bu.u_grow, anim.grow);
          g.drawArrays(g.LINES, 0, K * 2);
          g.disableVertexAttribArray(ba.from);
          g.disableVertexAttribArray(ba.to);
          g.disableVertexAttribArray(ba.t);
        }

        // points (+ query as the last vertex)
        g.useProgram(pointProg);
        g.bindBuffer(g.ARRAY_BUFFER, posBuf);
        g.enableVertexAttribArray(pa.pos);
        g.vertexAttribPointer(pa.pos, 3, g.FLOAT, false, 0, 0);
        g.bindBuffer(g.ARRAY_BUFFER, seedBuf);
        g.enableVertexAttribArray(pa.seed);
        g.vertexAttribPointer(pa.seed, 2, g.FLOAT, false, 0, 0);
        g.uniform1f(pu.u_time, time);
        g.uniform2f(pu.u_rot, rx, ry);
        g.uniform1f(pu.u_aspect, aspect);
        g.uniform3fv(pu.u_rose, rose);
        g.uniform3fv(pu.u_orchid, orchid);
        g.uniform1f(pu.u_dpr, dpr);
        g.uniform1f(pu.u_q, anim.q);
        g.uniform1f(pu.u_hl, anim.hl);
        g.uniform3f(pu.u_qpos, qpos[0], qpos[1], qpos[2]);
        g.uniform3fv(pu.u_nb, nbFlat);
        g.drawArrays(g.POINTS, 0, cloud.n + 1);
      };

      if (reduced) {
        anim.q = 1;
        anim.grow = 1;
        anim.hl = 1;
        draw(gl);
        return;
      }

      const approach = (v: number, target: number, rate: number, dt: number) => v + (target - v) * (1 - Math.exp(-rate * dt));

      stop = visibleLoop(el, (_t, dt) => {
        time += dt;
        const b = bus.current;
        const phase = b?.phase ?? 0;
        if (b && b.qi !== currentQi && anim.q < 0.03 && anim.grow < 0.03) setQuery(b.qi);
        const on = phase >= 1 && phase <= 4;
        anim.q = approach(anim.q, on ? 1 : 0, on ? 6 : 8, dt);
        const lit = phase >= 2 && phase <= 4;
        anim.grow = approach(anim.grow, lit ? 1 : 0, lit ? 3.2 : 9, dt);
        anim.hl = approach(anim.hl, lit ? 1 : 0, 5, dt);
        rx += (tx - rx) * (1 - Math.exp(-2.5 * dt));
        ry += (ty - ry) * (1 - Math.exp(-2.5 * dt));
        draw(gl);
      });
    })();

    return () => {
      disposed = true;
      stop?.();
      offPointer.forEach((f) => f());
    };
  }, [bus]);

  return <canvas ref={canvas} aria-hidden className={`block h-full w-full ${className}`} />;
}
