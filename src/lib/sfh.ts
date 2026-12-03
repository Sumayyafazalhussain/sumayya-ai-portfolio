/**
 * SFH monogram geometry (original design): S, F and H drawn as thick, rounded strokes. The F's middle arm
 * runs on into the H's crossbar so the letters lock together, and the whole mark is turned ~40°.
 * One source for the navbar/preloader/footer particle logo, the static SVG, the favicon and the OG image.
 */

/** Stroke centre-lines in local (unrotated) coordinates. */
export const SFH_D = [
  // S
  "M46 14H24a12 12 0 0 0 0 24h8a12 12 0 0 1 0 24H10",
  // F stem + top arm
  "M60 66V28a14 14 0 0 1 14-14h16",
  // F middle arm running into the H crossbar
  "M60 40h68",
  // H stems
  "M102 14v52",
  "M128 14v52",
].join("");

/** Stroke width of the letters. */
export const SFH_STROKE = 12;
/** Gap between the letters and the dotted outline, and the outline's thickness. */
export const SFH_OUTLINE_GAP = 4.5;
export const SFH_OUTLINE_W = 1.6;
/** Rotation (degrees, SVG: negative = counter-clockwise) around the local centre. */
export const SFH_ROTATE = -40;
export const SFH_CENTER: [number, number] = [69, 40];
/** Square viewBox (x, y, size) that holds the rotated mark plus its outline. */
export const SFH_VIEWBOX: [number, number, number] = [-1, -34.5, 146];

export const SFH_TRANSFORM = `rotate(${SFH_ROTATE} ${SFH_CENTER[0]} ${SFH_CENTER[1]})`;
export const SFH_VIEWBOX_ATTR = `${SFH_VIEWBOX[0]} ${SFH_VIEWBOX[1]} ${SFH_VIEWBOX[2]} ${SFH_VIEWBOX[2]}`;

/** Dusty-pink sparkle positions (viewBox coordinates, rotated space). */
export const SFH_SPARKLES: [number, number, number][] = [
  [20, 92, 2.4],
  [118, -14, 3],
  [134, 40, 1.8],
  [6, 30, 1.6],
];

function stippleDots() {
  // deterministic pseudo-random grain so server and client render the same markup
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  let out = "";
  for (let i = 0; i < 42; i++) out += `<circle cx="${(r() * 12).toFixed(2)}" cy="${(r() * 12).toFixed(2)}" r="${(0.42 + r() * 0.25).toFixed(2)}"/>`;
  return out;
}
const DOTS = stippleDots();

/**
 * Static SFH mark as an SVG string: letters filled with a stipple grain over a soft base tone, a fine dotted
 * outline offset around them, and a few dusty-pink sparkles. Used as the reduced-motion / pre-hydration
 * logo, and rendered into the OG image.
 */
export function sfhSvg({
  color,
  sparkle = "#D9A6A9",
  id = "sfh",
  base = 0.5,
  outline = true,
  sparkles = true,
  size,
}: {
  color: string;
  sparkle?: string;
  id?: string;
  /** opacity of the solid tone under the grain (keeps small sizes legible) */
  base?: number;
  outline?: boolean;
  sparkles?: boolean;
  size?: number;
}) {
  const ring = SFH_STROKE + SFH_OUTLINE_GAP * 2;
  const sz = size ? ` width="${size}" height="${size}"` : "";
  const star = (x: number, y: number, k: number) =>
    `<path d="M${x} ${y - k * 2}C${x + k * 0.25} ${y - k * 0.25} ${x + k * 0.25} ${y - k * 0.25} ${x + k * 2} ${y}C${x + k * 0.25} ${y + k * 0.25} ${x + k * 0.25} ${y + k * 0.25} ${x} ${y + k * 2}C${x - k * 0.25} ${y + k * 0.25} ${x - k * 0.25} ${y + k * 0.25} ${x - k * 2} ${y}C${x - k * 0.25} ${y - k * 0.25} ${x - k * 0.25} ${y - k * 0.25} ${x} ${y - k * 2}Z" fill="${sparkle}"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SFH_VIEWBOX_ATTR}"${sz} fill="none" aria-hidden="true">` +
    `<defs>` +
    `<pattern id="${id}-g" width="12" height="12" patternUnits="userSpaceOnUse"><g fill="${color}">${DOTS}</g></pattern>` +
    `<pattern id="${id}-o" width="5" height="5" patternUnits="userSpaceOnUse"><g fill="${color}"><circle cx="1.2" cy="1.4" r=".7"/><circle cx="3.6" cy="3.5" r=".6"/></g></pattern>` +
    (outline
      ? `<mask id="${id}-m" maskUnits="userSpaceOnUse" x="-50" y="-80" width="250" height="250"><g transform="${SFH_TRANSFORM}" stroke-linecap="round" stroke-linejoin="round"><path d="${SFH_D}" stroke="#fff" stroke-width="${ring + SFH_OUTLINE_W * 2}"/><path d="${SFH_D}" stroke="#000" stroke-width="${ring}"/></g></mask>`
      : "") +
    `</defs>` +
    `<g transform="${SFH_TRANSFORM}" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${SFH_D}" stroke="${color}" stroke-opacity="${base}" stroke-width="${SFH_STROKE}"/>` +
    `<path d="${SFH_D}" stroke="url(#${id}-g)" stroke-width="${SFH_STROKE}"/>` +
    `</g>` +
    (outline ? `<rect x="-50" y="-80" width="250" height="250" fill="url(#${id}-o)" mask="url(#${id}-m)" opacity=".85"/>` : "") +
    (sparkles ? SFH_SPARKLES.map(([x, y, k]) => star(x, y, k)).join("") : "") +
    `</svg>`
  );
}
