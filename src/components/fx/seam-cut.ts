"use client";

import { traceArtwork, type Cutline } from "@/lib/artwork-outline";
import { calm } from "@/lib/pace";
import { smallImage } from "@/lib/small-image";
import type { TraceAnswer, TraceAsk } from "./trace.worker";

/*
 * The die cut, before the stickers. The cut lines of a row of stickers wait across the page,
 * dashed like the line on the order steps. As you scroll, a blade runs round each one, uncovering
 * the sticker as it goes; when its loop closes the sticker lifts free and settles at its own
 * angle. The cut lines are traced from the artwork itself (lib/artwork-outline.ts), the same way
 * the shop traces a customer's file, so any artwork here gets its true outline. The artwork is the
 * hero table's, which the browser already has.
 */

type Pt = [number, number];
type Art = { img: HTMLImageElement; cut: Cutline };
type Piece = {
  sprite: HTMLCanvasElement;
  /** cut line round the middle of the piece, evenly spaced, starting at its left */
  pts: Pt[];
  path: Path2D;
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
};

// `fit` evens out how big each looks; phones show the first three
const STICKERS = [
  { src: "hot-sauce", fit: 1, tilt: -7, dy: -0.02 },
  { src: "fresh", fit: 1.16, tilt: 5, dy: 0.05 },
  { src: "new-burst", fit: 1.08, tilt: -5, dy: -0.04 },
  { src: "honey", fit: 1.02, tilt: 6, dy: 0.04 },
  { src: "candle", fit: 1.06, tilt: -4, dy: -0.03 },
  { src: "approved", fit: 0.98, tilt: 8, dy: 0.03 },
  { src: "coffee", fit: 1, tilt: -5, dy: -0.01 },
  { src: "thank-you", fit: 0.98, tilt: 6, dy: 0.03 },
];

const LINER = "#f3eee3";
const SIGNAL = "#ffd21f";
const INK = "#0d0d0c";
const STEP = 2; // px between points on a cut line
const CUTTING = 0.3; // the share of the scroll one loop takes
const FREE = 0.13; // and lifting free

const sat = (x: number) => Math.min(1, Math.max(0, x));
const inOut = (x: number) => x * x * (3 - 2 * x);
// "slap" in lib/gsap.ts, near enough: fast in, firm stop
const slap = (x: number) => 1 - (1 - x) ** 3;

/** Traces in a worker, or here where a worker has no canvas (Safari before 16.4). */
function tracer() {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
    return {
      trace: async (image: ImageBitmap) => {
        await calm(900); // one at a time, between scrolls
        const c = document.createElement("canvas");
        c.width = image.width;
        c.height = image.height;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        image.close();
        return traceArtwork(g.getImageData(0, 0, c.width, c.height)).cutline;
      },
      end: () => {},
    };
  const worker = new Worker(new URL("./trace.worker.ts", import.meta.url), { type: "module" });
  const waiting = new Map<number, (cut: Cutline | null) => void>();
  worker.onmessage = ({ data }: MessageEvent<TraceAnswer>) => waiting.get(data.id)?.(data.cut);
  worker.onerror = () => waiting.forEach((done) => done(null));
  return {
    trace: (image: ImageBitmap) =>
      new Promise<Cutline | null>((done) => {
        const id = waiting.size;
        waiting.set(id, done);
        worker.postMessage({ id, image } satisfies TraceAsk, [image]);
      }),
    end: () => worker.terminate(),
  };
}

async function load(name: string, trace: (image: ImageBitmap) => Promise<Cutline | null>): Promise<Art | null> {
  const img = new Image();
  img.src = `/stickers/table/${name}.webp`;
  const [small] = await Promise.all([smallImage(img.src, { box: 320 }), img.decode().catch(() => undefined)]);
  if (!small || !img.naturalWidth) return null;
  const cut = await trace(small);
  return cut ? { img, cut } : null;
}

/** The traced line, rounded as it is on the product page, as evenly spaced points. */
function spaced(cut: Cutline, w: number, h: number): Pt[] {
  const p = cut.points.map(([u, v]): Pt => [(u - 0.5) * w, (v - 0.5) * h]);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const fine: Pt[] = [];
  p.forEach((v, i) => {
    const a = mid(p[(i - 1 + p.length) % p.length], v);
    const b = mid(v, p[(i + 1) % p.length]);
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      fine.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * v[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * v[1] + t * t * b[1]]);
    }
  });
  let start = 0;
  fine.forEach((q, i) => {
    if (q[0] < fine[start][0]) start = i;
  });
  const loop = [...fine.slice(start), ...fine.slice(0, start), fine[start]];
  const out: Pt[] = [loop[0]];
  let need = STEP;
  for (let i = 1; i < loop.length; i++) {
    let [x, y] = loop[i - 1];
    const [bx, by] = loop[i];
    let d = Math.hypot(bx - x, by - y);
    while (d >= need && d > 0) {
      x += ((bx - x) * need) / d;
      y += ((by - y) * need) / d;
      out.push([x, y]);
      d = Math.hypot(bx - x, by - y);
      need = STEP;
    }
    need -= d;
  }
  // a blade can't turn in a pixel: ease out what the tracing left ragged
  let eased = out;
  const n = eased.length;
  for (let pass = 0; pass < 2; pass++)
    eased = eased.map((_, i) => {
      let sx = 0;
      let sy = 0;
      for (let j = -3; j <= 3; j++) {
        const q = eased[(i + j + n) % n];
        sx += q[0];
        sy += q[1];
      }
      return [sx / 7, sy / 7];
    });
  return [...eased, eased[0]];
}

export class CutSeam {
  private w = 0;
  private h = 0;
  private dpr = 1;
  private p = -1;
  private pieces: Piece[] = [];

  private constructor(
    private canvas: HTMLCanvasElement,
    private c: CanvasRenderingContext2D,
    private art: (Art & (typeof STICKERS)[number])[],
  ) {}

  static async create(canvas: HTMLCanvasElement) {
    const c = canvas.getContext("2d");
    if (!c) return null;
    const list = STICKERS.slice(0, canvas.clientWidth < 700 ? 3 : STICKERS.length);
    const { trace, end } = tracer();
    const art = (await Promise.all(list.map(async (s) => ({ s, a: await load(s.src, trace) })))).flatMap(({ s, a }) => (a ? [{ ...s, ...a }] : []));
    end();
    return art.length ? new CutSeam(canvas, c, art) : null;
  }

  size() {
    const b = this.canvas.getBoundingClientRect();
    const w = (this.w = Math.round(b.width));
    const h = (this.h = Math.round(b.height));
    const dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, 2));
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    // as many as fit at a good size, in one row from edge to edge of the page's own margins
    const n = Math.min(this.art.length, Math.max(3, Math.round(w / 200)));
    const art = this.art.slice(0, n);
    // (on phones the outer two hang over the edge a little, as on the hero's table, so all are bigger)
    const edge = w < 700 ? -w * 0.035 : Math.min(48, Math.max(16, w * 0.03)) + 4;
    const box = art.map(({ cut, fit }) => ({ w: Math.sqrt(cut.aspect) * fit, h: fit / Math.sqrt(cut.aspect) }));
    const sum = box.reduce((a, x) => a + x.w, 0);
    const tallest = Math.max(...box.map((x) => x.h));
    const room = w - edge * 2;
    const k = Math.min((room - (n - 1) * Math.max(12, w * 0.016)) / sum, (h * 0.76) / tallest);
    const gap = (room - sum * k) / Math.max(1, n - 1);
    let x = edge;
    this.pieces = art.map(({ img, cut, tilt, dy }, i) => {
      const pw = box[i].w * k;
      const ph = box[i].h * k;
      const sprite = document.createElement("canvas");
      sprite.width = Math.ceil((pw + 4) * dpr);
      sprite.height = Math.ceil((ph + 4) * dpr);
      const g = sprite.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, (pw / 2 + 2) * dpr, (ph / 2 + 2) * dpr);
      g.imageSmoothingQuality = "high";
      const pts = spaced(cut, pw, ph);
      const outline = new Path2D();
      for (const q of pts) outline.lineTo(q[0], q[1]);
      outline.closePath();
      g.fillStyle = "#fff";
      g.fill(outline);
      g.clip(outline);
      const { crop: c, inset: q } = cut;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      g.drawImage(img, c.x * iw, c.y * ih, c.w * iw, c.h * ih, (q.x - 0.5) * pw, (q.y - 0.5) * ph, q.w * pw, q.h * ph);
      const piece: Piece = { sprite, pts, path: outline, x: x + pw / 2, y: h * (0.5 + dy), w: pw, h: ph, tilt: (tilt * Math.PI) / 180 };
      x += pw + gap;
      return piece;
    });
    const p = this.p;
    this.p = -1;
    if (p >= 0) this.render(p);
  }

  render(p: number) {
    if (!this.w || Math.abs(p - this.p) < 0.0004) return;
    this.p = p;
    const { c, w, h, dpr, pieces } = this;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const wait = pieces.length > 1 ? (1 - CUTTING - FREE - 0.04) / (pieces.length - 1) : 0;

    pieces.forEach((s, i) => {
      const at = 0.02 + i * wait;
      const cut = inOut(sat((p - at) / CUTTING));
      const free = sat((p - at - CUTTING) / FREE);
      const last = s.pts.length - 1;
      const blade = cut * last;
      c.save();
      c.translate(s.x, s.y);

      if (cut >= 1) {
        // free of the sheet: up, round to its own angle, and down
        const lift = Math.sin(Math.PI * free);
        c.rotate(s.tilt * slap(free));
        c.scale(1 + 0.1 * lift, 1 + 0.1 * lift);
        c.shadowColor = "rgba(8,16,60,0.42)";
        c.shadowBlur = (3 + 7 * sat(free * 4) + 16 * lift) * dpr;
        c.shadowOffsetY = (1 + 4 * sat(free * 4) + 12 * lift) * dpr;
        c.drawImage(s.sprite, -s.w / 2 - 2, -s.h / 2 - 2, s.w + 4, s.h + 4);
      } else {
        if (cut > 0) {
          // what the blade has been round, uncovered from the middle out
          c.save();
          c.clip(s.path);
          c.beginPath();
          c.moveTo(0, 0);
          for (let k = 0; k <= blade; k++) c.lineTo(s.pts[k][0], s.pts[k][1]);
          c.closePath();
          c.clip();
          c.drawImage(s.sprite, -s.w / 2 - 2, -s.h / 2 - 2, s.w + 4, s.h + 4);
          c.restore();
        }
        const from = Math.ceil(blade);
        c.lineCap = "butt";
        c.lineJoin = "round";
        c.strokeStyle = LINER;
        c.globalAlpha = 0.7;
        c.lineWidth = 2;
        c.setLineDash([8, 6]);
        c.lineDashOffset = from * STEP; // the dashes stay where they are as the blade eats them
        c.beginPath();
        for (let k = from; k <= last; k++) c.lineTo(s.pts[k][0], s.pts[k][1]);
        c.stroke();
        c.setLineDash([]);
        if (cut > 0) {
          const tail = last * 0.3;
          c.strokeStyle = SIGNAL;
          c.lineWidth = 3;
          for (let k = Math.max(0, Math.floor(blade - tail)); k < blade; k += 5) {
            c.globalAlpha = sat(1 - (blade - k) / tail) ** 1.3;
            c.beginPath();
            for (let j = k; j <= Math.min(k + 5, last); j++) c.lineTo(s.pts[j][0], s.pts[j][1]);
            c.stroke();
          }
          c.globalAlpha = 1;
          const [bx, by] = s.pts[Math.min(last, Math.round(blade))];
          c.beginPath();
          c.arc(bx, by, 6.5 * sat(cut * 14) * sat((1 - cut) * 14), 0, Math.PI * 2);
          c.fillStyle = SIGNAL;
          c.fill();
          c.lineWidth = 2.5;
          c.strokeStyle = INK;
          c.stroke();
        }
      }
      c.restore();
    });
  }

  destroy() {
    this.pieces = [];
    this.w = 0;
  }
}
