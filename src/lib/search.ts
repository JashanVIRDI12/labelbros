import { MATERIALS, SHAPES, type MaterialId, type ShapeId } from "./options";

/*
 * The header's search (site/Search.tsx): products, help pages and FAQ answers, matched as you
 * type. Every word typed must start a word in the entry (so "jar" finds "jars" and "freez" finds
 * "freezer"); a match in the title counts more. A size typed with it ("2 inch circle", "3x2")
 * and a shape or material word travel into the product page's order sheet as its choices.
 */

export type SearchEntry = {
  kind: "product" | "page" | "answer";
  title: string;
  /** the line under the title */
  sub: string;
  href: string;
  /** more words to match, not shown */
  words: string;
  thumb?: string;
  range?: "labels" | "stickers";
  slug?: string;
};

export type SearchHit = SearchEntry & { to: string };

// small words and question words ("how long does shipping take") that would otherwise have to match
const STOP = new Set(
  "a an the for of and or my to on in at it is are be do does did can could will would should i me we you your our us how what which when where why who long much many get take takes need want custom".split(" "),
);
const UNIT = /^(?:in|inch|inches|"|x|×|by)$/;

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/(\d)\s*(?:"|”)/g, "$1 in ")
    .replace(/(\d)\s*[x×]\s*(\d)/g, "$1 x $2")
    .replace(/[^a-z0-9.×"]+/g, " ")
    .trim();

/** "jars" → "jar", "boxes" → "box": enough to let singular and plural meet. */
const stem = (w: string) => (w.length > 3 && w.endsWith("es") && /(?:x|ch|sh|ss)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

/** The size, shape and material in a query, for the order sheet's link. */
export function choicesIn(query: string) {
  const q = norm(query);
  const size = q.match(/(\d+(?:\.\d+)?)(?:\s*in)?(?:\s*x\s*(\d+(?:\.\d+)?))?/);
  const w = size ? Number(size[1]) : undefined;
  const h = size?.[2] ? Number(size[2]) : undefined;
  const words = q.split(" ").map(stem);
  const shape = (Object.keys(SHAPES) as ShapeId[]).find((s) => words.includes(s) || (s === "die-cut" && /die ?cut/.test(q)) || (s === "rounded" && words.includes("round") && !words.includes("circle")));
  const material = (Object.keys(MATERIALS) as MaterialId[]).find((m) => m.split("-").every((part) => words.includes(part)));
  return { w, h, shape, material };
}

const SHAPE_WORDS = new Set(Object.keys(SHAPES).flatMap((s) => s.split("-")));

export function searchIndex(entries: SearchEntry[], query: string, limit = 8): SearchHit[] {
  const tokens = norm(query)
    .split(" ")
    .filter((t) => t && !STOP.has(t) && !UNIT.test(t) && !/^\d/.test(t))
    .map(stem);
  if (!tokens.length) return [];
  const choice = choicesIn(query);
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of entries) {
    const title = norm(e.title).split(" ").map(stem);
    const all = [...title, ...norm(`${e.sub} ${e.words}`).split(" ").map(stem)];
    let score = 0;
    let missed = false;
    for (const t of tokens) {
      if (title.some((w) => w.startsWith(t))) score += 3;
      else if (all.some((w) => w.startsWith(t))) score += 1;
      // a shape word ("circle") need not be in every product: any label can be cut that way
      else if (!(SHAPE_WORDS.has(t) && e.kind === "product")) missed = true;
    }
    if (missed || score === 0) continue;
    scored.push({ e, score: score + (e.kind === "product" ? 0.5 : e.kind === "page" ? 0.2 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ e }) => {
    if (e.kind !== "product") return { ...e, to: e.href };
    const params = new URLSearchParams();
    if (choice.shape) params.set("shape", choice.shape);
    if (choice.w) {
      params.set("w", String(choice.w));
      params.set("h", String(choice.h ?? choice.w));
    }
    if (choice.material) params.set("material", choice.material);
    const qs = params.toString();
    return { ...e, to: qs ? `${e.href}?${qs}` : e.href };
  });
}
