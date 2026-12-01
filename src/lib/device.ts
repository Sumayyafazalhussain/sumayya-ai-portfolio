/** Client-side capability checks used to scale effects down gracefully. */

export type MotionProfile = {
  reduced: boolean;
  touch: boolean;
  /** Small screen, few cores or little memory: fewer particles, no heavy shaders. */
  lowPower: boolean;
};

export function getMotionProfile(): MotionProfile {
  if (typeof window === "undefined") return { reduced: true, touch: true, lowPower: true };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const lowPower = window.innerWidth < 768 || cores <= 4 || memory <= 4 || touch;
  return { reduced, touch, lowPower };
}

export function hasWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
