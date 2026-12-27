import { BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, Group, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, AddEquation, DoubleSide } from "three";
import { traceOutline, type Outline } from "./outline";
import type { SnowLayer, Sticker, TableFrame } from "./stage";

/*
 * Snow that settles on the stickers (client, 2026-12-27: it should collect on them and fall off
 * realistically when they are moved or shaken).
 *
 * Every point of a sticker's outline carries a depth of snow. While snow falls, the points that
 * face up collect it; the pile behaves like a sandpile (it creeps level, and anything steeper than
 * the angle of repose slides on to its neighbour, or off the end). Each spot has a full depth (DEEP),
 * and when all of them are there it stops: no more is added, and nothing is computed or drawn until
 * some of it is lost. Then those spots fill up again. When the sticker moves, the snow
 * feels the sticker's own acceleration: a gentle carry keeps most of it, a jerk or a shake throws
 * it off, a tilt lets it slide, a peeled edge drops what lay on it, and slapping the sticker back
 * down knocks more loose. What comes off leaves with the speed the sticker had and becomes powder,
 * which fx/snow.ts lets fall in front of the page.
 *
 * It is drawn as a strip along the outline in the table's own scene, one place above its sticker,
 * so a sticker lying on top also covers the snow, and the two never drift apart.
 */

/** Where the loose snow goes: x, y in window px, the speed it leaves with, how big a lump it is. */
export type Powder = { puff(x: number, y: number, vx: number, vy: number, size: number): void; room(): number };

const STEP = 3; // sticker px between two points of the outline
const REPOSE = 1.05; // steepest slope a pile holds
const HOLD = 1.1; // px of step that sticks by itself
const LIFT = 130; // as in stage.ts: how far a held sticker rises
const GRAIN = 11; // px² of fallen snow per speck of powder
const MAX_FRAME = 46; // specks let go in one frame, all stickers together
const GROW = 1.4; // px a second on a bare, level edge
const DEEP = { per: 12, least: 7, most: 12 }; // px: how deep a full layer is, for the table's scale
const REDRAW = 0.08; // seconds between two drawings of a pile that only grows

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const vertex = /* glsl */ `
  attribute vec3 aSnow;   // px along the edge, -1 shadow | 0 lip | 1 crest, depth in px
  varying vec3 vSnow;
  void main() {
    vSnow = aSnow;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform float uSeed;
  varying vec3 vSnow;

  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float T = vSnow.z;
    float deep = smoothstep(0.35, 2.4, T);
    if (vSnow.y < 0.0) {
      // the shade it throws on the sticker, soft and close
      float s = 1.0 + vSnow.y;
      float a = s * s * 0.36 * smoothstep(0.8, 5.0, T) * uOpacity;
      gl_FragColor = vec4(vec3(0.05, 0.09, 0.32) * a, a);
      return;
    }
    float y = vSnow.y * T;                         // px up from the lip
    vec2 p = vec2(vSnow.x + uSeed, y);
    float fine = noise(p * 0.85);
    float lumps = noise(p * vec2(0.17, 0.24) + 9.0);
    float crumb = (fine - 0.5) * 1.7 + (lumps - 0.5) * 1.5;
    // both edges crumble: no snow ends in a clean line
    float a = smoothstep(-0.2, 1.1, T - y + crumb * 0.55 - 0.35) * smoothstep(-0.1, 1.2, y + crumb * 0.7 + 0.2);
    // a dusting is separate grains before it is a blanket
    a *= mix(smoothstep(0.42, 0.75, fine), 1.0, deep);
    if (a < 0.01) discard;

    // light from above: white on the shoulder, sky blue where it turns under
    float h = clamp(vSnow.y + (lumps - 0.5) * 0.34, 0.0, 1.0);
    float slope = noise(p * vec2(0.17, 0.24) + vec2(9.6, 8.4)) - lumps;
    vec3 col = mix(vec3(0.62, 0.71, 0.94), vec3(0.9, 0.94, 1.0), smoothstep(0.0, 0.42, h));
    col = mix(col, vec3(1.0), smoothstep(0.34, 0.8, h));
    col += slope * 0.16 + (fine - 0.5) * 0.05;
    a *= uOpacity;
    gl_FragColor = vec4(min(col, 1.0) * a, a);
  }
`;

type Cap = {
  s: Sticker;
  o: Outline[];
  loops: Loop[];
  group: Group;
  mat: ShaderMaterial;
  // how it moved last time
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  lift: number;
  rot: number;
  k: number;
  epoch: number;
  full: boolean; // every spot has all it holds, and nothing is moving it
  owed: number; // snow let go but not yet turned into a whole speck
  shook: boolean;
};

type Loop = {
  o: Outline;
  amt: Float32Array; // depth of snow, screen px
  most: Float32Array; // the depth at which each spot is full
  lump: Float32Array; // how much more or less each spot holds
  loose: Float32Array; // how easily each spot lets go: snow breaks off in patches
  X: Float32Array; // where the point is from the sticker's middle, screen px, y up
  Y: Float32Array;
  up: Float32Array; // 1 faces straight up, 0 sideways
  drawn: Float32Array;
  geo: BufferGeometry;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
};

const material = (seed: number) =>
  new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    uniforms: { uOpacity: { value: 1 }, uSeed: { value: seed } },
  });

/** Deals out new weak spots along an edge, each a few dozen px long. */
function crack(loose: Float32Array) {
  const n = loose.length;
  const a = Math.random() * 6.28;
  const b = Math.random() * 6.28;
  // whole waves round the outline, so its two ends meet
  const w = Math.max(2, Math.round(n / 34));
  const v = Math.max(3, Math.round(n / 13));
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 6.2832;
    const s = 0.5 + 0.34 * Math.sin(t * w + a) + 0.16 * Math.sin(t * v + b);
    loose[i] = 0.12 + 2.3 * s * s;
  }
  return loose;
}

export class SnowCaps implements SnowLayer {
  readonly group = new Group();
  private caps = new Map<Sticker, Cap>();
  private frame: TableFrame | null = null;
  private opacity = 1;
  private leaving = false;
  private budget = 0;
  private since = 0; // seconds since the last drawing

  // never drawn: it lets the stage compile the snow's shader before there is any snow
  private first = new Mesh(new BufferGeometry(), material(0));

  constructor(private powder: Powder) {
    this.first.visible = false;
    this.group.add(this.first);
  }

  /** Melts what lies there; step() reports `gone` when there is nothing left to draw. */
  leave() {
    this.leaving = true;
  }
  get gone() {
    return this.leaving && this.opacity <= 0;
  }

  /* ------------------------------------------------------------ building */

  private cap(s: Sticker): Cap {
    const old = this.caps.get(s);
    if (old) return old;
    const o = traceOutline(s.art, STEP);
    const mat = material(this.caps.size * 61.7);
    const group = new Group();
    const loops = o.map((l) => this.loop(l, mat, group));
    this.group.add(group);
    const st = s.state;
    const c: Cap = { s, o, loops, group, mat, x: st.x, y: st.y, vx: 0, vy: 0, ax: 0, ay: 0, lift: st.lift, rot: NaN, k: 0, epoch: -1, full: false, owed: 0, shook: false };
    this.caps.set(s, c);
    return c;
  }

  private loop(o: Outline, mat: ShaderMaterial, group: Group): Loop {
    const n = o.n;
    // slow bumps along the edge, so a pile is never the same height all the way
    const lump = new Float32Array(n);
    const f = [2, 5, 9, 17].map((c) => ({ c, a: 0.5 / Math.sqrt(c), p: Math.random() * 6.28 }));
    for (let k = 0; k < n; k++) lump[k] = 0.88 + f.reduce((v, w) => v + w.a * Math.sin((k / n) * 6.2832 * w.c + w.p), 0) * 0.55 + (Math.random() - 0.5) * 0.12;
    const geo = new BufferGeometry();
    const pos = new BufferAttribute(new Float32Array((n + 1) * 9), 3).setUsage(DynamicDrawUsage);
    const snow = new BufferAttribute(new Float32Array((n + 1) * 9), 3).setUsage(DynamicDrawUsage);
    geo.setAttribute("position", pos);
    geo.setAttribute("aSnow", snow);
    const index: number[] = [];
    for (let k = 0; k < n; k++) {
      const a = k * 3;
      const b = a + 3;
      index.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2);
    }
    geo.setIndex(index);
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    group.add(mesh);
    const zero = () => new Float32Array(n);
    return { o, amt: zero(), most: zero(), lump, loose: crack(new Float32Array(n)), X: zero(), Y: zero(), up: zero(), drawn: zero(), geo, mesh };
  }

  /* ------------------------------------------------------------ each frame */

  /** Lets the snow settle, slide and fall for `dt` seconds. True when it has to be drawn again. */
  step(f: TableFrame, dt: number) {
    this.frame = f;
    this.budget = Math.min(MAX_FRAME, this.powder.room());
    let redraw = false;
    let grew = false;
    let traced = false;
    this.since += dt;
    if (this.leaving) {
      this.opacity = Math.max(0, this.opacity - dt / 0.7);
      redraw = true;
    }
    for (const s of f.stickers) {
      if (!s.active || s.state.opacity < 0.6) continue;
      if (!this.caps.has(s)) {
        // tracing an outline takes a moment: one sticker a frame
        if (traced) continue;
        traced = true;
      }
      const change = this.settle(this.cap(s), f, dt);
      if (change === "fell") redraw = true;
      else if (change === "grew") grew = true;
    }
    // it piles up too slowly to need every frame; what falls does
    return redraw || (grew && this.since > REDRAW);
  }

  /** A full layer: thinner on a slope, rounded off at the ends, never steeper than snow can lie. */
  private brim(l: Loop, deep: number) {
    const { most, amt, X, Y, up, lump } = l;
    const n = l.o.n;
    for (let i = 0; i < n; i++) most[i] = up[i] > 0.3 ? deep * Math.min(1.25, lump[i]) * smooth(0.3, 0.86, up[i]) : 0;
    // twice round each way, so the ends of the loop agree too
    for (const way of [1, -1])
      for (let q = 0; q < n * 2; q++) {
        const i = (way > 0 ? q : 2 * n - 1 - q) % n;
        const j = (i + way + n) % n;
        const top = Y[i] + most[i] + Math.abs(X[j] - X[i]) * REPOSE + HOLD * 0.8;
        most[j] = clamp(top - Y[j], 0, most[j]);
      }
    for (let i = 0; i < n; i++) amt[i] = Math.min(amt[i], deep * 1.5);
  }

  private settle(c: Cap, f: TableFrame, dt: number) {
    const { s } = c;
    const st = s.state;
    const k = f.base * s.itemScale * st.scale;

    // how the sticker is moving: a jump in the layout is not a movement
    if (c.epoch !== f.epoch) {
      c.epoch = f.epoch;
      c.x = st.x;
      c.y = st.y;
      c.vx = c.vy = c.ax = c.ay = 0;
    }
    const pvx = c.vx;
    const pvy = c.vy;
    const e = 1 - Math.exp(-dt / 0.03);
    c.vx += ((st.x - c.x) / dt - c.vx) * e;
    c.vy += ((st.y - c.y) / dt - c.vy) * e;
    c.ax += ((c.vx - pvx) / dt - c.ax) * e;
    c.ay += ((c.vy - pvy) / dt - c.ay) * e;
    c.x = st.x;
    c.y = st.y;
    const jolt = st.lift - c.lift;
    c.lift = st.lift;
    const speed = Math.hypot(c.vx, c.vy);
    const jerk = Math.hypot(c.ax, c.ay);

    // turned, or resized: every point has a new place
    if (c.rot !== st.rot || Math.abs(c.k - k) > 1e-4) {
      const co = Math.cos(st.rot);
      const si = Math.sin(st.rot);
      for (const l of c.loops)
        for (let i = 0; i < l.o.n; i++) {
          l.X[i] = (l.o.x[i] * co + l.o.y[i] * si) * k;
          l.Y[i] = (l.o.y[i] * co - l.o.x[i] * si) * k;
          l.up[i] = l.o.ny[i] * co - l.o.nx[i] * si;
        }
      c.rot = st.rot;
      c.k = k;
      c.full = false;
      for (const l of c.loops) this.brim(l, clamp(DEEP.per * f.base, DEEP.least, DEEP.most));
    }

    // what shakes loose this frame, as a share of what is there
    const shaken = clamp((jerk - 2600) / 15000, 0, 1.8) * 6.5 + clamp((speed - 700) / 1500, 0, 1) * 1.1;
    const knocked = jolt < 0 ? -jolt * 0.75 : jolt * 0.22;
    const lose = 1 - Math.exp(-shaken * dt - knocked);
    // the peeled part of the edge lets go of everything on it
    const px = Math.cos(st.pa);
    const py = Math.sin(st.pa);
    const reach = st.peel > 4 ? this.reach(c, px, py) - st.peel : Infinity;

    if (lose > 0.0005 || reach < Infinity) c.full = false;
    if (c.full) return null;
    let still = lose <= 0.0005 && reach === Infinity;

    const deep = clamp(DEEP.per * f.base, DEEP.least, DEEP.most);
    const falling = this.leaving ? 0 : GROW * (st.lift > 0.2 ? 0.4 : 1);
    const off = this.origin(c, f);
    let grew = false;
    let fell = false;

    for (const l of c.loops) {
      const { amt, most, up, X, Y } = l;
      const n = l.o.n;
      for (let i = 0; i < n; i++) {
        const u = up[i];
        if (u < 0.12 && amt[i] === 0) continue;
        // settling: straight on to a level edge, less on a slope, slower as it fills, until it is full
        if (falling && amt[i] < most[i]) {
          amt[i] = Math.min(most[i], amt[i] + falling * dt * u * (1.08 - amt[i] / most[i]) * (0.5 + Math.random()));
          still = false;
        }
        if (amt[i] <= 0) continue;

        let gone = 0;
        // a lump goes before a dusting does
        if (lose > 0.0005) gone += amt[i] * Math.min(1, lose * (0.5 + 0.7 * (amt[i] / deep)) * l.loose[i] * (0.6 + 0.8 * Math.random()));
        // too steep to lie on
        if (u < 0.42) gone += amt[i] * (1 - Math.exp(-dt * 9 * (0.42 - u) * 2.4));
        if (l.o.x[i] * px + l.o.y[i] * py > reach) gone += amt[i] * (1 - Math.exp(-dt * 16));
        if (gone > 0) {
          gone = Math.min(gone, amt[i]);
          this.release(c, off, X[i], Y[i] + amt[i] * 0.6, gone * STEP * k * Math.max(0.3, u), pvx, pvy, l.o.x[i] > 0 ? 1 : -1, u, lose);
          amt[i] -= gone;
          if (gone > 0.002) still = false;
        }
      }
      if (this.slide(c, l, off, dt, pvx, pvy)) still = false;

      // worth drawing again?
      for (let i = 0; i < n; i++) {
        const d = amt[i] - l.drawn[i];
        if (d > 0.22) grew = true;
        else if (d < -0.22) fell = true;
      }
    }
    // the next knock breaks it somewhere else
    if (c.shook && lose < 0.0005) for (const l of c.loops) crack(l.loose);
    c.shook = lose >= 0.0005;
    c.full = still && !this.leaving;
    return fell ? "fell" : grew ? "grew" : null;
  }

  /** The pile finds its own shape: it creeps level, and steps too steep to stand slide down. True while it moves. */
  private slide(c: Cap, l: Loop, off: { x: number; y: number }, dt: number, vx: number, vy: number) {
    const { amt, most, X, Y, up } = l;
    const n = l.o.n;
    const creep = Math.min(0.2, dt * 1.1);
    let moved = false;
    for (let pass = 0; pass < 2; pass++)
      for (let q = 0; q < n; q++) {
        const i = pass ? n - 1 - q : q;
        const j = (i + 1) % n;
        if (amt[i] <= 0 && amt[j] <= 0) continue;
        const dx = Math.abs(X[j] - X[i]);
        const d = Y[i] + amt[i] - Y[j] - amt[j];
        const from = d > 0 ? i : j;
        const to = d > 0 ? j : i;
        const step = Math.abs(d);
        const over = step - dx * REPOSE - HOLD;
        let go = over > 0 ? Math.min(amt[from], over * 0.35) : 0;
        // it creeps into a hollow, never on to a spot that is full
        if (up[i] > 0.4 && up[j] > 0.4) go += clamp(step * creep * 0.5, 0, Math.min(amt[from] - go, Math.max(0, most[to] - amt[to])));
        if (go <= 0) continue;
        if (go > 0.002) moved = true;
        amt[from] -= go;
        const stays = up[to] > 0.3 ? Math.min(go, Math.max(0, most[to] * 1.15 + 0.5 - amt[to])) : 0;
        amt[to] += stays;
        go -= stays;
        // no room to lie: it runs off
        if (go > 0) this.release(c, off, X[to], Y[to], go * STEP * c.k * 0.6, vx, vy, X[to] > 0 ? 1 : -1, up[to], 0);
      }
    return moved;
  }

  /** How far the outline reaches in a direction, in the sticker's own px. */
  private reach(c: Cap, px: number, py: number) {
    let far = -Infinity;
    for (const l of c.loops) for (let i = 0; i < l.o.n; i++) far = Math.max(far, l.o.x[i] * px + l.o.y[i] * py);
    return far;
  }

  /** The sticker's middle in window px. A held sticker is nearer, so it sits further from the centre. */
  private origin(c: Cap, f: TableFrame) {
    const near = f.eye / (f.eye - c.s.state.lift * LIFT);
    return { x: f.left + f.W / 2 + (c.s.state.x - f.W / 2) * near, y: f.top + f.H / 2 + (c.s.state.y - f.H / 2) * near };
  }

  /** Snow lets go here: turn it into specks that keep the speed they had. */
  private release(c: Cap, off: { x: number; y: number }, X: number, Y: number, mass: number, vx: number, vy: number, side: number, up: number, force: number) {
    c.owed += mass;
    while (c.owed > GRAIN) {
      // a hard knock breaks off lumps, a slide sheds dust
      const size = force > 0.05 && Math.random() < 0.34 ? 3.4 + Math.random() * Math.random() * 5.5 : 1.4 + Math.random() * 1.9;
      c.owed -= GRAIN * (size > 3 ? 2.2 : 1);
      if (this.budget <= 0) continue;
      this.budget--;
      const steep = 1 - clamp(up, 0, 1);
      this.powder.puff(
        off.x + X + (Math.random() - 0.5) * 7,
        off.y - Y + (Math.random() - 0.5) * 5,
        vx * (0.35 + Math.random() * 0.4) + side * steep * 30 + (Math.random() - 0.5) * (30 + force * 320),
        vy * (0.35 + Math.random() * 0.4) - force * Math.random() * 170 + steep * 25,
        size,
      );
    }
  }

  /* ------------------------------------------------------------ what lands on it */

  /**
   * Something falls from `y0` to `y1` at `x` (window px). If a sticker's upper edge is in the way it
   * stays there, adding `depth` px of snow where there is room for it, and this returns true.
   */
  land(x: number, y0: number, y1: number, depth: number) {
    const f = this.frame;
    if (!f || this.leaving) return false;
    for (let q = f.stickers.length - 1; q >= 0; q--) {
      const c = this.caps.get(f.stickers[q]);
      if (!c || !c.s.active) continue;
      const o = this.origin(c, f);
      const dx = x - o.x;
      const reach = Math.max(c.s.art.width, c.s.art.height) * c.k * 0.75;
      if (Math.abs(dx) > reach || o.y - y1 > reach || y0 - o.y > reach) continue;
      for (const l of c.loops) {
        for (let i = 0; i < l.o.n; i++) {
          if (l.up[i] < 0.4 || Math.abs(l.X[i] - dx) > STEP) continue;
          const top = o.y - l.Y[i] - l.amt[i];
          if (top < y0 - 1 || top > y1 + 1) continue;
          for (let d = -3; d <= 3; d++) {
            const j = (i + d + l.o.n) % l.o.n;
            if (l.amt[j] < l.most[j]) l.amt[j] = Math.min(l.most[j], l.amt[j] + depth * Math.exp(-(d * d) / 3.5));
          }
          return true;
        }
      }
    }
    return false;
  }

  /* ------------------------------------------------------------ drawing */

  /** Called with every render, once the stickers are in place. */
  place() {
    this.since = 0;
    for (const c of this.caps.values()) {
      const { s, group } = c;
      group.visible = s.active && s.state.opacity > 0.6;
      if (!group.visible) continue;
      group.position.copy(s.mesh.position);
      group.position.z += 0.4;
      group.rotation.copy(s.mesh.rotation);
      group.scale.copy(s.mesh.scale);
      c.mat.uniforms.uOpacity.value = this.opacity * s.state.opacity;
      for (const l of c.loops) {
        l.mesh.renderOrder = s.mesh.renderOrder + 0.5;
        this.shape(c, l);
      }
    }
  }

  private shape(c: Cap, l: Loop) {
    const { amt, drawn, o } = l;
    const n = o.n;
    // up on the screen, in the sticker's own frame
    const ux = -Math.sin(c.rot);
    const uy = Math.cos(c.rot);
    const pos = l.geo.attributes.position as BufferAttribute;
    const snow = l.geo.attributes.aSnow as BufferAttribute;
    const P = pos.array as Float32Array;
    const S = snow.array as Float32Array;
    let any = false;
    for (let q = 0; q <= n; q++) {
      const i = q % n;
      const a = amt[i];
      drawn[i] = a;
      if (a > 0.3) any = true;
      // it hangs over the front of the edge a little, more where it is deep
      const hang = Math.min(a, 1) * 1.3 + Math.min(a, 14) * 0.27 * l.lump[i];
      const shade = hang + Math.min(a, 1) * 1.5 + a * 0.3;
      const rows = [-shade, -hang, a];
      const T = a > 0 ? a + hang : 0;
      for (let r = 0; r < 3; r++) {
        const at = (q * 3 + r) * 3;
        P[at] = o.x[i] + (ux * rows[r]) / c.k;
        P[at + 1] = o.y[i] + (uy * rows[r]) / c.k;
        P[at + 2] = r === 0 ? 0 : 0.1;
        S[at] = (q === n ? n * STEP : o.arc[i]) * c.k;
        S[at + 1] = r - 1;
        S[at + 2] = T;
      }
    }
    l.mesh.visible = any;
    pos.needsUpdate = snow.needsUpdate = true;
  }

  dispose() {
    for (const c of this.caps.values()) {
      for (const l of c.loops) l.geo.dispose();
      c.mat.dispose();
    }
    this.first.geometry.dispose();
    this.first.material.dispose();
    this.caps.clear();
    this.group.clear();
  }
}
