/** Mutable state shared between the hero DOM and its WebGL layers (no React re-renders). */
export const heroState = {
  /** pointer in -1..1 (y up), relative to the viewport */
  mx: 0,
  my: 0,
  /** hero scroll progress 0..1 (0 = top, 1 = hero scrolled out) */
  scroll: 0,
  /** 0 → 1 as the intro reveals the scene */
  intro: 0,
  /** normalised position of the photo centre within the hero (0..1), used to place the 3D form */
  anchorX: 0.72,
  anchorY: 0.45,
};
