import { SFH_CENTER, SFH_D, SFH_OUTLINE_GAP, SFH_OUTLINE_W, SFH_ROTATE, SFH_STROKE, SFH_VIEWBOX } from "@/lib/sfh";

export type ParticleLogoOptions = {
  /** grain colour */
  color: string;
  /** dusty-pink sparkle colour */
  sparkle: string;
  /** particles per CSS px² of letter area */
  density?: number;
  maxCount?: number;
  /** particles scatter a little around the pointer and flow back */
  interactive?: boolean;
  /** particles fly in and assemble into the mark (ms); 0 = already assembled */
  assemble?: number;
  /** solid tone under the grain so small sizes stay legible (0..1) */
  base?: number;
  onReady?: () => void;
};

type Buf = {
  hx: Float32Array;
  hy: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  sx: Float32Array;
  sy: Float32Array;
  /** 0..3 shimmer group, 4 = outline, 5 = sparkle */
  g: Uint8Array;
  delay: Float32Array;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Applies the mark's viewBox → canvas mapping and its rotation to a 2D context. */
function markTransform(ctx: CanvasRenderingContext2D, px: number) {
  const [vx, vy, vs] = SFH_VIEWBOX;
  const k = px / vs;
  ctx.setTransform(k, 0, 0, k, -vx * k, -vy * k);
  ctx.translate(SFH_CENTER[0], SFH_CENTER[1]);
  ctx.rotate((SFH_ROTATE * Math.PI) / 180);
  ctx.translate(-SFH_CENTER[0], -SFH_CENTER[1]);
}

/** Returns the pixel indices inside the letters and inside the thin outline ring. */
function sampleMask(px: number) {
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const path = new Path2D(SFH_D);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  markTransform(ctx, px);
  ctx.lineWidth = SFH_STROKE;
  ctx.stroke(path);
  const main = ctx.getImageData(0, 0, px, px).data;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, px, px);
  markTransform(ctx, px);
  const ring = SFH_STROKE + SFH_OUTLINE_GAP * 2;
  ctx.lineWidth = ring + SFH_OUTLINE_W * 2;
  ctx.stroke(path);
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = ring;
  ctx.stroke(path);
  const outline = ctx.getImageData(0, 0, px, px).data;

  const inMain: number[] = [];
  const inRing: number[] = [];
  for (let i = 0, n = px * px; i < n; i++) {
    if (main[i * 4 + 3] > 140) inMain.push(i);
    else if (outline[i * 4 + 3] > 140) inRing.push(i);
  }
  return { inMain, inRing };
}

/**
 * Particle SFH logo on a 2D canvas: thousands of fine grain dots sampled inside the letters, a sparse dotted
 * outline and a few dusty-pink sparkles. The grain shimmers and breathes; near the pointer it scatters a little
 * and springs back (the mark always stays readable). Pauses off-screen. Returns a cleanup function.
 */
export function mountParticleLogo(canvas: HTMLCanvasElement, opts: ParticleLogoOptions) {
  const { color, sparkle, density = 0.9, maxCount = 6000, interactive = true, assemble = 0, base = 0.35, onReady } = opts;
  const css = canvas.clientWidth;
  if (!css) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const px = Math.round(css * dpr);
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d")!;

  const { inMain, inRing } = sampleMask(px);
  const pxArea = dpr * dpr;
  const nMain = Math.min(maxCount, Math.round((inMain.length / pxArea) * density));
  const nRing = Math.min(Math.round(maxCount * 0.12), Math.round((inRing.length / pxArea) * 0.22));
  const nSpark = Math.max(3, Math.round(nMain * 0.012));
  const N = nMain + nRing + nSpark;

  const b: Buf = {
    hx: new Float32Array(N),
    hy: new Float32Array(N),
    x: new Float32Array(N),
    y: new Float32Array(N),
    vx: new Float32Array(N),
    vy: new Float32Array(N),
    sx: new Float32Array(N),
    sy: new Float32Array(N),
    g: new Uint8Array(N),
    delay: new Float32Array(N),
  };
  const pick = (list: number[]) => {
    const i = list[(Math.random() * list.length) | 0];
    return [(i % px) + Math.random(), ((i / px) | 0) + Math.random()];
  };
  for (let i = 0; i < N; i++) {
    const kind = i < nMain ? (i % 4) : i < nMain + nRing ? 4 : 5;
    const [x, y] = pick(kind === 4 ? inRing : inMain);
    b.hx[i] = b.x[i] = x;
    b.hy[i] = b.y[i] = y;
    b.g[i] = kind;
    if (assemble) {
      // start scattered around the mark
      const a = Math.random() * Math.PI * 2;
      const r = px * (0.35 + Math.random() * 0.45);
      b.sx[i] = px / 2 + Math.cos(a) * r;
      b.sy[i] = px / 2 + Math.sin(a) * r;
      b.x[i] = b.sx[i];
      b.y[i] = b.sy[i];
      b.delay[i] = Math.random() * 0.35;
    }
  }

  // solid base tone, drawn once into a cached layer
  const baseLayer = document.createElement("canvas");
  baseLayer.width = baseLayer.height = px;
  if (base > 0) {
    const bc = baseLayer.getContext("2d")!;
    markTransform(bc, px);
    bc.lineCap = "round";
    bc.lineJoin = "round";
    bc.lineWidth = SFH_STROKE;
    bc.strokeStyle = color;
    bc.globalAlpha = base;
    bc.stroke(new Path2D(SFH_D));
  }

  const dot = Math.max(1, dpr * 0.8);
  const ringDot = Math.max(1, dpr * 0.9);
  const sparkDot = Math.max(1.5, dpr * 1.6);
  const pointer = { x: -1e4, y: -1e4, on: false };
  const R = px * 0.16;
  const maxPush = px * 0.035;
  let energy = assemble ? 1 : 0;
  let visible = true;
  let raf = 0;
  let timer = 0;
  let readyFired = false;
  const t0 = performance.now();

  const draw = (now: number) => {
    raf = 0;
    if (!visible) return;
    const t = (now - t0) / 1000;

    // assemble / physics
    let e = 0;
    const assembling = assemble > 0 && t * 1000 < assemble + 400;
    for (let i = 0; i < N; i++) {
      if (assembling) {
        const p = Math.min(1, Math.max(0, (t * 1000 - b.delay[i] * assemble) / (assemble * 0.65)));
        const k = easeOut(p);
        b.x[i] = b.sx[i] + (b.hx[i] - b.sx[i]) * k;
        b.y[i] = b.sy[i] + (b.hy[i] - b.sy[i]) * k;
        continue;
      }
      let vx = b.vx[i];
      let vy = b.vy[i];
      if (pointer.on) {
        const dx = b.hx[i] - pointer.x;
        const dy = b.hy[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * maxPush;
          // target = home pushed away from the pointer (bounded, so the mark stays intact)
          const tx = b.hx[i] + (dx / d) * f;
          const ty = b.hy[i] + (dy / d) * f;
          vx += (tx - b.x[i]) * 0.12;
          vy += (ty - b.y[i]) * 0.12;
        } else {
          vx += (b.hx[i] - b.x[i]) * 0.08;
          vy += (b.hy[i] - b.y[i]) * 0.08;
        }
      } else {
        vx += (b.hx[i] - b.x[i]) * 0.08;
        vy += (b.hy[i] - b.y[i]) * 0.08;
      }
      vx *= 0.78;
      vy *= 0.78;
      b.x[i] += vx;
      b.y[i] += vy;
      b.vx[i] = vx;
      b.vy[i] = vy;
      e += Math.abs(vx) + Math.abs(vy);
    }
    energy = assembling ? 1 : e / N;

    // render: breathe (tiny scale) + shimmer groups
    const s = 1 + Math.sin(t * 1.1) * 0.012;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.setTransform(s, 0, 0, s, (px * (1 - s)) / 2, (px * (1 - s)) / 2);
    if (base > 0) {
      ctx.globalAlpha = assembling ? easeOut(Math.min(1, (t * 1000) / (assemble + 300))) : 1;
      ctx.drawImage(baseLayer, 0, 0);
    }
    ctx.fillStyle = color;
    for (let gi = 0; gi < 5; gi++) {
      ctx.globalAlpha = gi === 4 ? 0.7 + Math.sin(t * 2.2) * 0.15 : 0.72 + Math.sin(t * 1.7 + gi * 1.6) * 0.28;
      const sz = gi === 4 ? ringDot : dot;
      for (let i = 0; i < N; i++) if (b.g[i] === gi) ctx.fillRect(b.x[i], b.y[i], sz, sz);
    }
    ctx.fillStyle = sparkle;
    for (let i = nMain + nRing; i < N; i++) {
      ctx.globalAlpha = 0.55 + Math.sin(t * 2.6 + i) * 0.45;
      ctx.fillRect(b.x[i] - sparkDot / 2, b.y[i] - sparkDot / 2, sparkDot, sparkDot);
    }
    ctx.globalAlpha = 1;

    if (!readyFired) {
      readyFired = true;
      onReady?.();
    }
    // interaction/assembly at full frame rate; the idle shimmer only needs ~20 fps, and a timer (rather than
    // requesting every frame) lets the browser stay idle in between
    const fast = pointer.on || energy > 0.02 || assembling;
    if (fast) raf = requestAnimationFrame(draw);
    else timer = window.setTimeout(() => ((timer = 0), (raf = requestAnimationFrame(draw))), 50);
  };
  const wake = () => {
    if (raf || !visible) return;
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    raf = requestAnimationFrame(draw);
  };

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (px / r.width);
    const y = (ev.clientY - r.top) * (px / r.height);
    const inside = x > -R && y > -R && x < px + R && y < px + R;
    pointer.on = inside;
    pointer.x = x;
    pointer.y = y;
    if (inside) wake();
  };
  const onLeave = () => (pointer.on = false);
  if (interactive) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) wake();
    else {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      raf = timer = 0;
    }
  });
  io.observe(canvas);
  wake();

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    io.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}
