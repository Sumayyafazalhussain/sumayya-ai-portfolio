/** Minimal raw-WebGL helpers for the lightweight effects (preloader, logo, cursor, photo, covers). */

export type GL = WebGLRenderingContext | WebGL2RenderingContext;

export function getGL(canvas: HTMLCanvasElement, opts: WebGLContextAttributes = {}): GL | null {
  const attrs: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
    ...opts,
  };
  return (
    (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ??
    (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null)
  );
}

function compile(gl: GL, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error("Shader compile error: " + log);
  }
  return s;
}

export function createProgram(gl: GL, vs: string, fs: string) {
  const p = gl.createProgram()!;
  const v = compile(gl, gl.VERTEX_SHADER, vs);
  const f = compile(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error("Program link error: " + gl.getProgramInfoLog(p));
  }
  return p;
}

/**
 * Non-blocking program creation. With KHR_parallel_shader_compile the driver compiles on a
 * background thread and we poll for completion each frame, so the main thread never stalls.
 */
export function createProgramAsync(gl: GL, vs: string, fs: string): Promise<WebGLProgram> {
  const ext = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  const p = gl.createProgram()!;
  const v = gl.createShader(gl.VERTEX_SHADER)!;
  const f = gl.createShader(gl.FRAGMENT_SHADER)!;
  gl.shaderSource(v, vs);
  gl.shaderSource(f, fs);
  gl.compileShader(v);
  gl.compileShader(f);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);

  const finish = () => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getShaderInfoLog(v) || gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p);
      throw new Error("Program link error: " + log);
    }
    gl.deleteShader(v);
    gl.deleteShader(f);
    return p;
  };

  if (!ext) return new Promise((resolve, reject) => setTimeout(() => {
    try { resolve(finish()); } catch (e) { reject(e); }
  }, 0));

  return new Promise((resolve, reject) => {
    const check = () => {
      if (gl.isContextLost()) return reject(new Error("context lost"));
      if (gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) {
        try { resolve(finish()); } catch (e) { reject(e); }
      } else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

export function uniforms(gl: GL, program: WebGLProgram, names: string[]) {
  const out: Record<string, WebGLUniformLocation | null> = {};
  for (const n of names) out[n] = gl.getUniformLocation(program, n);
  return out;
}

/** Binds a full-screen triangle-strip quad to attribute `a_pos`. */
export function bindQuad(gl: GL, program: WebGLProgram) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return buf;
}

export function attribute(gl: GL, program: WebGLProgram, name: string, data: Float32Array, size: number) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, name);
  if (loc >= 0) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  return buf;
}

/** Hex colour → linear-ish [r,g,b] in 0..1 (sRGB values; effects are tuned in sRGB). */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const PALETTE = {
  bg: rgb("#0E0A0C"),
  surface: rgb("#171114"),
  rose: rgb("#E9A3B4"),
  glow: rgb("#C75B78"),
  gold: rgb("#CDAE7A"),
  ivory: rgb("#F5ECEA"),
};

/**
 * Samples the filled pixels of `text` drawn in `font` and returns normalised points
 * (x,y in -1..1 space, aspect preserved; y up). Used for the particle monogram.
 */
export function sampleText(text: string, font: string, count: number, resolution = 360) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  c.width = resolution * 2;
  c.height = resolution;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font.replace("{size}", `${Math.round(resolution * 0.82)}px`);
  ctx.fillText(text, c.width / 2, c.height / 2 + resolution * 0.04);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const filled: number[] = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let y = 0; y < c.height; y += 2) {
    for (let x = 0; x < c.width; x += 2) {
      if (data[(y * c.width + x) * 4 + 3] > 140) {
        filled.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scale = Math.max(maxX - minX, maxY - minY) / 2 || 1;
  const out = new Float32Array(count * 2);
  const pts = filled.length / 2;
  // deterministic low-discrepancy pick so the shape fills evenly
  for (let i = 0; i < count; i++) {
    const k = Math.floor(((i * 0.6180339887) % 1) * pts) * 2;
    out[i * 2] = (filled[k] - cx + (Math.random() - 0.5) * 2) / scale;
    out[i * 2 + 1] = -(filled[k + 1] - cy + (Math.random() - 0.5) * 2) / scale;
  }
  return { points: out, aspect: (maxX - minX) / Math.max(1, maxY - minY) };
}

/** Runs `frame` on requestAnimationFrame only while `el` is on screen and the tab is visible. */
export function visibleLoop(el: Element, frame: (t: number, dt: number) => void, margin = "100px") {
  let raf = 0;
  let onScreen = false;
  let last = performance.now();
  const tick = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    frame(t / 1000, dt);
    raf = requestAnimationFrame(tick);
  };
  const update = () => {
    const should = onScreen && document.visibilityState === "visible";
    if (should && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!should && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const io = new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting;
      update();
    },
    { rootMargin: margin },
  );
  io.observe(el);
  document.addEventListener("visibilitychange", update);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", update);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
}
