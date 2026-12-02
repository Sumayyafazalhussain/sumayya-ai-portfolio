"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { SIMPLEX3D } from "@/lib/glsl";
import { heroState } from "@/lib/heroState";
import { getMotionProfile } from "@/lib/device";

const vertex = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform vec2 uMouse;
uniform float uIntro;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
${SIMPLEX3D}

mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }

vec3 deform(vec3 p){
  float t = uTime * 0.16;
  float freq = mix(0.95, 1.7, uMorph);
  float amp = mix(0.3, 0.5, uMorph);
  vec3 dir = normalize(p);
  // twist with scroll
  p = rotY(p.y * uMorph * 1.3) * p;
  float n = snoise(p * freq + vec3(t, t * 0.7, -t));
  n += 0.35 * snoise(p * freq * 2.3 + vec3(-t * 1.4, t, t * 0.5));
  // pointer bulge: surface leans toward the cursor
  vec3 m = normalize(vec3(uMouse * 1.2, 0.9));
  float lean = pow(max(dot(dir, m), 0.0), 3.0) * 0.28 * length(uMouse);
  float d = n * amp + lean;
  vDisp = n;
  return p + dir * d * uIntro;
}

void main(){
  vec3 p = position;
  vec3 n = normalize(normal);
  vec3 tangent = normalize(cross(n, abs(n.y) > 0.99 ? vec3(1.0,0.0,0.0) : vec3(0.0,1.0,0.0)));
  vec3 bitangent = normalize(cross(n, tangent));
  float e = 0.01;
  vec3 p0 = deform(p);
  vec3 p1 = deform(p + tangent * e);
  vec3 p2 = deform(p + bitangent * e);
  vec3 dn = normalize(cross(p1 - p0, p2 - p0));
  vec4 world = modelMatrix * vec4(p0, 1.0);
  vNormal = normalize(mat3(modelMatrix) * dn);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const fragment = /* glsl */ `
uniform vec3 uRose;
uniform vec3 uGlow;
uniform vec3 uGold;
uniform vec3 uBase;
uniform float uIntro;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;

void main(){
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vView);
  float NdV = max(dot(N, V), 0.0);
  float fres = pow(1.0 - NdV, 2.6);

  // key: deep rose from upper left, rim: champagne from lower right
  vec3 L1 = normalize(vec3(-0.8, 0.7, 0.6));
  vec3 L2 = normalize(vec3(0.9, -0.4, 0.3));
  float d1 = max(dot(N, L1), 0.0);
  float d2 = max(dot(N, L2), 0.0);
  vec3 R = reflect(-V, N);
  float s1 = pow(max(dot(R, L1), 0.0), 28.0);
  float s2 = pow(max(dot(R, L2), 0.0), 40.0);

  // liquid-glass studio bands from the reflection vector
  float band = smoothstep(0.55, 0.95, R.y * 0.5 + 0.5 + vDisp * 0.08);
  float under = smoothstep(0.7, 1.0, -R.y * 0.5 + 0.5);

  vec3 col = uBase;
  // dark liquid glass: colour lives only in rims and highlights
  col += uGlow * d1 * 0.22;
  col += uGold * d2 * 0.06;
  col += uRose * band * 0.14;
  col += uGold * under * 0.08;
  col += uRose * s1 * 0.85 + uGold * s2 * 1.05;
  col += mix(uGlow, uGold, smoothstep(-0.3, 0.7, N.x)) * fres * 0.95;
  col *= uIntro;
  gl_FragColor = vec4(col, 1.0);
}
`;

const srgb = (hex: string) => {
  const c = new THREE.Color();
  const n = parseInt(hex.slice(1), 16);
  return c.setRGB(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, THREE.LinearSRGBColorSpace);
};

function Blob({ detail, reduced, onReady }: { detail: number; reduced: boolean; onReady: () => void }) {
  const mesh = useRef<THREE.Mesh>(null);
  const { viewport, size, gl, scene, camera } = useThree();

  // compile shaders off the main thread (KHR_parallel_shader_compile) before the first frame
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .then(() => alive && onReady());
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onReady]);
  const smooth = useRef({ mx: 0, my: 0, morph: 0 });
  const material = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 6 },
      uMorph: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uIntro: { value: reduced ? 1 : 0 },
      uRose: { value: srgb("#E9A3B4") },
      uGlow: { value: srgb("#C75B78") },
      uGold: { value: srgb("#CDAE7A") },
      uBase: { value: srgb("#120A0E") },
    }),
    [reduced],
  );

  useFrame((_, dt) => {
    const m = mesh.current;
    const mat = material.current;
    if (!m || !mat) return;
    const u = mat.uniforms as typeof uniforms;
    const s = smooth.current;
    const k = 1 - Math.pow(0.001, dt);
    s.mx += (heroState.mx - s.mx) * k * 0.6;
    s.my += (heroState.my - s.my) * k * 0.6;
    s.morph += (heroState.scroll - s.morph) * k;
    u.uTime.value += reduced ? 0 : dt;
    u.uMorph.value = s.morph;
    u.uMouse.value.set(s.mx, s.my);
    u.uIntro.value = reduced ? 1 : u.uIntro.value + (heroState.intro - u.uIntro.value) * k * 0.5;

    // place the form behind the portrait; drift and tilt toward the pointer
    const mobile = size.width < 1024;
    const baseScale = (mobile ? Math.min(viewport.width * 0.36, viewport.height * 0.17) : viewport.height * 0.205) * (1 + s.morph * 0.25);
    const ax = (heroState.anchorX - 0.5) * viewport.width;
    const ay = (0.5 - heroState.anchorY) * viewport.height;
    m.position.x = ax + s.mx * 0.18 - (mobile ? 0 : baseScale * 0.55);
    m.position.y = ay + s.my * 0.12 - baseScale * 0.25 + s.morph * viewport.height * 0.12;
    m.scale.setScalar(baseScale * (0.82 + u.uIntro.value * 0.18));
    m.rotation.y = u.uTime.value * 0.05 + s.mx * 0.4 + s.morph * 1.2;
    m.rotation.x = -s.my * 0.3 + s.morph * 0.6;
  });

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[1, detail]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

/** Full-bleed hero backdrop: a slow liquid form in rose and champagne light, with soft bloom. */
export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const [profile] = useState(getMotionProfile);

  useEffect(() => {
    let onScreen = true;
    const update = () => setActive(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    });
    io.observe(wrap.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const frameloop = !ready ? "never" : profile.reduced ? "demand" : active ? "always" : "never";

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas
        flat
        linear
        frameloop={frameloop}
        dpr={profile.lowPower ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 32 }}
        gl={{ antialias: !profile.lowPower, alpha: false, powerPreference: "high-performance", stencil: false }}
        onCreated={({ gl }) => gl.setClearColor(srgb("#0E0A0C"), 1)}
      >
        <Blob detail={profile.lowPower ? 20 : 56} reduced={profile.reduced} onReady={onReady} />
        {!profile.lowPower && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.42} luminanceSmoothing={0.35} radius={0.75} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
