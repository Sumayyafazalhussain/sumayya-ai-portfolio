/**
 * "SF" lettermark (original design): an S and an F drawn as clean, even strokes, with a small Flame dot as the
 * full stop. One source for the navbar, footer, preloader, favicon and Open Graph image.
 */

/** Stroke centre-lines: S, then F (stem + top arm), then the F's middle arm. */
export const SF_D = "M42 14H24a11 11 0 0 0 0 22h6a11 11 0 0 1 0 22H10M58 58V25a11 11 0 0 1 11-11h17M58 36h22";
export const SF_STROKE = 7;
/** The Flame full stop. */
export const SF_DOT: [number, number, number] = [92.5, 54.5, 4.6];
/** Tight box around the mark (x, y, w, h). */
export const SF_VIEWBOX = "4 8 96 56";

/** The mark as an SVG string (favicon, Open Graph image). */
export function sfSvg({ color = "#F5EDE1", accent = "#D84D27", width }: { color?: string; accent?: string; width?: number } = {}) {
  const size = width ? ` width="${width}" height="${Math.round((width * 56) / 96)}"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SF_VIEWBOX}"${size} fill="none" aria-hidden="true">` +
    `<path d="${SF_D}" stroke="${color}" stroke-width="${SF_STROKE}" stroke-linejoin="round"/>` +
    `<circle cx="${SF_DOT[0]}" cy="${SF_DOT[1]}" r="${SF_DOT[2]}" fill="${accent}"/>` +
    `</svg>`
  );
}
