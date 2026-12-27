import type { Placement } from "./layout";

/**
 * Lays the wide-screen table out (2026-12-27: "empty spaces and aligned"). Fixed start positions
 * left holes and clumps as the screen changed, so the table measures its pieces instead:
 *  - the row over the headline runs from gutter to gutter, neighbours alternating high and low.
 *    Pieces that don't fit are left out, highest `drop` first, so a narrow window shows fewer
 *    labels, never a pile. If there is room to spare the row grows to fill it, and each piece
 *    then settles midway between its neighbours;
 *  - the pocket right of the buttons, under the headline, takes what fits there.
 */
export type Box = Placement & { w: number; h: number };
export type Spot = { x: number; y: number; rot: number };
/** a start position, and how much bigger than its layout size the piece sits there */
export type Place = { home: Spot; grow: number };
type Rect = { x: number; y: number; w: number; h: number };

export type Table = {
  W: number;
  H: number;
  band: { top: number; bottom: number };
  /** the words and buttons */
  keep: Rect[];
  /** where the buttons end: the pocket starts here */
  pocketX: number;
  gutter: number;
};

const GAP = 10; // px kept between two pieces
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const MAX_GROW = 1.45;

function sized(b: Box, grow = 1) {
  const rot = (b.rot * Math.PI) / 180;
  const c = Math.abs(Math.cos(rot));
  const n = Math.abs(Math.sin(rot));
  // a turned label's corners reach further than its body: count a little less than the full box
  const k = (grow / 2) * 0.96;
  return { b, rot, hw: (b.w * c + b.h * n) * k, hh: (b.w * n + b.h * c) * k };
}
type Sized = ReturnType<typeof sized>;

/** How far apart two neighbours of the row must be, in a strip `room` tall. */
function apart(p: Sized, q: Sized, room: number) {
  const side = p.hw + q.hw;
  // how clear one sits of the other's height: clear pieces may tuck over and under each other
  const clear = room - 2 * (p.hh + q.hh);
  const slack = 0.35 * Math.min(p.hh, q.hh);
  const tuck = clamp01((clear + slack) / slack);
  return (side + GAP) * (1 - tuck) + side * 0.4 * tuck;
}

/** The tightest x for each piece of the row, from 0. */
function pack(row: Sized[], room: number) {
  const xs: number[] = [];
  row.forEach((p, i) => {
    let x = p.hw;
    if (i > 0) x = Math.max(x, xs[i - 1] + apart(p, row[i - 1], room));
    if (i > 1) x = Math.max(x, xs[i - 2] + p.hw + row[i - 2].hw + GAP);
    xs.push(x);
  });
  return { xs, span: Math.max(0, ...row.map((p, i) => xs[i] + p.hw)) };
}

export function arrange(boxes: Box[], t: Table): Map<string, Place> {
  const out = new Map<string, Place>();
  const left = t.gutter;
  const right = t.W - t.gutter;
  const width = right - left;
  const room = t.band.bottom - t.band.top;

  // the row: who fits at the layout's size
  let items = boxes.filter((b) => b.zone !== "full");
  while (items.length > 2 && pack(items.map((b) => sized(b)), room).span > width) {
    const most = Math.max(...items.map((b) => b.drop ?? 0));
    const out = items.find((b) => (b.drop ?? 0) === most);
    items = items.filter((b) => b !== out);
  }
  // then as big as the strip allows
  const fits = (g: number) => {
    const row = items.map((b) => sized(b, g));
    return row.every((p) => 2 * p.hh <= room * 0.86) && pack(row, room).span <= width;
  };
  let grow = 1;
  for (let step = (MAX_GROW - 1) / 2; step > 0.005; step /= 2) if (fits(grow + step)) grow += step;
  const row = items.map((b) => sized(b, grow));
  const { xs, span } = pack(row, room);
  const last = row.length - 1;
  xs.forEach((x, i) => (xs[i] = left + x + (Math.max(0, width - span) * i) / Math.max(1, last)));
  // each piece midway between what holds it on the left and on the right; the ends stay put
  for (let pass = 0; pass < 80; pass++)
    for (let i = 1; i < last; i++) {
      const p = row[i];
      let lo = Math.max(left + p.hw, xs[i - 1] + apart(p, row[i - 1], room));
      let hi = Math.min(right - p.hw, xs[i + 1] - apart(p, row[i + 1], room));
      if (i > 1) lo = Math.max(lo, xs[i - 2] + p.hw + row[i - 2].hw + GAP);
      if (i < last - 1) hi = Math.min(hi, xs[i + 2] - p.hw - row[i + 2].hw - GAP);
      if (hi > lo) xs[i] = (lo + hi) / 2;
    }
  row.forEach((p, i) => {
    // a little off the line, so it reads as a table and not a shelf
    const loose = Math.max(0, room - 2 * p.hh) * [0.02, 0.05, 0.12][(i * 2) % 3];
    const y = i % 2 ? t.band.bottom - p.hh - loose : t.band.top + p.hh + loose;
    out.set(p.b.id, { home: { x: xs[i], y, rot: p.rot }, grow });
  });

  // the pocket
  const x0 = t.pocketX + 12;
  const above = t.keep.filter((r) => r.x + r.w > x0).map((r) => r.y + r.h);
  const y0 = (above.length ? Math.max(...above) : t.band.bottom) + 8;
  const y1 = t.H - 12;
  const pocket: Sized[] = [];
  let used = 0;
  for (const p of boxes.filter((b) => b.zone === "full").map((b) => sized(b))) {
    const need = 2 * p.hw + GAP;
    if (2 * p.hh > y1 - y0 || used + need > right - x0) continue;
    pocket.push(p);
    used += need;
  }
  // the same room before each piece, the last one on the gutter
  const between = GAP + (right - x0 - used) / Math.max(1, pocket.length);
  let x = x0;
  pocket.forEach((p, i) => {
    x += between + p.hw;
    const y = i % 2 ? y1 - p.hh : y0 + p.hh;
    out.set(p.b.id, { home: { x, y, rot: p.rot }, grow: 1 });
    x += p.hw;
  });
  return out;
}
