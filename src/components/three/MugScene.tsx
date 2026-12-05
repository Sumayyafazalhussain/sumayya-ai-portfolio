"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Rotation the traveller writes every scroll tick; read (and smoothed) on each frame. */
export type MugMotion = { rotY: number; tilt: number };

const CARBON = "#3a3b3e";
const FLAME = "#d84d27";
const TANGERINE = "#f18a45";

/** Outer wall, rounded lip and inner wall of the mug, turned on a lathe. */
function useBodyGeometry() {
  return useMemo(() => {
    const p: THREE.Vector2[] = [];
    // inner floor → inner wall → lip → outer wall → base
    p.push(new THREE.Vector2(0, 0.1), new THREE.Vector2(0.41, 0.1), new THREE.Vector2(0.43, 0.14));
    p.push(new THREE.Vector2(0.44, 0.96));
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI - (i / 8) * Math.PI; // half-round lip from inside to outside
      p.push(new THREE.Vector2(0.47 + Math.cos(a) * 0.03, 0.96 + Math.sin(a) * 0.03));
    }
    p.push(new THREE.Vector2(0.5, 0.08), new THREE.Vector2(0.48, 0.01), new THREE.Vector2(0.44, 0), new THREE.Vector2(0, 0));
    const g = new THREE.LatheGeometry(p, 72);
    g.computeVertexNormals();
    return g;
  }, []);
}

/** Soft round contact shadow painted once onto a small canvas. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.75)");
    g.addColorStop(0.5, "rgba(0,0,0,0.3)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

const steamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const steamFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  void main() {
    float y = vUv.y;
    float t = uTime * 0.9 + uSeed;
    // a wisp that sways more the higher it rises
    float cx = 0.5 + sin(y * 5.5 - t * 1.6) * 0.13 * y + sin(y * 11.0 - t * 2.3) * 0.04 * y;
    float w = 0.05 + 0.1 * y;
    float d = (vUv.x - cx) / w;
    float a = exp(-d * d);
    // rises out of the cup and thins away
    a *= smoothstep(0.0, 0.18, y) * (1.0 - smoothstep(0.45, 1.0, y));
    // breathing, so the wisp comes and goes
    a *= 0.55 + 0.45 * sin(t * 0.8 + y * 3.0);
    gl_FragColor = vec4(0.96, 0.93, 0.88, a * 0.32);
  }
`;

function Steam({ x, seed }: { x: number; seed: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSeed: { value: seed } }), [seed]);
  useFrame((_, dt) => {
    if (mat.current) mat.current.uniforms.uTime.value += Math.min(dt, 0.05);
  });
  return (
    <mesh position={[x, 1.48, 0.05]}>
      <planeGeometry args={[0.7, 1.05]} />
      <shaderMaterial ref={mat} vertexShader={steamVertex} fragmentShader={steamFragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}

function Mug({ motion }: { motion: { current: MugMotion } }) {
  const group = useRef<THREE.Group>(null);
  const body = useBodyGeometry();
  const shadow = useShadowTexture();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 6); // natural easing towards the scroll-driven target
    const idle = Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
    g.rotation.y += (motion.current.rotY + idle - g.rotation.y) * k;
    g.rotation.z += (motion.current.tilt - g.rotation.z) * k;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0.04, 0.002, 0]}>
        <planeGeometry args={[1.9, 1.9]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={0.9} />
      </mesh>
      <group ref={group}>
        <mesh geometry={body}>
          <meshStandardMaterial color={CARBON} roughness={0.82} metalness={0.04} side={THREE.DoubleSide} />
        </mesh>
        {/* coffee */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.84, 0]}>
          <circleGeometry args={[0.436, 48]} />
          <meshStandardMaterial color="#26150c" roughness={0.25} metalness={0} />
        </mesh>
        {/* thin Flame rim */}
        <mesh rotation-x={Math.PI / 2} position={[0, 0.992, 0]}>
          <torusGeometry args={[0.47, 0.012, 10, 96]} />
          <meshStandardMaterial color={FLAME} emissive={FLAME} emissiveIntensity={0.55} roughness={0.4} />
        </mesh>
        {/* handle */}
        <mesh position={[0.5, 0.5, 0]} rotation-z={-Math.PI / 2} scale={[1.12, 1, 1]}>
          <torusGeometry args={[0.2, 0.052, 16, 40, Math.PI]} />
          <meshStandardMaterial color={CARBON} roughness={0.82} metalness={0.04} />
        </mesh>
      </group>
      <Steam x={-0.08} seed={0} />
      <Steam x={0.12} seed={2.7} />
    </>
  );
}

function Rig() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.lookAt(0, 0.82, 0);
  }, [camera]);
  return null;
}

/** Fires once the first frame has been drawn. */
function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

/**
 * The travelling coffee mug: matte carbon ceramic, a thin Flame rim, warm key light with Flame and Tangerine rim
 * lights, a soft contact shadow and two wisps of steam. No logos or text.
 */
export default function MugScene({ motion, active, onReady }: { motion: { current: MugMotion }; active: boolean; onReady: () => void }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.55, 3.7], fov: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ background: "transparent" }}
    >
      <Rig />
      <hemisphereLight args={["#f5ede1", "#171819", 0.9]} />
      <directionalLight position={[-2.5, 3, 3]} intensity={2.4} color="#fff3e6" />
      <directionalLight position={[2.6, 1.6, -2.2]} intensity={3.2} color={FLAME} />
      <directionalLight position={[-2.8, 1.2, -2]} intensity={1.6} color={TANGERINE} />
      <Mug motion={motion} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
