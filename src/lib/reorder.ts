import { FINISHES, FORMATS, MATERIALS, SHAPES, type FinishId, type FormatId, type MaterialId, type ShapeId } from "./options";
import { checkLine, productBySlug } from "./products";

/*
 * "Order again": a past order's lines, rebuilt as cart lines with today's catalogue. Read from the
 * order's saved details (the checkout keeps each line's product, shape, size, material, finish,
 * format and quantity; since 2026-12-04 also the width and height as numbers, and before that the
 * size only as words, "3 × 2 in", which is read back here). A line whose product is gone or whose
 * choices are no longer sold is left out. Prices are not carried over: the cart prices each line
 * as it is today, and the checkout prices it again.
 */

export type ReorderLine = {
  slug: string;
  shape: ShapeId;
  w: number;
  h: number;
  material: MaterialId;
  finish: FinishId;
  format: FormatId;
  qty: number;
  packs: number;
  /** nothing to print (the sample pack): no artwork to reuse */
  noArtwork: boolean;
};

const has = <T extends string>(set: Record<T, unknown>, v: unknown): v is T => typeof v === "string" && Object.hasOwn(set, v);

/** "3 in" (circles and squares) or "3 × 1.44 in". */
function sizeFromText(text: unknown): { w: number; h: number } | null {
  if (typeof text !== "string") return null;
  const m = text.match(/^\s*([\d.]+)\s*(?:[×x]\s*([\d.]+))?\s*in\s*$/);
  if (!m) return null;
  const w = Number(m[1]);
  const h = m[2] ? Number(m[2]) : w;
  return Number.isFinite(w) && Number.isFinite(h) ? { w, h } : null;
}

export function reorderLines(items: unknown): ReorderLine[] {
  if (!Array.isArray(items)) return [];
  const out: ReorderLine[] = [];
  for (const raw of items.slice(0, 20)) {
    if (!raw || typeof raw !== "object") continue;
    const l = raw as Record<string, unknown>;
    const p = typeof l.slug === "string" ? productBySlug(l.slug) : undefined;
    if (!p || !has(SHAPES, l.shape) || !has(MATERIALS, l.material) || !has(FINISHES, l.finish) || !has(FORMATS, l.format)) continue;
    const size = typeof l.w === "number" && typeof l.h === "number" ? { w: l.w, h: l.h } : sizeFromText(l.size);
    if (!size) continue;
    const choice = checkLine(p, {
      shape: l.shape,
      w: size.w,
      h: size.h,
      material: l.material,
      finish: l.finish,
      format: l.format,
      qty: typeof l.quantity === "number" ? l.quantity : NaN,
      packs: typeof l.packs === "number" ? l.packs : 1,
    });
    if (!choice) continue;
    out.push({ slug: p.slug, ...choice, noArtwork: Boolean(p.noArtwork) });
  }
  return out;
}
