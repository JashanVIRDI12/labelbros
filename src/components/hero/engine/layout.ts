import { christmas } from "./christmas";

/**
 * Where each sticker starts. Wide screens give an order and an angle, and the stage works out the
 * places (arrange.ts). Phones place each piece by hand: x is a fraction of the hero width, y a
 * fraction of the sticker band (from under the header to the top of the headline), and the stage
 * nudges it clear of the text. rot is in degrees.
 */
export type Placement = {
  id: string;
  x?: number;
  y?: number;
  rot: number;
  /** size multiplier for this placement (1 = the layout scale) */
  s?: number;
  /** wide screens: "full" pieces sit right of the buttons, the rest in the row over the headline */
  zone?: "band" | "full";
  /** wide screens: who leaves the row first when the window is narrow (highest first) */
  drop?: number;
  minBand?: number;
  /** how much of its width may hang off the side of the screen (phones: a fuller table) */
  bleed?: number;
};
export type Layout = {
  name: "table" | "mobile";
  scale: (w: number, h: number, band: number) => number;
  items: Placement[];
};

// 768 px and up. Product labels first (Label Bros is a label shop), stickers between them (client,
// 2026-11-11: bigger, a few more, but not piled up), in the order they sit from left to right, so
// no two neighbours share a colour or a shape.
export const TABLE: Layout = {
  name: "table",
  scale: (w, h, band) => Math.min(1.35, Math.max(w < 1280 ? 0.7 : 0.8, Math.min(w / 1440, h / 860, band / 390))),
  items: [
    { id: "hot-sauce", rot: -10 },
    { id: "old-harbor", rot: 7, s: 0.92, drop: 2 },
    { id: "sunday-jam", rot: -6 },
    { id: "new-burst", rot: 6, s: 0.85, drop: 4 },
    { id: "label-bros", rot: -4 },
    { id: "honey", rot: 6, s: 0.8, drop: 8 },
    { id: "tidewater", rot: 5 },
    { id: "coffee", rot: -7, s: 0.95, drop: 3 },
    { id: "thank-you", rot: 8, s: 0.85, drop: 6 },
    { id: "candle", rot: -6, drop: 5 },
    { id: "fresh", rot: 5, s: 0.75, drop: 9 },
    { id: "wild-fern", rot: 7, s: 0.9, drop: 1 },
    { id: "caution", rot: -7, zone: "full", s: 0.72 },
    { id: "approved", rot: 9, zone: "full", s: 0.78 },
  ],
};

// Phones (client, 2026-12-09: the stickers looked "very small"): close to desktop size, a fuller,
// overlapping collage, and the pieces at the sides allowed to run off the edge, as on a real table.
export const MOBILE: Layout = {
  name: "mobile",
  scale: (w, _h, band) => Math.min(0.98, Math.max(0.6, Math.min(w / 390, band / 380) * 0.86)),
  items: [
    { id: "thank-you", x: 0.95, y: 0.12, rot: 12, s: 0.6, bleed: 0.3 },
    { id: "sunday-jam", x: 0.12, y: 0.24, rot: -11, s: 0.9, bleed: 0.22 },
    { id: "label-bros", x: 0.55, y: 0.24, rot: -5, s: 0.84 },
    { id: "tidewater", x: 0.88, y: 0.55, rot: -7, s: 0.9, bleed: 0.2 },
    { id: "hot-sauce", x: 0.19, y: 0.62, rot: 8, s: 0.66 },
    { id: "old-harbor", x: 0.56, y: 0.74, rot: 6, s: 0.8 },
    { id: "coffee", x: 0.76, y: 0.94, rot: 9, s: 0.7, minBand: 300 },
    { id: "new-burst", x: 0.07, y: 0.96, rot: -12, s: 0.6, bleed: 0.25, minBand: 280 },
  ],
};

export function pickLayout(w: number): Layout {
  // in December a few accent stickers make way for Christmas ones (christmas.ts)
  return christmas(w < 768 ? MOBILE : TABLE);
}
