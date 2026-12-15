/*
 * Christmas on the sticker table (client, 2026-12-04: "for now"). Four holiday stickers, the kind
 * a business orders for December parcels: a glitter tree, a "Merry Christmas" seal from YOUR BRAND
 * with gold foil, a holographic snowflake and a kraft gift tag (artwork in public/stickers/table,
 * 2026-12-09; the drawings below stand in if an image fails to load). While CHRISTMAS is on
 * (lib/site.ts) they take the places of a few accent stickers in every layout; the product labels
 * stay where they are. Switch it off after the holidays and the table is as it was.
 */

import { CHRISTMAS } from "@/lib/site";
import { TAU, capFont, kraft, setFont, sparkle, starPath, tracked, arcText, tableArt, type StickerDesign } from "./art";
import type { Layout } from "./layout";

const CREAM = "#f5f1e8";
const YELLOW = "#ffd21f";
const RED = "#c8202f";
const BERRY = "#e0262f";
const GREEN = "#237a42";
const PINE = "#165a30";

/** A holly leaf from its stem at (x, y), `len` long, pointing along `angle`. */
function hollyLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number, fill: string, rib: string) {
  const w = len * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  // concave curves between the points give the spikes
  ctx.quadraticCurveTo(len * 0.16, -w * 0.4, len * 0.3, -w);
  ctx.quadraticCurveTo(len * 0.44, -w * 0.42, len * 0.62, -w * 0.95);
  ctx.quadraticCurveTo(len * 0.76, -w * 0.4, len, 0);
  ctx.quadraticCurveTo(len * 0.76, w * 0.4, len * 0.62, w * 0.95);
  ctx.quadraticCurveTo(len * 0.44, w * 0.42, len * 0.3, w);
  ctx.quadraticCurveTo(len * 0.16, w * 0.4, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(len * 0.08, 0);
  ctx.lineTo(len * 0.86, 0);
  ctx.stroke();
  ctx.restore();
}

/** Two leaves and three berries, centred at (x, y). */
function holly(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, leaf: string, rib: string, berryRing?: string) {
  hollyLeaf(ctx, x - 2, y + 2, size, Math.PI + 0.38, leaf, rib);
  hollyLeaf(ctx, x + 2, y + 2, size, -0.38, leaf, rib);
  const r = size * 0.15;
  for (const [dx, dy] of [
    [-r * 1.05, 0],
    [r * 1.05, 0],
    [0, -r * 1.5],
  ]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, 0, TAU);
    ctx.fillStyle = BERRY;
    ctx.fill();
    if (berryRing) {
      ctx.strokeStyle = berryRing;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x + dx - r * 0.35, y + dy - r * 0.35, r * 0.3, 0, TAU);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fill();
  }
}

/* ---------------------------------------------------------------- designs */

const tree: StickerDesign = {
  id: "xmas-tree",
  name: "Christmas tree",
  spec: "Glitter vinyl, die-cut",
  finish: "glitter",
  w: 156,
  h: 206,
  border: 9,
  image: tableArt("xmas-tree", [712, 960], 156),
  draw(ctx) {
    const cx = 78;
    // apex y, base y, half width of each tier, bottom to top
    const tiers: [number, number, number][] = [
      [92, 180, 74],
      [58, 136, 58],
      [30, 92, 42],
    ];
    const tierPath = ([apex, base, half]: [number, number, number], dy = 0) => {
      const n = 4;
      const sw = (half * 2) / n;
      ctx.beginPath();
      ctx.moveTo(cx, apex + dy);
      ctx.lineTo(cx + half, base + dy);
      for (let i = 0; i < n; i++) {
        const x = cx + half - i * sw;
        ctx.quadraticCurveTo(x - sw / 2, base + dy + 9, x - sw, base + dy);
      }
      ctx.closePath();
    };

    // trunk
    ctx.fillStyle = "#7a4a24";
    ctx.beginPath();
    ctx.roundRect(cx - 12, 176, 24, 26, 4);
    ctx.fill();

    ctx.lineJoin = "round";
    tiers.forEach((t, i) => {
      // each tier throws a little shade on the one below it
      if (i > 0) {
        ctx.save();
        tierPath(tiers[i - 1]);
        ctx.clip();
        tierPath(t, 7);
        ctx.fillStyle = PINE;
        ctx.fill();
        ctx.restore();
      }
      tierPath(t);
      ctx.fillStyle = GREEN;
      ctx.fill();
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 6;
      ctx.stroke();
    });

    // garlands of cream beads
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.setLineDash([0.1, 8]);
    ctx.beginPath();
    ctx.moveTo(cx - 30, 74);
    ctx.quadraticCurveTo(cx + 4, 92, cx + 34, 70);
    ctx.moveTo(cx - 48, 120);
    ctx.quadraticCurveTo(cx - 2, 134, cx + 50, 108);
    ctx.moveTo(cx - 62, 164);
    ctx.quadraticCurveTo(cx + 4, 178, cx + 66, 156);
    ctx.stroke();
    ctx.setLineDash([]);

    // baubles
    const baubles: [number, number, string][] = [
      [cx + 10, 56, BERRY],
      [cx - 18, 94, YELLOW],
      [cx + 26, 100, CREAM],
      [cx - 34, 140, BERRY],
      [cx + 6, 146, YELLOW],
      [cx + 44, 136, BERRY],
      [cx - 6, 112, BERRY],
      [cx - 46, 172, YELLOW],
      [cx + 30, 170, CREAM],
    ];
    for (const [x, y, c] of baubles) {
      ctx.beginPath();
      ctx.arc(x, y, 6.2, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 2, y - 2, 1.8, 0, TAU);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fill();
    }

    // star on top
    starPath(ctx, cx, 22, 5, 21, 9);
    ctx.fillStyle = YELLOW;
    ctx.fill();
    ctx.strokeStyle = YELLOW;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    sparkle(ctx, cx - 5, 17, 4);
  },
};

const merry: StickerDesign = {
  id: "merry",
  name: "Merry Christmas seal",
  spec: "Gloss vinyl with gold foil, circle",
  finish: "gloss",
  w: 180,
  h: 180,
  border: 9,
  image: tableArt("merry", [960, 957], 184),
  foil: "#cea94b",
  draw(ctx, f) {
    const c = 90;
    ctx.beginPath();
    ctx.arc(c, c, 90, 0, TAU);
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, 83, 0, TAU);
    ctx.stroke();

    holly(ctx, c, 40, 30, "#2a8048", "#bfe0c4", CREAM);

    ctx.fillStyle = CREAM;
    ctx.save();
    ctx.translate(c, 98);
    ctx.rotate(-0.08);
    capFont(ctx, 400, 38, f.script, undefined, { text: "Merry", max: 124 });
    ctx.textAlign = "center";
    ctx.fillText("Merry", -2, 0);
    ctx.restore();

    capFont(ctx, 900, 12, f.sans, "expanded", { text: "CHRISTMAS", max: 104, tracking: 2 });
    tracked(ctx, "CHRISTMAS", c, 121, 2);

    ctx.fillStyle = YELLOW;
    capFont(ctx, 800, 7, f.sans);
    arcText(ctx, "FROM YOUR BRAND", c, c, 78, Math.PI / 2, 1.4, false);

    ctx.fillStyle = CREAM;
    sparkle(ctx, 30, 84, 4.5);
    sparkle(ctx, 150, 76, 5.5);
    sparkle(ctx, 146, 104, 3);
  },
};

const snowflake: StickerDesign = {
  id: "snowflake",
  name: "Snowflake",
  spec: "Holographic vinyl, die-cut",
  finish: "holo",
  w: 176,
  h: 176,
  border: 7,
  image: tableArt("snowflake", [866, 960], 172),
  draw(ctx) {
    const c = 88;
    const arms = () => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 6;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        ctx.moveTo(c, c);
        ctx.lineTo(c + ux * 78, c + uy * 78);
        // two pairs of branches along each arm
        for (const [at, len] of [
          [34, 20],
          [56, 13],
        ]) {
          const bx = c + ux * at;
          const by = c + uy * at;
          for (const s of [-1, 1]) {
            const b = a + (s * Math.PI) / 4;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(b) * len, by + Math.sin(b) * len);
          }
        }
      }
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // a dark outline under a light fill: the foil only takes the light part
    arms();
    ctx.strokeStyle = "#14246b";
    ctx.lineWidth = 15;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c, c, 19, 0, TAU);
    ctx.fillStyle = "#14246b";
    ctx.fill();
    arms();
    ctx.strokeStyle = "#eef0f5";
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c, c, 13, 0, TAU);
    ctx.fillStyle = "#eef0f5";
    ctx.fill();
    starPath(ctx, c, c, 6, 7, 3.5);
    ctx.fillStyle = "#14246b";
    ctx.fill();
  },
};

const giftTag: StickerDesign = {
  id: "gift-tag",
  name: "Gift tag",
  spec: "Kraft paper, gift tag",
  finish: "kraft",
  w: 240,
  h: 120,
  border: 0,
  image: tableArt("gift-tag", [960, 441], 250),
  draw(ctx, f) {
    const { w, h } = this;
    const tag = (i: number) => {
      const cut = 30;
      const r = 9 - i * 0.6;
      ctx.beginPath();
      ctx.moveTo(cut + i * 0.42, i);
      ctx.lineTo(w - r - i, i);
      ctx.quadraticCurveTo(w - i, i, w - i, r + i);
      ctx.lineTo(w - i, h - r - i);
      ctx.quadraticCurveTo(w - i, h - i, w - r - i, h - i);
      ctx.lineTo(cut + i * 0.42, h - i);
      ctx.lineTo(i, h - cut - i * 0.42);
      ctx.lineTo(i, cut + i * 0.42);
      ctx.closePath();
    };
    ctx.save();
    tag(0);
    ctx.clip();
    kraft(ctx, w, h, 19);
    ctx.restore();

    // stitched edge
    ctx.strokeStyle = "rgba(74,46,20,0.55)";
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    tag(7);
    ctx.stroke();
    ctx.setLineDash([]);

    // the punched hole, with its ring
    ctx.beginPath();
    ctx.arc(26, h / 2, 11, 0, TAU);
    ctx.strokeStyle = "#efe2c6";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(26, h / 2, 7.5, 0, TAU);
    ctx.fill();
    ctx.restore();

    const ink = "#3a2414";
    ctx.fillStyle = ink;
    capFont(ctx, 900, 10, f.sans, "expanded");
    tracked(ctx, "TO", 56, 50, 2, "left");
    tracked(ctx, "FROM", 56, 92, 2, "left");
    ctx.strokeStyle = "rgba(58,36,20,0.6)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(84, 52);
    ctx.lineTo(w - 50, 52);
    ctx.moveTo(110, 94);
    ctx.lineTo(w - 16, 94);
    ctx.stroke();

    // handwritten names, shrunk to fit their line
    const name = (text: string, size: number, x: number, y: number, max: number) => {
      setFont(ctx, 400, size, f.script);
      const width = ctx.measureText(text).width;
      if (width > max) setFont(ctx, 400, (size * max) / width, f.script);
      ctx.fillText(text, x, y);
    };
    ctx.fillStyle = RED;
    ctx.textAlign = "left";
    name("You", 30, 94, 47, w - 140);
    name("Your Brand", 27, 122, 89, w - 136);

    holly(ctx, w - 28, 28, 24, "#2f6b3a", "#9fc6a4");
  },
};

export const XMAS_DESIGNS: StickerDesign[] = [tree, merry, snowflake, giftTag];

/* ---------------------------------------------------------------- places on the table */

// Which accent sticker each Christmas one stands in for. It keeps that sticker's place, size and
// screen-width rules, so the table stays as spaced out as it was.
const SWAP: Record<Layout["name"], Record<string, string>> = {
  desktop: { "new-burst": "merry", "thank-you": "xmas-tree", caution: "gift-tag", fresh: "snowflake" },
  laptop: { "new-burst": "merry", "thank-you": "xmas-tree" },
  mobile: { "new-burst": "merry", coffee: "xmas-tree" },
};

const seasonal = new WeakMap<Layout, Layout>();

/** The layout with the Christmas stickers in, while CHRISTMAS is on. */
export function christmas(layout: Layout): Layout {
  if (!CHRISTMAS) return layout;
  let out = seasonal.get(layout);
  if (!out) {
    const swap = SWAP[layout.name];
    out = { ...layout, items: layout.items.map((it) => (swap[it.id] ? { ...it, id: swap[it.id] } : it)) };
    seasonal.set(layout, out);
  }
  return out;
}

/** Every sticker the table can show this season. */
export const TABLE_DESIGNS = (all: StickerDesign[]) => (CHRISTMAS ? [...all, ...XMAS_DESIGNS] : all);
