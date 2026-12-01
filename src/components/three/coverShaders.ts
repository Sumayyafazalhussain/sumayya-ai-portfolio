import { FBM2D } from "@/lib/glsl";

/** Five original cover shaders in the Rose Noir palette. Uniforms: u_res, u_time, u_hover, u_mouse. */

const HEAD = /* glsl */ `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_hover;
uniform vec2 u_mouse;
varying vec2 v_uv;
const vec3 BG = vec3(0.055, 0.039, 0.047);
const vec3 SURF = vec3(0.090, 0.067, 0.078);
const vec3 ROSE = vec3(0.914, 0.639, 0.706);
const vec3 GLOW = vec3(0.780, 0.357, 0.471);
const vec3 GOLD = vec3(0.804, 0.682, 0.478);
${FBM2D}
vec2 aspectUV(){ vec2 p = v_uv; p.x *= u_res.x / u_res.y; return p; }
vec2 mouseP(){ vec2 m = u_mouse; m.x *= u_res.x / u_res.y; return m; }
vec3 finish(vec3 c){
  vec2 q = v_uv - 0.5;
  c *= 1.0 - dot(q, q) * 1.1;                    // vignette
  c += (hash12(gl_FragCoord.xy + u_time) - 0.5) * 0.018; // dither / grain
  return c;
}
`;

const SILK = /* glsl */ `${HEAD}
void main(){
  vec2 p = aspectUV() * 1.6;
  vec2 m = mouseP() * 1.6;
  float t = u_time * 0.06;
  float md = length(p - m);
  p += (p - m) * u_hover * 0.35 * exp(-md * 2.5);
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.5 * q + vec2(8.3, 2.8)));
  float v = fbm(p + 3.0 * r);
  vec3 c = mix(BG, SURF * 1.6, smoothstep(0.2, 0.7, v));
  c = mix(c, GLOW * 0.55, smoothstep(0.5, 0.85, v) * (0.7 + u_hover * 0.3));
  c += ROSE * pow(smoothstep(0.62, 0.95, v), 3.0) * 0.55;
  float crease = 1.0 - smoothstep(0.0, 0.025, abs(length(r) - 0.9));
  c += GOLD * crease * 0.35;
  gl_FragColor = vec4(finish(c), 1.0);
}
`;

const CONTOURS = /* glsl */ `${HEAD}
void main(){
  vec2 p = aspectUV();
  vec2 m = mouseP();
  float f = fbm(p * 1.7 + vec2(u_time * 0.025, -u_time * 0.018));
  f += u_hover * 0.22 * exp(-length(p - m) * 5.0);   // the terrain lifts under the pointer
  float bands = 14.0;
  float g = fract(f * bands);
  float w = 1.4 * bands / u_res.y;                    // ~1.4px lines
  float line = 1.0 - smoothstep(0.0, w * 6.0, min(g, 1.0 - g));
  float major = step(0.5, fract(floor(f * bands) * 0.2 + 0.01));
  vec3 c = mix(BG, SURF * 1.5, smoothstep(0.3, 0.8, f));
  c += GLOW * smoothstep(0.55, 0.9, f) * 0.35;
  c = mix(c, mix(GOLD * 0.55, ROSE, major * 0.6), line * (0.55 + 0.45 * u_hover));
  gl_FragColor = vec4(finish(c), 1.0);
}
`;

const LATTICE = /* glsl */ `${HEAD}
void main(){
  vec2 p = aspectUV();
  vec2 m = mouseP();
  float cells = 26.0;
  vec2 warp = vec2(fbm(p * 2.0 + u_time * 0.05), fbm(p * 2.0 - u_time * 0.04)) - 0.5;
  vec2 g = p * cells + warp * 3.0;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 cellP = (id + 0.5 - warp * 3.0) / cells;
  float d = length(cellP - m);
  float wave = 0.5 + 0.5 * sin(length(cellP - vec2(0.9, 0.3)) * 18.0 - u_time * 1.2);
  float energy = wave * 0.55 + u_hover * exp(-d * 7.0) * 1.2;
  float r = mix(0.06, 0.2, clamp(energy, 0.0, 1.0));
  float dotm = 1.0 - smoothstep(r - 0.04, r, length(f));
  vec3 col = mix(GOLD * 0.5, ROSE, smoothstep(0.4, 1.0, energy));
  vec3 c = BG + GLOW * 0.12 * (1.0 - v_uv.y);
  c = mix(c, col, dotm * (0.35 + 0.65 * clamp(energy, 0.0, 1.0)));
  gl_FragColor = vec4(finish(c), 1.0);
}
`;

const RINGS = /* glsl */ `${HEAD}
void main(){
  vec2 p = aspectUV();
  vec2 a = vec2(0.35 + 0.1 * sin(u_time * 0.2), 0.45 + 0.08 * cos(u_time * 0.17));
  a.x *= u_res.x / u_res.y;
  vec2 b = mix(vec2(1.25, 0.6), mouseP(), u_hover);
  float da = length(p - a);
  float db = length(p - b);
  float ra = sin(da * 70.0 - u_time * 0.9);
  float rb = sin(db * 70.0 + u_time * 0.7);
  float w = 70.0 * 2.0 / u_res.y;
  float la = 1.0 - smoothstep(0.0, w * 8.0, abs(ra));
  float lb = 1.0 - smoothstep(0.0, w * 8.0, abs(rb));
  float moire = la * lb;
  vec3 c = BG + SURF * 0.6 * smoothstep(1.2, 0.0, da);
  c += GOLD * la * 0.22 * smoothstep(1.1, 0.1, da);
  c += GLOW * lb * 0.18 * smoothstep(1.2, 0.0, db);
  c += ROSE * moire * (0.8 + u_hover * 0.6);
  gl_FragColor = vec4(finish(c), 1.0);
}
`;

const CELLS = /* glsl */ `${HEAD}
void main(){
  vec2 p = aspectUV() * 4.2;
  vec2 m = mouseP() * 4.2;
  vec2 ip = floor(p);
  vec2 fp = fract(p);
  float f1 = 8.0, f2 = 8.0;
  vec2 nearest = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 o = vec2(float(i), float(j));
    vec2 h = hash22(ip + o);
    vec2 pt = o + 0.5 + 0.42 * sin(u_time * 0.35 + 6.2831 * h);
    float d = length(pt - fp);
    if (d < f1) { f2 = f1; f1 = d; nearest = ip + pt; }
    else if (d < f2) { f2 = d; }
  }
  float edge = f2 - f1;
  float md = length(nearest - m);
  float lit = exp(-md * 0.9) * u_hover;
  vec3 c = mix(SURF * 1.4, BG, smoothstep(0.0, 0.7, f1));
  c += GLOW * (0.12 + lit * 0.45) * (1.0 - smoothstep(0.0, 0.6, f1));
  c = mix(ROSE * (0.55 + lit * 0.6), c, smoothstep(0.0, 0.06, edge));
  c += GOLD * (1.0 - smoothstep(0.0, 0.05, f1)) * 0.7;
  gl_FragColor = vec4(finish(c), 1.0);
}
`;

export const COVER_SHADERS = [SILK, CONTOURS, LATTICE, RINGS, CELLS];

export const COVER_VS = /* glsl */ `
attribute vec2 a_pos;
varying vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

/** CSS fallbacks if WebGL is unavailable. */
export const COVER_FALLBACKS = [
  "radial-gradient(120% 90% at 70% 30%, #4a1f2c 0%, #171114 55%, #0e0a0c 100%)",
  "repeating-radial-gradient(circle at 30% 60%, #171114 0 14px, #2b2226 15px 16px)",
  "radial-gradient(circle, #cdae7a33 1.5px, transparent 2px) 0 0/22px 22px, #0e0a0c",
  "repeating-radial-gradient(circle at 35% 45%, #0e0a0c 0 10px, #cdae7a22 11px 12px)",
  "radial-gradient(80% 80% at 40% 40%, #c75b7833, #0e0a0c)",
];
