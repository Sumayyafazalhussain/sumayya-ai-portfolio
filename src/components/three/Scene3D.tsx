"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import { CatmullRomCurve3, TubeGeometry, Vector3, type Group } from "three";
import { SFH_CENTER, SFH_D, SFH_ROTATE, SFH_STROKE } from "@/lib/sfh";

/* Palette */
const WINE = "#6B1F2E";
const CREAM = "#F2E4D4";
const PINK = "#D9A6A9";
const BLUSH = "#E9C6C4";

export type SceneVariant = "hero" | "about" | "contact";

type Props = {
  variant: SceneVariant;
  /** render loop runs only while on screen */
  active: boolean;
  lowPower: boolean;
  reduced: boolean;
  onReady?: () => void;
};

/* shared pointer: window-wide (-1..1) and relative to the hero canvas (-1..1, y up) */
const pointer = { x: 0, y: 0, cx: 9, cy: 9 };
let heroRect: DOMRect | null = null;

function Ceramic({ color, roughness = 0.26 }: { color: string; roughness?: number }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      metalness={0.02}
      clearcoat={1}
      clearcoatRoughness={0.12}
      sheen={0.4}
      sheenColor={BLUSH}
    />
  );
}

/** Soft studio light: big softboxes + a rim ring, rendered once into an env map (no network). */
function Studio() {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={2} color="#fff4ec" />
      <directionalLight position={[-5, -2, 2]} intensity={0.5} color={PINK} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 4]} scale={[8, 3, 1]} color="#fff6ef" />
        <Lightformer form="rect" intensity={1.2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} color={PINK} />
        <Lightformer form="ring" intensity={1.4} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={3} color="#ffffff" />
      </Environment>
    </>
  );
}

/** One floating object: anchored in viewport-relative coordinates, drifts with scroll and leans to the pointer. */
function Floater({
  at,
  depth,
  children,
  speed = 1,
  rotate = [0, 0, 0],
  spin = true,
  reduced,
}: {
  at: [number, number];
  depth: number;
  children: ReactNode;
  speed?: number;
  rotate?: [number, number, number];
  spin?: boolean;
  reduced: boolean;
}) {
  const g = useRef<Group>(null);
  const { viewport } = useThree();
  const bx = at[0] * viewport.width;
  const by = at[1] * viewport.height;

  const base = useRef(rotate);
  const spun = useRef(0);
  useFrame((_, dt) => {
    const o = g.current;
    if (!o) return;
    const scroll = window.scrollY / window.innerHeight;
    // pointer proximity (canvas space): nearby objects recede and twist away, never sideways into the photo
    const px = (pointer.cx * viewport.width) / 2;
    const py = (pointer.cy * viewport.height) / 2;
    const d = Math.hypot(px - o.position.x, py - o.position.y);
    const near = Math.max(0, 1 - d / 1.1);
    const tx = bx + pointer.x * 0.18 * depth;
    const ty = by - pointer.y * 0.14 * depth + scroll * viewport.height * 0.22 * depth;
    const tz = -near * 0.9;
    const k = 1 - Math.exp(-dt * 3);
    o.position.x += (tx - o.position.x) * k;
    o.position.y += (ty - o.position.y) * k;
    o.position.z += (tz - o.position.z) * (1 - Math.exp(-dt * 5));
    if (!reduced && spin) spun.current += dt * 0.12 * speed;
    // scroll turns every object; pointer proximity adds a quick twist
    const [rx, ry, rz] = base.current;
    o.rotation.x += (rx + scroll * 1.1 * speed + near * 0.6 - o.rotation.x) * k;
    o.rotation.y += (ry + spun.current + near * 0.9 - o.rotation.y) * k;
    o.rotation.z = rz;
  });

  return (
    <group ref={g} position={[bx, by, 0]} rotation={rotate}>
      <Float speed={reduced ? 0 : 1.2 * speed} rotationIntensity={reduced ? 0 : spin ? 0.5 : 0.18} floatIntensity={reduced ? 0 : 0.6}>
        {children}
      </Float>
    </group>
  );
}

/** Samples each stroke of the SFH path into points (local units, y up, centred, rotated like the logo). */
function sfhStrokes() {
  const ns = "http://www.w3.org/2000/svg";
  const subs = SFH_D.split(/(?=M)/);
  const a = (-SFH_ROTATE * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return subs.map((d) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    const len = p.getTotalLength();
    const n = Math.max(2, Math.ceil(len / 2));
    const pts: Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const q = p.getPointAtLength((len * i) / n);
      const x = q.x - SFH_CENTER[0];
      const y = -(q.y - SFH_CENTER[1]);
      pts.push(new Vector3(x * cos - y * sin, x * sin + y * cos, 0));
    }
    return pts;
  });
}

/** Soft 3D SFH: the logo's strokes as glossy rounded tubes with spherical caps. */
function Monogram({ size = 1.5, color = CREAM }: { size?: number; color?: string }) {
  const parts = useMemo(
    () =>
      sfhStrokes().map((pts) => ({
        geo: new TubeGeometry(new CatmullRomCurve3(pts, false, "catmullrom", 0), Math.max(8, pts.length), SFH_STROKE / 2, 18, false),
        a: pts[0],
        b: pts[pts.length - 1],
      })),
    [],
  );
  return (
    <group scale={size / 120}>
      {parts.map((p, i) => (
        <group key={i}>
          <mesh geometry={p.geo}>
            <Ceramic color={color} roughness={0.28} />
          </mesh>
          {[p.a, p.b].map((v, j) => (
            <mesh key={j} position={v}>
              <sphereGeometry args={[SFH_STROKE / 2, 20, 20]} />
              <Ceramic color={color} roughness={0.28} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Glass() {
  return (
    <meshPhysicalMaterial
      color="#f7dfe0"
      roughness={0.08}
      metalness={0}
      transmission={1}
      thickness={0.6}
      ior={1.35}
      clearcoat={1}
      attenuationColor={PINK}
      attenuationDistance={1.4}
    />
  );
}

/** Lean the whole rig gently toward the pointer. */
function Rig({ children, strength = 1 }: { children: ReactNode; strength?: number }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    const o = g.current;
    if (!o) return;
    const k = 1 - Math.exp(-dt * 2.5);
    o.rotation.y += (pointer.x * 0.22 * strength - o.rotation.y) * k;
    o.rotation.x += (pointer.y * 0.12 * strength - o.rotation.x) * k;
  });
  return <group ref={g}>{children}</group>;
}

type Spec = { at: [number, number]; depth: number; speed?: number; rotate?: [number, number, number]; spin?: boolean; heavy?: boolean; node: ReactNode };

function HeroObjects({ lowPower, reduced }: { lowPower: boolean; reduced: boolean }) {
  // x/y are fractions of the canvas viewport (0,0 = centre). Everything sits around the edges and
  // the photo is layered in front of the canvas, so no object can ever cover the face or the text.
  const specs = useMemo<Spec[]>(
    () => [
      { at: [-0.27, 0.28], depth: 1.2, rotate: [0.18, 0.35, 0], spin: false, node: <Monogram size={lowPower ? 1.0 : 1.12} /> },
      {
        at: [0.35, 0.33],
        depth: 1.6,
        speed: 1.2,
        rotate: [1.1, 0.3, 0],
        node: (
          <mesh>
            <torusGeometry args={[0.36, 0.15, 40, 96]} />
            <Ceramic color={PINK} roughness={0.22} />
          </mesh>
        ),
      },
      {
        at: [0.37, -0.31],
        depth: 0.9,
        node: (
          <mesh>
            <sphereGeometry args={[0.31, 64, 64]} />
            {reduced ? <Ceramic color={WINE} roughness={0.2} /> : <MeshDistortMaterial color={WINE} roughness={0.18} metalness={0.05} distort={0.32} speed={1.6} />}
          </mesh>
        ),
      },
      {
        at: [-0.37, -0.3],
        depth: 1.4,
        speed: 0.8,
        rotate: [0.5, 0.6, 0.2],
        node: (
          <RoundedBox args={[0.56, 0.56, 0.56]} radius={0.14} smoothness={4}>
            <Ceramic color={BLUSH} roughness={0.3} />
          </RoundedBox>
        ),
      },
      {
        at: [0.12, 0.4],
        depth: 0.7,
        speed: 1.4,
        rotate: [0.3, 0, 0.9],
        heavy: true,
        node: (
          <mesh>
            <capsuleGeometry args={[0.13, 0.42, 12, 32]} />
            <Glass />
          </mesh>
        ),
      },
      {
        at: [-0.38, 0.0],
        depth: 1.8,
        speed: 1.1,
        rotate: [0.9, 0.2, 0],
        heavy: true,
        node: (
          <mesh>
            <torusGeometry args={[0.19, 0.072, 24, 64]} />
            <Ceramic color={WINE} roughness={0.24} />
          </mesh>
        ),
      },
      {
        at: [0.39, -0.04],
        depth: 0.6,
        speed: 0.9,
        heavy: true,
        node: (
          <mesh>
            <sphereGeometry args={[0.12, 32, 32]} />
            <Ceramic color={CREAM} roughness={0.2} />
          </mesh>
        ),
      },
    ],
    [lowPower, reduced],
  );

  return (
    <Rig>
      {specs
        .filter((s) => !(lowPower && s.heavy))
        .map((s, i) => (
          <Floater key={i} at={s.at} depth={s.depth} speed={s.speed} rotate={s.rotate} spin={s.spin} reduced={reduced}>
            {s.node}
          </Floater>
        ))}
    </Rig>
  );
}

/** Small accent cluster reused in About and Contact: same materials, one slow rotation. */
function AccentObjects({ reduced }: { reduced: boolean }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current && !reduced) g.current.rotation.y += dt * 0.25;
  });
  return (
    <Rig strength={0.6}>
      <group ref={g} rotation={[0.35, 0, 0]}>
        <Float speed={reduced ? 0 : 1.4} rotationIntensity={reduced ? 0 : 0.6} floatIntensity={reduced ? 0 : 0.5}>
          <mesh rotation={[0.55, 0.35, 0]}>
            <torusGeometry args={[0.85, 0.3, 48, 120]} />
            <Ceramic color={PINK} roughness={0.2} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.42, 48, 48]} />
            <Ceramic color={WINE} roughness={0.18} />
          </mesh>
          <RoundedBox args={[0.36, 0.36, 0.36]} radius={0.09} smoothness={4} position={[0.95, 0.75, 0.2]} rotation={[0.6, 0.4, 0]}>
            <Ceramic color={CREAM} />
          </RoundedBox>
        </Float>
      </group>
    </Rig>
  );
}

function Ready({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => onReady?.());
  });
  return null;
}

export default function Scene3D({ variant, active, lowPower, reduced, onReady }: Props) {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (variant === "hero" && heroRect) {
        pointer.cx = ((e.clientX - heroRect.left) / heroRect.width) * 2 - 1;
        pointer.cy = -(((e.clientY - heroRect.top) / heroRect.height) * 2 - 1);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [variant]);

  const hero = variant === "hero";
  return (
    <Canvas
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, hero ? 6 : 5], fov: 35 }}
      gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        // production: skip per-program error checks (faster compiles, no driver-specific info logs)
        gl.debug.checkShaderErrors = false;
        if (hero) {
          const el = gl.domElement;
          const update = () => (heroRect = el.getBoundingClientRect());
          update();
          window.addEventListener("scroll", update, { passive: true });
          window.addEventListener("resize", update);
        }
      }}
    >
      <Studio />
      {hero ? <HeroObjects lowPower={lowPower} reduced={reduced} /> : <AccentObjects reduced={reduced} />}
      <Ready onReady={onReady} />
    </Canvas>
  );
}
