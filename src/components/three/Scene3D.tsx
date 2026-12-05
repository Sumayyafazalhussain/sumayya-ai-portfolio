"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import {
  CanvasTexture,
  SRGBColorSpace,
  type Group,
  type MeshBasicMaterial,
} from "three";

/* Carbon / Flame palette */
const CARBON = "#171819";
const GRAPHITE = "#343536";
const STONE = "#6B6259";
const FLAME = "#D84D27";
const TANGERINE = "#F18A45";
const PEARL = "#F5EDE1";
const PEARL_DIM = "#D4CDC3";

export type SceneVariant = "hero";

type Props = {
  variant: SceneVariant;
  /** render loop runs only while on screen */
  active: boolean;
  lowPower: boolean;
  reduced: boolean;
  onReady?: () => void;
};

/* shared pointer: window-wide (-1..1) */
const pointer = { x: 0, y: 0 };

/* ───────── The live screen: a code editor and a small AI dashboard, drawn into a canvas texture ───────── */

const CODE = [
  "from fastapi import FastAPI",
  "from langchain.agents import create_agent",
  "",
  "app = FastAPI()",
  "agent = create_agent(",
  '    model="gpt-4o",',
  "    tools=[search_docs, run_sql],",
  ")",
  "",
  '@app.post("/ask")',
  "async def ask(q: Query):",
  "    answer = await agent.ainvoke(q.text)",
  '    return {"answer": answer}',
];
const TOTAL = CODE.reduce((n, l) => n + l.length + 1, 0);
const CPS = 34; // typed characters per second
const LOOP = TOTAL / CPS + 4.5;

function cssFont(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** Draws one line with simple syntax colours: strings, decorators and keywords. Returns the end x. */
function drawCode(
  g: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
) {
  const re =
    /("[^"]*"?)|(@\w+(?:\.\w+)?)|\b(from|import|async|def|await|return)\b/g;
  const parts: { t: string; c: string }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push({ t: line.slice(last, m.index), c: PEARL });
    parts.push({ t: m[0], c: m[1] ? "#F7B183" : m[2] ? FLAME : TANGERINE });
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push({ t: line.slice(last), c: PEARL });
  let cx = x;
  for (const p of parts) {
    g.fillStyle = p.c;
    g.fillText(p.t, cx, y);
    cx += g.measureText(p.t).width;
  }
  return cx;
}

function useScreenTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 800;
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

type Fonts = { mono: string; sans: string };

/** Paints one frame of the screen at time t (seconds). */
function drawScreen(canvas: HTMLCanvasElement, fonts: Fonts, t: number) {
  const g = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;
  g.fillStyle = "#0F1011";
  g.fillRect(0, 0, W, H);

  // window chrome
  g.fillStyle = CARBON;
  g.fillRect(0, 0, W, 54);
  [FLAME, TANGERINE, STONE].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(30 + i * 24, 27, 7, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = "#232425";
  g.beginPath();
  g.roundRect(120, 12, 170, 42, 8);
  g.fill();
  g.font = `500 20px ${fonts.mono}`;
  g.fillStyle = PEARL;
  g.fillText("agent.py", 146, 40);
  g.fillStyle = PEARL_DIM;
  g.fillText("api.ts", 322, 40);
  g.fillStyle = TANGERINE;
  g.fillText("● main", W - 130, 36);

  // editor: code typing itself
  const typed = Math.floor((t % LOOP) * CPS);
  let left = typed;
  g.font = `400 23px ${fonts.mono}`;
  const x0 = 86;
  let caret: [number, number] = [x0, 104 + CODE.length * 36];
  CODE.forEach((line, i) => {
    const y = 104 + i * 36;
    g.fillStyle = STONE;
    g.fillText(String(i + 1).padStart(2, " "), 26, y);
    if (left <= 0) return;
    const end = drawCode(g, line.slice(0, Math.min(line.length, left)), x0, y);
    if (left <= line.length) caret = [end, y];
    left -= line.length + 1;
  });
  if (Math.floor(t * 2.2) % 2 === 0) {
    g.fillStyle = TANGERINE;
    g.fillRect(caret[0] + 2, caret[1] - 20, 11, 26);
  }

  // terminal strip
  const ty = H - 120;
  g.fillStyle = CARBON;
  g.fillRect(0, ty, 760, 120);
  g.fillStyle = "#2A2B2C";
  g.fillRect(0, ty, 760, 2);
  g.font = `400 20px ${fonts.mono}`;
  g.fillStyle = STONE;
  g.fillText("TERMINAL", 26, ty + 36);
  const done = typed >= TOTAL;
  g.fillStyle = PEARL_DIM;
  g.fillText("$ docker compose up -d --build", 26, ty + 72);
  if (done) {
    g.fillStyle = TANGERINE;
    g.fillText("✓ deployed · api ready on :8000", 26, ty + 102);
  }

  // dashboard panel
  const px = 790;
  g.fillStyle = "#151617";
  g.fillRect(px - 20, 54, W - px + 20, H - 54);
  const card = (y: number, h: number, title: string) => {
    g.fillStyle = "#1D1E1F";
    g.beginPath();
    g.roundRect(px, y, W - px - 26, h, 16);
    g.fill();
    g.font = `600 18px ${fonts.sans}`;
    g.fillStyle = PEARL_DIM;
    g.fillText(title, px + 22, y + 36);
  };

  // requests: animated bars
  card(80, 250, "Requests / day");
  g.font = `700 44px ${fonts.sans}`;
  g.fillStyle = PEARL;
  g.fillText("1,000+", px + 22, 172);
  for (let i = 0; i < 12; i++) {
    const h = 40 + (Math.sin(t * 1.6 + i * 0.7) * 0.5 + 0.5) * 70;
    const by = 310 - h;
    const grd = g.createLinearGradient(0, by, 0, by + h);
    grd.addColorStop(0, i === 11 ? TANGERINE : FLAME);
    grd.addColorStop(1, "rgba(216,77,39,0.15)");
    g.fillStyle = grd;
    g.beginPath();
    g.roundRect(px + 22 + i * 34, by, 22, h, 5);
    g.fill();
  }

  // uptime: a live line
  card(352, 210, "Uptime");
  g.font = `700 44px ${fonts.sans}`;
  g.fillStyle = PEARL;
  g.fillText("99%", px + 22, 444);
  g.strokeStyle = TANGERINE;
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const lx = px + 22 + i * 10.3;
    const ly = 520 - (Math.sin(t * 1.2 + i * 0.45) * 0.5 + 0.5) * 34;
    if (i === 0) g.moveTo(lx, ly);
    else g.lineTo(lx, ly);
  }
  g.stroke();

  // agent status
  card(584, 160, "Agent");
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  g.fillStyle = `rgba(241,138,69,${0.25 + pulse * 0.35})`;
  g.beginPath();
  g.arc(px + 34, 680, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = TANGERINE;
  g.beginPath();
  g.arc(px + 34, 680, 7, 0, Math.PI * 2);
  g.fill();
  g.font = `500 21px ${fonts.mono}`;
  g.fillStyle = PEARL;
  g.fillText(done ? "online · 2 tools" : "deploying…", px + 60, 687);
}

/** Soft round shadow on the "desk" under the laptop. */
function useShadowTexture() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(0.55, "rgba(0,0,0,0.35)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new CanvasTexture(c);
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Keyboard deck: a key grid drawn once into a texture. */
function useKeysTexture() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 360;
    const g = c.getContext("2d")!;
    g.fillStyle = "#1D1E1F";
    g.fillRect(0, 0, c.width, c.height);
    const rows = 5;
    const cols = 14;
    const pad = 8;
    const kw = (c.width - pad * (cols + 1)) / cols;
    const kh = (c.height - pad * (rows + 1)) / rows;
    g.fillStyle = "#121314";
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        if (r === rows - 1 && k > 3 && k < 10) continue; // the space bar is drawn below
        g.beginPath();
        g.roundRect(pad + k * (kw + pad), pad + r * (kh + pad), kw, kh, 8);
        g.fill();
      }
    }
    g.beginPath();
    g.roundRect(
      pad + 4 * (kw + pad),
      pad + (rows - 1) * (kh + pad),
      6 * kw + 5 * pad,
      kh,
      8,
    );
    g.fill();
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/* ───────── Materials & light ───────── */

/** Anodised graphite: catches the Flame and Tangerine rim light along its edges. */
function Anodised({
  color = GRAPHITE,
  roughness = 0.34,
}: {
  color?: string;
  roughness?: number;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      metalness={0.75}
      clearcoat={0.4}
      clearcoatRoughness={0.25}
    />
  );
}

/** Studio light: a soft key from the front, Flame and Tangerine rims from behind, baked once into an env map. */
function Studio() {
  return (
    <>
      <ambientLight intensity={0.35} color="#FFEFE2" />
      <directionalLight position={[2, 5, 6]} intensity={1.5} color="#FFF1E4" />
      <directionalLight
        position={[-5, 2.5, -4]}
        intensity={2.6}
        color={FLAME}
      />
      <directionalLight
        position={[5, 2, -3]}
        intensity={2.1}
        color={TANGERINE}
      />
      <pointLight
        position={[0, 1.6, 1.4]}
        intensity={1.6}
        distance={4}
        color={TANGERINE}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[0, 5, 4]}
          scale={[10, 3, 1]}
          color="#FFF4EA"
        />
        <Lightformer
          form="rect"
          intensity={3}
          position={[-6, 1, -2]}
          rotation-y={Math.PI / 2.4}
          scale={[6, 4, 1]}
          color={FLAME}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[6, 1, -2]}
          rotation-y={-Math.PI / 2.4}
          scale={[6, 4, 1]}
          color={TANGERINE}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          position={[2, 3, 3]}
          scale={2}
          color="#FFF6EE"
        />
      </Environment>
    </>
  );
}

/* ───────── The desk: laptop + notebook ───────── */

function Laptop({ reduced }: { reduced: boolean }) {
  const texture = useScreenTexture();
  const keys = useKeysTexture();
  const screen = useRef<MeshBasicMaterial>(null);
  const fonts = useRef<Fonts | null>(null);
  const last = useRef(-1);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const map = screen.current?.map;
    if (!map || t - last.current < 0.042) return; // ~24 fps is plenty for typing and charts
    last.current = t;
    fonts.current ??= {
      mono: cssFont("--font-geist-mono", "ui-monospace, monospace"),
      sans: cssFont("--font-geist", "system-ui, sans-serif"),
    };
    drawScreen(
      map.image as HTMLCanvasElement,
      fonts.current,
      reduced ? LOOP - 0.5 : t,
    );
    map.needsUpdate = true;
  });

  return (
    <group>
      {/* base */}
      <RoundedBox args={[3.2, 0.1, 2.15]} radius={0.045} smoothness={5}>
        <Anodised />
      </RoundedBox>
      {/* keyboard + trackpad */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0505, -0.3]}>
        <planeGeometry args={[2.78, 0.98]} />
        <meshStandardMaterial map={keys} roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0506, 0.58]}>
        <planeGeometry args={[1.05, 0.62]} />
        <meshStandardMaterial color="#2A2B2C" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* hinge */}
      <mesh position={[0, 0.05, -1.05]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.05, 0.05, 2.6, 24]} />
        <Anodised color="#232425" />
      </mesh>

      {/* lid, open and tilted back */}
      <group position={[0, 0.06, -1.06]} rotation-x={-0.2}>
        <RoundedBox
          args={[3.2, 2.12, 0.06]}
          radius={0.03}
          smoothness={5}
          position={[0, 1.06, -0.03]}
        >
          <Anodised />
        </RoundedBox>
        <mesh position={[0, 1.06, 0.001]}>
          <planeGeometry args={[3.1, 2.02]} />
          <meshStandardMaterial
            color="#0A0A0B"
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 1.08, 0.003]}>
          <planeGeometry args={[2.94, 1.84]} />
          <meshBasicMaterial ref={screen} map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 2.06, 0.004]}>
          <circleGeometry args={[0.018, 16]} />
          <meshBasicMaterial color="#232425" />
        </mesh>
      </group>
    </group>
  );
}

/** A closed notebook with a Flame elastic band. */
function Notebook() {
  return (
    <group>
      <RoundedBox args={[1.05, 0.12, 1.45]} radius={0.025} smoothness={4}>
        <meshPhysicalMaterial
          color="#232425"
          roughness={0.6}
          metalness={0.1}
          clearcoat={0.3}
        />
      </RoundedBox>
      <mesh position={[0.012, 0, 0]}>
        <boxGeometry args={[1.02, 0.08, 1.4]} />
        <meshStandardMaterial color="#E7DFD3" roughness={0.9} />
      </mesh>
      <mesh position={[0.36, 0, 0]}>
        <boxGeometry args={[0.035, 0.126, 1.46]} />
        <meshStandardMaterial color={FLAME} roughness={0.45} />
      </mesh>
    </group>
  );
}

/** Laptop and notebook on a soft shadow; the whole desk turns slightly toward the pointer and floats. */
function Desk({ reduced }: { reduced: boolean }) {
  const rig = useRef<Group>(null);
  const shadow = useShadowTexture();
  useFrame((_, dt) => {
    const o = rig.current;
    if (!o) return;
    const k = 1 - Math.exp(-dt * 2.4);
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.2);
    o.rotation.y += (-0.38 + pointer.x * 0.16 - o.rotation.y) * k;
    o.rotation.x +=
      (0.06 + pointer.y * 0.06 + scroll * 0.12 - o.rotation.x) * k;
  });

  return (
    <group ref={rig} position={[0.1, -0.55, 0]}>
      <mesh rotation-x={-Math.PI / 2} position={[0.2, -0.36, 0.1]}>
        <planeGeometry args={[6.2, 3.8]} />
        <meshBasicMaterial
          map={shadow}
          transparent
          depthWrite={false}
          opacity={0.85}
        />
      </mesh>
      <Float
        speed={reduced ? 0 : 1.3}
        rotationIntensity={reduced ? 0 : 0.08}
        floatIntensity={reduced ? 0 : 0.28}
        floatingRange={[0, 0.12]}
      >
        <Laptop reduced={reduced} />
      </Float>
      <Float
        speed={reduced ? 0 : 1.1}
        rotationIntensity={reduced ? 0 : 0.06}
        floatIntensity={reduced ? 0 : 0.2}
        floatingRange={[0, 0.08]}
      >
        <group position={[2.35, 0.02, 0.55]} rotation-y={0.42}>
          <Notebook />
        </group>
      </Float>
    </group>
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

export default function Scene3D({ active, lowPower, reduced, onReady }: Props) {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 2.1, 7.4], fov: 37 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl, camera }) => {
        // production: skip per-program error checks (faster compiles, no driver-specific info logs)
        gl.debug.checkShaderErrors = false;
        camera.lookAt(0.25, 0.35, 0);
      }}
    >
      <Studio />
      <Desk reduced={reduced} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
