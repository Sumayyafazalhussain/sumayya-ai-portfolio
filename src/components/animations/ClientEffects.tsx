"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "./SmoothScroll";

const LiquidCursor = dynamic(() => import("@/components/three/LiquidCursor"), { ssr: false });
const MugTraveller = dynamic(() => import("@/components/three/MugTraveller"), { ssr: false });

/** Global client-only effects: smooth scrolling, the WebGL cursor and the travelling coffee mug. */
export default function ClientEffects() {
  return (
    <>
      <SmoothScroll />
      <LiquidCursor />
      <MugTraveller />
    </>
  );
}
