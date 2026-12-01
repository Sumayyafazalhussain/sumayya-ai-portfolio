import { createProgram, getGL, uniforms, type GL } from "@/lib/gl";
import { getMotionProfile } from "@/lib/device";
import { COVER_SHADERS, COVER_VS } from "./coverShaders";

/**
 * One WebGL context renders every project cover. Each frame, every visible cover is drawn
 * into the shared canvas and copied into that card's own 2D canvas.
 */

type Cover = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  shader: number;
  visible: boolean;
  hover: number;
  hoverTarget: number;
  mouse: [number, number];
  seed: number;
  drawnOnce: boolean;
};

type Program = { prog: WebGLProgram; aPos: number; u: Record<string, WebGLUniformLocation | null> };

let gl: GL | null = null;
let glCanvas: HTMLCanvasElement | null = null;
let quad: WebGLBuffer | null = null;
let programs: (Program | null)[] = [];
const covers = new Set<Cover>();
let raf = 0;
let scale = 1;
let reduced = false;
let lastFrame = 0;
let fpsCap = 60;
let failed = false;

function init() {
  if (gl || failed) return !!gl;
  const p = getMotionProfile();
  reduced = p.reduced;
  scale = Math.min(window.devicePixelRatio || 1, 2) * (p.lowPower ? 0.5 : 0.85);
  fpsCap = p.lowPower ? 30 : 60;
  glCanvas = document.createElement("canvas");
  gl = getGL(glCanvas, { preserveDrawingBuffer: true, premultipliedAlpha: false, alpha: false });
  if (!gl) {
    failed = true;
    return false;
  }
  programs = COVER_SHADERS.map(() => null);
  quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? wake() : stop()));
  return true;
}

function program(i: number): Program | null {
  if (!gl) return null;
  if (programs[i]) return programs[i];
  try {
    const prog = createProgram(gl, COVER_VS, COVER_SHADERS[i]);
    programs[i] = { prog, aPos: gl.getAttribLocation(prog, "a_pos"), u: uniforms(gl, prog, ["u_res", "u_time", "u_hover", "u_mouse"]) };
  } catch (e) {
    console.warn(e);
    programs[i] = null;
  }
  return programs[i];
}

function sizeOf(c: Cover) {
  const w = Math.max(1, Math.round(c.canvas.clientWidth * scale));
  const h = Math.max(1, Math.round(c.canvas.clientHeight * scale));
  if (c.canvas.width !== w || c.canvas.height !== h) {
    c.canvas.width = w;
    c.canvas.height = h;
  }
  return [w, h] as const;
}

function draw(c: Cover, time: number) {
  if (!gl || !glCanvas) return;
  const pr = program(c.shader);
  if (!pr) return;
  const [w, h] = sizeOf(c);
  if (glCanvas.width < w || glCanvas.height < h) {
    glCanvas.width = Math.max(glCanvas.width, w);
    glCanvas.height = Math.max(glCanvas.height, h);
  }
  gl.viewport(0, 0, w, h);
  gl.useProgram(pr.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(pr.aPos);
  gl.vertexAttribPointer(pr.aPos, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(pr.u.u_res, w, h);
  gl.uniform1f(pr.u.u_time, time + c.seed);
  gl.uniform1f(pr.u.u_hover, c.hover);
  gl.uniform2f(pr.u.u_mouse, c.mouse[0], c.mouse[1]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  // WebGL's origin is bottom-left: the drawn region sits at the bottom of the shared canvas
  c.ctx.drawImage(glCanvas, 0, glCanvas.height - h, w, h, 0, 0, w, h);
  c.drawnOnce = true;
}

function frame(ms: number) {
  raf = 0;
  const due = ms - lastFrame >= 1000 / fpsCap - 2;
  let any = false;
  covers.forEach((c) => {
    if (!c.visible) return;
    any = true;
    c.hover += (c.hoverTarget - c.hover) * 0.08;
    if (reduced) {
      if (!c.drawnOnce) draw(c, 0);
      return;
    }
    if (due) draw(c, ms / 1000);
  });
  if (due) lastFrame = ms;
  if (any && !reduced) raf = requestAnimationFrame(frame);
}

function wake() {
  if (!raf && document.visibilityState === "visible") raf = requestAnimationFrame(frame);
}
function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

export function registerCover(canvas: HTMLCanvasElement, shader: number) {
  if (!init()) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const cover: Cover = {
    canvas,
    ctx,
    shader: shader % COVER_SHADERS.length,
    visible: false,
    hover: 0,
    hoverTarget: 0,
    mouse: [0.5, 0.5],
    seed: shader * 17.3,
    drawnOnce: false,
  };
  covers.add(cover);
  const io = new IntersectionObserver(
    ([e]) => {
      cover.visible = e.isIntersecting;
      if (cover.visible) {
        cover.drawnOnce = false;
        wake();
      }
    },
    { rootMargin: "120px" },
  );
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    cover.drawnOnce = false;
    wake();
  });
  ro.observe(canvas);
  return {
    setHover(v: number, mx?: number, my?: number) {
      if (reduced) return;
      cover.hoverTarget = v;
      if (mx !== undefined && my !== undefined) cover.mouse = [mx, 1 - my];
      wake();
    },
    dispose() {
      io.disconnect();
      ro.disconnect();
      covers.delete(cover);
    },
  };
}
