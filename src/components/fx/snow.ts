/*
 * The snowfall in front of the homepage (client, 2026-12-27; on while CHRISTMAS is). Small soft
 * flakes at every depth on one fixed canvas over the page: near ones are a little bigger, fall
 * faster and move more with the scroll. Each has a faint blue shadow, which gives it depth on the
 * blue and an edge on cream. Over small text they thin out, so every word stays easy to read.
 *
 * Some of them land: `ground` is the snow lying on the hero's stickers (hero/engine/snowcaps.ts).
 * What is shaken off the stickers comes back here as powder: lumps drop fast and break up on the
 * way, dust is stopped by the air and drifts down.
 */

import { pace } from "@/lib/pace";

type Flake = {
  x: number;
  y: number;
  /** 0 far, 1 near */
  z: number;
  size: number;
  fall: number; // px a second
  sway: number; // px
  beat: number; // sways a second
  phase: number;
  lands: boolean; // falls at the stickers' distance, so it can settle on one
  melt: number; // 1 in the open, down to QUIET over text
};

type Speck = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** the speed the air lets it reach, px a second */
  top: number;
  age: number;
  life: number;
  phase: number;
  look: number;
};

/** A block of small text, in page px. */
export type Words = { x: number; y: number; r: number; b: number };

/** Where the text is: on the page (kept by the caller, so asking is free), and on the header, which moves. */
export type Text = { page(): Words[]; header(): Words[] };

/** Something the snow can settle on: true when what fell from y0 to y1 at x stays there. */
export type Ground = { land(x: number, y0: number, y1: number, depth: number): boolean };

const SNOW = "#fbfcff";
const SHADOW = "rgba(9, 20, 92, 0.6)";
const PAD = 1.4; // a sprite is this much wider than its flake, to leave room for the shadow
const QUIET = 0.22; // how much of a flake is left over text
const REREAD = 0.4; // seconds between looks at where the text is
const GRAVITY = 1500; // px/s²
const MOST = 620; // specks of powder in the air
const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Draws a flake's shape, then lays it down again over its own soft shadow. */
function shaded(px: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const size = Math.round(px * PAD);
  const shape = document.createElement("canvas");
  shape.width = shape.height = size;
  const a = shape.getContext("2d")!;
  a.translate(size / 2, size / 2);
  draw(a);
  const out = document.createElement("canvas");
  out.width = out.height = size;
  const b = out.getContext("2d")!;
  b.shadowColor = SHADOW;
  b.shadowBlur = px * 0.14;
  b.shadowOffsetY = px * 0.05;
  b.drawImage(shape, 0, 0);
  return out;
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, solid: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, SNOW);
  g.addColorStop(solid, SNOW);
  g.addColorStop(1, "rgba(251, 252, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A flake: a soft-edged dot. */
const flake = (px: number) => shaded(px, (ctx) => ball(ctx, 0, 0, px / 2, 0.55));

/** A lump of packed snow: a few balls stuck together, no two alike. */
const lump = (px: number) =>
  shaded(px, (ctx) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.random();
      const d = px * (0.1 + Math.random() * 0.13);
      ball(ctx, Math.cos(a) * d, Math.sin(a) * d, px * (0.17 + Math.random() * 0.1), 0.7);
    }
  });

export class Snowfall {
  /** What the snow can settle on, once the hero's stickers are there. */
  ground: Ground | null = null;
  private ctx: CanvasRenderingContext2D;
  private flakes: Flake[] = [];
  private specks: Speck[] = [];
  private dot = flake(32);
  private lumps = [lump(32), lump(32), lump(32)];
  private W = 0;
  private H = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private time = 0;
  private scroll = 0;
  private level = 0; // fades the whole fall in and out
  private on = false;
  private words: Words[] = []; // the text on screen now
  private read = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private text: Text,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  size(W: number, H: number) {
    const sx = this.W ? W / this.W : 1;
    const sy = this.H ? H / this.H : 1;
    this.W = W;
    this.H = H;
    // the flakes are soft dots: past 1.5 nobody sees the difference, and this canvas covers the
    // whole window in every frame, so its pixels are what the snow costs
    const dpr = Math.min(window.devicePixelRatio || 1, W * H > 1.6e6 ? 1.25 : 1.5) * pace.quality;
    const cw = Math.round(W * dpr);
    if (cw !== this.canvas.width || Math.round(H * dpr) !== this.canvas.height) {
      this.canvas.width = cw;
      this.canvas.height = Math.round(H * dpr);
    }
    this.dpr = dpr;
    for (const f of this.flakes) {
      f.x *= sx;
      f.y *= sy;
    }
    const n = Math.round(Math.min(330, (W * H) / 4600) * (0.4 + 0.6 * pace.quality));
    while (this.flakes.length < n) this.flakes.push(this.make());
    this.flakes.length = n;
  }

  private make(): Flake {
    // most flakes are far away
    const z = Math.pow(Math.random(), 1.6);
    return {
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      z,
      size: 1.7 + z * 4,
      fall: 20 + z * 50,
      sway: 5 + Math.random() * 16,
      beat: 0.05 + Math.random() * 0.1,
      phase: Math.random() * TAU,
      lands: Math.random() < 0.6,
      melt: 1,
    };
  }

  /* ------------------------------------------------------------ powder off the stickers */

  /** How many more specks the air can take. */
  room() {
    return this.on ? MOST - this.specks.length : 0;
  }

  puff(x: number, y: number, vx: number, vy: number, size: number) {
    const big = size > 3;
    this.specks.push({
      x,
      y,
      vx,
      vy,
      size,
      top: big ? 260 + size * 34 : 46 + size * 42 + Math.random() * 40,
      age: 0,
      life: big ? 0.3 + Math.random() * 0.75 : 1.1 + Math.random() * 1.9,
      phase: Math.random() * TAU,
      look: big ? Math.floor(Math.random() * this.lumps.length) : -1,
    });
  }

  private drift(dt: number, wind: number, moved: number) {
    const { ctx, dpr, H } = this;
    const dust: Speck[] = [];
    this.specks = this.specks.filter((p) => {
      p.age += dt;
      // the air holds small specks hard and lumps hardly at all
      const hold = Math.exp((-GRAVITY / p.top) * dt * (p.look < 0 ? 1 : 0.8));
      const breeze = wind * 1.6 + Math.sin(p.phase + p.age * 5.2) * (p.look < 0 ? 26 : 0);
      p.vy = p.top + (p.vy - p.top) * hold;
      p.vx = breeze + (p.vx - breeze) * hold;
      const y0 = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt - moved;
      if (p.y > H + 20) return false;
      // knocked off one sticker, some of it lands on the next
      if (p.age > 0.12 && p.vy > 0 && this.ground?.land(p.x, y0 - moved, p.y, p.size * 0.12)) return false;
      if (p.age >= p.life) {
        // a lump comes apart in the air
        if (p.look >= 0) for (let i = 0; i < 4; i++) dust.push({ ...p, look: -1, size: 1.3 + Math.random() * 1.5, vx: p.vx + (Math.random() - 0.5) * 90, vy: p.vy * (0.5 + Math.random() * 0.4), top: 70 + Math.random() * 90, age: 0.13, life: 0.8 + Math.random() * 1.3, phase: Math.random() * TAU });
        return false;
      }
      const fade = p.look < 0 ? clamp01((p.life - p.age) / 0.7) : 1;
      const d = p.size * PAD;
      ctx.globalAlpha = fade * 0.95 * this.level;
      if (p.look < 0) {
        ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
        ctx.drawImage(this.dot, -d / 2, -d / 2, d, d);
      } else {
        const a = p.phase + p.age * 5;
        const c = Math.cos(a) * dpr;
        const s = Math.sin(a) * dpr;
        ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
        ctx.drawImage(this.lumps[p.look], -d * 0.65, -d * 0.65, d * 1.3, d * 1.3);
      }
      return true;
    });
    this.specks.push(...dust);
  }

  /* ------------------------------------------------------------ the fall */

  start() {
    this.on = true;
    if (this.raf) return;
    this.last = performance.now();
    this.scroll = window.scrollY;
    this.raf = requestAnimationFrame(this.tick);
  }

  /** `now`: stop without the fade (the tab is hidden, or the page is going away). */
  stop(now = false) {
    this.on = false;
    if (!now) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private tick = (t: number) => {
    const dt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    this.time += dt;
    this.level = clamp01(this.level + (this.on ? dt / 1.4 : -dt / 0.6));
    const { ctx, W, H, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.on && this.level === 0) {
      this.raf = 0;
      this.specks = [];
      return;
    }
    this.raf = requestAnimationFrame(this.tick);
    pace.drew();

    const y0 = window.scrollY;
    const moved = y0 - this.scroll;
    this.scroll = y0;
    // a breeze that comes and goes
    const wind = Math.sin(this.time * 0.17) * 9 + Math.sin(this.time * 0.063 + 1.3) * 12;
    this.read -= dt;
    if (this.read <= 0) {
      this.read = REREAD;
      const page = this.text.page().filter((w) => w.b > y0 - 200 && w.y < y0 + H + 200);
      this.words = page.concat(this.text.header());
    }

    for (const f of this.flakes) {
      const was = f.y - moved; // where it was, seen from the page as it is now
      f.y += f.fall * dt - moved * (0.06 + f.z * 0.3);
      f.x += wind * (0.35 + f.z * 0.65) * dt;
      const m = f.size + 26;
      if (f.y > H + m || f.y < -m) {
        const span = H + 2 * m;
        f.y = ((((f.y + m) % span) + span) % span) - m;
        f.x = Math.random() * W;
      }
      if (f.x > W + m) f.x -= W + 2 * m;
      else if (f.x < -m) f.x += W + 2 * m;

      const x = f.x + Math.sin(this.time * f.beat * TAU + f.phase) * f.sway;
      if (f.lands && moved === 0 && this.ground?.land(x, was, f.y, 0.5 + f.size * 0.3)) {
        // it has settled: another one starts from the top
        f.y = -m + 2;
        f.x = Math.random() * W;
        f.melt = 1;
        continue;
      }
      const near = f.size / 2 + 6;
      const py = f.y + y0;
      const over = this.words.some((w) => x > w.x - near && x < w.r + near && py > w.y - near && py < w.b + near);
      f.melt += ((over ? QUIET : 1) - f.melt) * Math.min(1, dt * (over ? 9 : 3));
      ctx.globalAlpha = (0.45 + f.z * 0.5) * f.melt * this.level;
      const d = f.size * PAD;
      ctx.setTransform(dpr, 0, 0, dpr, x * dpr, f.y * dpr);
      ctx.drawImage(this.dot, -d / 2, -d / 2, d, d);
    }
    if (this.specks.length) this.drift(dt, wind, moved);
    ctx.globalAlpha = 1;
  };
}
