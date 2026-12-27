/**
 * The outline of a sticker, traced from its low-res alpha (art.ts mask): closed loops of points
 * about `step` apart, in the sticker's own px with the centre at 0,0 and y up, each with the
 * direction that faces out. Used by the snow, which lies on whatever edge faces up.
 */
export type Outline = { n: number; x: Float32Array; y: Float32Array; nx: Float32Array; ny: Float32Array; arc: Float32Array };

const ISO = 110;

export function traceOutline(a: { mask: Uint8ClampedArray; maskW: number; maskH: number; width: number; height: number }, step: number): Outline[] {
  const { mask, maskW: w, maskH: h } = a;
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : mask[j * w + i]) - ISO;
  // marching squares: each crossed cell edge leads to the next
  const next = new Map<number, number>();
  const where = new Map<number, [number, number]>();
  const S = w + 3;
  const key = (i: number, j: number, down: 0 | 1) => ((j + 1) * S + i + 1) * 2 + down;
  const cross = (i: number, j: number, down: 0 | 1) => {
    const k = key(i, j, down);
    if (!where.has(k)) {
      const v0 = at(i, j);
      const v1 = down ? at(i, j + 1) : at(i + 1, j);
      const t = v0 / (v0 - v1);
      where.set(k, down ? [i, j + t] : [i + t, j]);
    }
    return k;
  };
  for (let j = -1; j < h; j++)
    for (let i = -1; i < w; i++) {
      // most cells are all sticker or all table: pass them quickly
      if (i >= 0 && j >= 0 && i < w - 1 && j < h - 1) {
        const q = j * w + i;
        const solid = mask[q] > ISO;
        if (mask[q + 1] > ISO === solid && mask[q + w] > ISO === solid && mask[q + w + 1] > ISO === solid) continue;
      }
      const c = (at(i, j) > 0 ? 1 : 0) | (at(i + 1, j) > 0 ? 2 : 0) | (at(i + 1, j + 1) > 0 ? 4 : 0) | (at(i, j + 1) > 0 ? 8 : 0);
      if (c === 0 || c === 15) continue;
      const top = () => cross(i, j, 0);
      const right = () => cross(i + 1, j, 1);
      const bottom = () => cross(i, j + 1, 0);
      const left = () => cross(i, j, 1);
      const go = (from: () => number, to: () => number) => next.set(from(), to());
      if (c === 1) go(top, left);
      else if (c === 2) go(right, top);
      else if (c === 3) go(right, left);
      else if (c === 4) go(bottom, right);
      else if (c === 5) {
        go(top, left);
        go(bottom, right);
      } else if (c === 6) go(bottom, top);
      else if (c === 7) go(bottom, left);
      else if (c === 8) go(left, bottom);
      else if (c === 9) go(top, bottom);
      else if (c === 10) {
        go(right, top);
        go(left, bottom);
      } else if (c === 11) go(right, bottom);
      else if (c === 12) go(left, right);
      else if (c === 13) go(top, right);
      else if (c === 14) go(left, top);
    }

  const sx = a.width / w;
  const sy = a.height / h;
  const out: Outline[] = [];
  while (next.size) {
    const start = next.keys().next().value as number;
    const pts: [number, number][] = [];
    for (let k: number | undefined = start; k !== undefined; ) {
      const p = where.get(k)!;
      pts.push([(p[0] + 0.5) * sx - a.width / 2, a.height / 2 - (p[1] + 0.5) * sy]);
      const n = next.get(k);
      next.delete(k);
      k = n === start || n === undefined ? undefined : n;
    }
    const loop = resample(pts, step);
    if (loop) out.push(loop);
  }
  return out;
}

/** Even spacing, a light smoothing, and the way each point faces. Holes and specks are dropped. */
function resample(pts: [number, number][], step: number): Outline | null {
  const m = pts.length;
  let area = 0;
  let total = 0;
  const run = [0];
  for (let i = 0; i < m; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % m];
    area += ax * by - bx * ay;
    total += Math.hypot(bx - ax, by - ay);
    run.push(total);
  }
  if (total < 60) return null;
  const n = Math.max(12, Math.round(total / step));
  let x = new Float32Array(n);
  let y = new Float32Array(n);
  for (let k = 0, i = 0; k < n; k++) {
    const d = (k / n) * total;
    while (run[i + 1] < d) i++;
    const t = (d - run[i]) / (run[i + 1] - run[i] || 1);
    const p = pts[i];
    const q = pts[(i + 1) % m];
    x[k] = p[0] + (q[0] - p[0]) * t;
    y[k] = p[1] + (q[1] - p[1]) * t;
  }
  for (let pass = 0; pass < 2; pass++) {
    const x2 = new Float32Array(n);
    const y2 = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const a = (k + n - 1) % n;
      const b = (k + 1) % n;
      x2[k] = (x[a] + 2 * x[k] + x[b]) / 4;
      y2[k] = (y[a] + 2 * y[k] + y[b]) / 4;
    }
    x = x2;
    y = y2;
  }
  // outer loops run clockwise (inside on the right, y up); a hole runs the other way: skip it
  if (area >= 0) return null;
  const nx = new Float32Array(n);
  const ny = new Float32Array(n);
  const arc = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const a = (k + n - 2) % n;
    const b = (k + 2) % n;
    const tx = x[b] - x[a];
    const ty = y[b] - y[a];
    const l = Math.hypot(tx, ty) || 1;
    nx[k] = -ty / l;
    ny[k] = tx / l;
    arc[k] = (k / n) * total;
  }
  return { n, x, y, nx, ny, arc };
}
