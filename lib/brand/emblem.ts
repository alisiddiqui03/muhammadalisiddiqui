/* ==========================================================================
   Neural Triad emblem: three glowing rounded cubes (purple top, cyan bottom
   left, coral bottom right) joined by translucent triangular conduits.

   One builder, every output: the inline <BrandMark /> component, the static
   app/icon.svg and public/brand-mark.svg (written by scripts/build-brand.mjs
   from this file), and app/apple-icon.tsx. Transparent by default.
   ========================================================================== */

type Node = { id: string; cx: number; cy: number; from: string; to: string; core: string };

const R = 11.8;
const NODES: Node[] = [
  { id: "t", cx: 32, cy: 16.2, from: "#7C6CF6", to: "#D946EF", core: "#F5D0FE" },
  { id: "l", cx: 14.6, cy: 45.4, from: "#22D3EE", to: "#3B82F6", core: "#CFFAFE" },
  { id: "r", cx: 49.4, cy: 45.4, from: "#FDBA74", to: "#F43F5E", core: "#FEF3C7" },
];

const f = (n: number) => Number(n.toFixed(2));

/** Pointy top hexagon vertices: top, top right, bottom right, bottom, bottom left, top left. */
function hex(cx: number, cy: number, r: number) {
  const w = 0.866 * r;
  return {
    top: [cx, cy - r],
    tr: [cx + w, cy - r / 2],
    br: [cx + w, cy + r / 2],
    bottom: [cx, cy + r],
    bl: [cx - w, cy + r / 2],
    tl: [cx - w, cy - r / 2],
  } as const;
}

const pts = (...p: ReadonlyArray<readonly [number, number]>) => p.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");

export type EmblemOptions = {
  /** Unique prefix so several inline copies on one page don't share gradient ids. */
  idPrefix?: string;
  /** Background fill; omit for transparent. */
  background?: string;
  /** Fraction of the 64 unit canvas used by the mark (shrinks it toward the centre). */
  scale?: number;
  /** Soft outer glow (off for the tiniest renders if needed). */
  glow?: boolean;
  title?: string;
};

export function emblemSvg({ idPrefix = "nt", background, scale = 0.88, glow = true, title }: EmblemOptions = {}): string {
  const id = (s: string) => `${idPrefix}-${s}`;
  const defs: string[] = [];
  const glowLayer: string[] = [];
  const cubes: string[] = [];

  for (const n of NODES) {
    const h = hex(n.cx, n.cy, R);
    defs.push(
      `<linearGradient id="${id(`g${n.id}`)}" x1="${f(n.cx - R)}" y1="${f(n.cy - R)}" x2="${f(n.cx + R)}" y2="${f(n.cy + R)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${n.from}"/><stop offset="1" stop-color="${n.to}"/></linearGradient>`,
      `<radialGradient id="${id(`c${n.id}`)}" cx="${n.cx}" cy="${n.cy}" r="${f(R * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.35" stop-color="${n.core}" stop-opacity="0.75"/><stop offset="1" stop-color="${n.core}" stop-opacity="0"/></radialGradient>`,
    );
    const outline = pts(h.top, h.tr, h.br, h.bottom, h.bl, h.tl);
    if (glow) glowLayer.push(`<polygon points="${outline}" fill="${n.to}" stroke="${n.from}" stroke-width="6" stroke-linejoin="round"/>`);
    cubes.push(
      // body, with rounded corners from a matching stroke
      `<polygon points="${outline}" fill="url(#${id(`g${n.id}`)})" stroke="url(#${id(`g${n.id}`)})" stroke-width="2.6" stroke-linejoin="round"/>`,
      // top face lighter, right face slightly deeper: reads as a cube
      `<polygon points="${pts(h.top, h.tr, [n.cx, n.cy], h.tl)}" fill="#ffffff" fill-opacity="0.2"/>`,
      `<polygon points="${pts([n.cx, n.cy], h.tr, h.br, h.bottom)}" fill="#0b0d10" fill-opacity="0.1"/>`,
      // inner edges meeting at the glowing core
      `<path d="M${f(n.cx)} ${f(n.cy)}L${f(h.tl[0])} ${f(h.tl[1])}M${f(n.cx)} ${f(n.cy)}L${f(h.tr[0])} ${f(h.tr[1])}M${f(n.cx)} ${f(n.cy)}L${f(h.bottom[0])} ${f(h.bottom[1])}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="0.7" stroke-linecap="round" fill="none"/>`,
      `<circle cx="${n.cx}" cy="${n.cy}" r="${f(R * 0.62)}" fill="url(#${id(`c${n.id}`)})"/>`,
    );
  }

  /* Conduits: each edge blends its two node colours. */
  const edges: Array<[Node, Node]> = [
    [NODES[0], NODES[1]],
    [NODES[1], NODES[2]],
    [NODES[2], NODES[0]],
  ];
  const conduits: string[] = [];
  edges.forEach(([a, b], i) => {
    defs.push(
      `<linearGradient id="${id(`e${i}`)}" x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${a.core}"/><stop offset="1" stop-color="${b.core}"/></linearGradient>`,
    );
    conduits.push(
      `<line x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" stroke="url(#${id(`e${i}`)})" stroke-opacity="0.35" stroke-width="2.4" stroke-linecap="round"/>`,
      `<line x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" stroke="url(#${id(`e${i}`)})" stroke-opacity="0.95" stroke-width="0.8" stroke-linecap="round"/>`,
    );
  });

  if (glow) {
    defs.push(
      `<filter id="${id("blur")}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter>`,
    );
  }

  const s = Math.max(0.3, Math.min(1, scale));
  const t = f((64 - 64 * s) / 2);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"${title ? ` aria-label="${title}"` : ' aria-hidden="true"'}>`,
    title ? `<title>${title}</title>` : "",
    `<defs>${defs.join("")}</defs>`,
    background ? `<rect width="64" height="64" fill="${background}"/>` : "",
    `<g transform="translate(${t} ${t}) scale(${f(s)})">`,
    glow ? `<g filter="url(#${id("blur")})" opacity="0.5">${glowLayer.join("")}</g>` : "",
    cubes.join(""),
    conduits.join(""),
    `</g></svg>`,
  ].join("");
}
