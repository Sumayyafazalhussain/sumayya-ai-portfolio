"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "./SmoothScroll";

const LiquidCursor = dynamic(() => import("@/components/three/LiquidCursor"), { ssr: false });

/** Global client-only effects: smooth scrolling and the WebGL cursor. */
export default function ClientEffects() {
  return (
    <>
      <SmoothScroll />
      <LiquidCursor />
    </>
  );
}
