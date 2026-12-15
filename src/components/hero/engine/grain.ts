/*
 * The stock under the ink: one small tileable texture, made once in code, that every sticker
 * samples in its shader (shaders.ts). It is what makes the artwork read as printed on something.
 *   r, g  the paper's tooth, as a surface normal (0.5 = flat), so raking light picks it out;
 *         sampled again at a large scale it is the slow wave in a gloss laminate
 *   b     kraft fibres: short light and dark strokes in every direction (0.5 = none)
 *   a     ink mottle: how the ink density drifts over the sheet (0.5 = even)
 */

import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from "three";
import { rng } from "./art";

const SIZE = 256;

/** Tileable value noise: a wrapped lattice of `cells` × `cells` random values, smoothly blended. */
function noise(cells: number, seed: number) {
  const r = rng(seed);
  const lattice = Float32Array.from({ length: cells * cells }, () => r());
  const out = new Float32Array(SIZE * SIZE);
  const step = SIZE / cells;
  for (let y = 0; y < SIZE; y++) {
    const gy = y / step;
    const y0 = Math.floor(gy);
    const ty = gy - y0;
    const sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < SIZE; x++) {
      const gx = x / step;
      const x0 = Math.floor(gx);
      const tx = gx - x0;
      const sx = tx * tx * (3 - 2 * tx);
      const at = (i: number, j: number) => lattice[((j + cells) % cells) * cells + ((i + cells) % cells)];
      const top = at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx;
      const bottom = at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx;
      out[y * SIZE + x] = top * (1 - sy) + bottom * sy;
    }
  }
  return out;
}

/** Kraft fibres: short strokes, drawn three times over so the tile repeats without a seam. */
function fibres(seed: number) {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const r = rng(seed);
  ctx.lineCap = "round";
  for (let i = 0; i < 1400; i++) {
    const x = r() * SIZE;
    const y = r() * SIZE;
    const len = 2 + r() * 9;
    const a = r() * Math.PI * 2;
    const light = r() > 0.55;
    const v = light ? 160 + r() * 70 : 40 + r() * 60;
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.35})`;
    ctx.lineWidth = 0.6 + r() * 0.9;
    for (const ox of [-SIZE, 0, SIZE])
      for (const oy of [-SIZE, 0, SIZE]) {
        ctx.beginPath();
        ctx.moveTo(x + ox, y + oy);
        ctx.lineTo(x + ox + Math.cos(a) * len, y + oy + Math.sin(a) * len);
        ctx.stroke();
      }
  }
  return ctx.getImageData(0, 0, SIZE, SIZE).data;
}

export function makeGrain() {
  // the tooth: fine bumps only (a softer swell reads as crumpled paper, not a fresh sheet)
  const fine = noise(128, 11);
  const mid = noise(64, 23);
  const height = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < height.length; i++) height[i] = fine[i] * 0.78 + mid[i] * 0.22;
  const mottle = noise(8, 51);
  const mottleFine = noise(32, 67);
  const fib = fibres(83);

  const data = new Uint8Array(SIZE * SIZE * 4);
  const h = (x: number, y: number) => height[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const nx = (h(x - 1, y) - h(x + 1, y)) * 1.8;
      const ny = (h(x, y + 1) - h(x, y - 1)) * 1.8;
      data[i * 4] = Math.round(Math.min(1, Math.max(0, 0.5 + nx)) * 255);
      data[i * 4 + 1] = Math.round(Math.min(1, Math.max(0, 0.5 + ny)) * 255);
      data[i * 4 + 2] = fib[i * 4];
      data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, 0.5 + (mottle[i] - 0.5) * 0.9 + (mottleFine[i] - 0.5) * 0.45)) * 255);
    }
  }
  const tex = new DataTexture(data, SIZE, SIZE, RGBAFormat, UnsignedByteType);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
