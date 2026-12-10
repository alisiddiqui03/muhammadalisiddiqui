/* ==========================================================================
   The AS monogram, drawn as geometric strokes rather than text so it renders
   identically at 16px in a browser tab and at 180px on an iOS home screen
   (no font loading, no fallback faces). Shared by app/icon.svg's design and
   app/apple-icon.tsx.
   ========================================================================== */

export const BRAND = {
  ground: "#0B0D10",
  border: "rgba(255,255,255,0.14)",
  ink: "#F8FAFC",
  accent: "#3B82F6",
} as const;

/** The letterforms on a 64 unit grid. */
export const MONOGRAM_PATHS = {
  a: "M10 46 L18.25 19.5 L26.5 46 M13.5 37 H23",
  s: "M48 25 C46.4 21.6 43.8 19.5 40 19.5 C35.6 19.5 33 22 33 25.6 C33 29.3 35.8 30.8 40.6 32.3 C45.5 33.8 48.4 35.6 48.4 39.6 C48.4 43.6 45.2 46.4 40.4 46.4 C36.6 46.4 34.6 45 33.3 42.3",
};

/** Full SVG markup. `bleed` drops the rounded corners and border (iOS masks its own). */
export function monogramSvg({ bleed = false }: { bleed?: boolean } = {}): string {
  const { ground, border, ink, accent } = BRAND;
  const frame = bleed
    ? `<rect width="64" height="64" fill="${ground}"/>`
    : `<rect x="0.5" y="0.5" width="63" height="63" rx="14" fill="${ground}" stroke="${border}" stroke-width="1"/>`;
  const g = bleed ? `<g transform="translate(6.4 6.4) scale(0.8)">` : `<g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${frame}${g}<path d="${MONOGRAM_PATHS.a}" fill="none" stroke="${ink}" stroke-width="5.2" stroke-linejoin="miter" stroke-linecap="butt"/><path d="${MONOGRAM_PATHS.s}" fill="none" stroke="${ink}" stroke-width="5.2" stroke-linecap="round"/><circle cx="52.5" cy="11.5" r="6.5" fill="${accent}" opacity="0.22"/><circle cx="52.5" cy="11.5" r="4" fill="${accent}"/></g></svg>`;
}
