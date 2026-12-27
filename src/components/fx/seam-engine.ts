"use client";

import { calm } from "@/lib/pace";
import { smallImage } from "@/lib/small-image";
import { ROLL_FRAG, ROLL_VERT } from "./seam-shaders";

/*
 * Draws the label roll (seam-shaders.ts). It draws off screen and copies the result onto the seam's
 * own plain canvas, so the WebGL context can be given back when the page is left and made again if
 * the visitor returns. Nothing runs on its own: a frame is drawn when the scroll moves the seam
 * (render(p)).
 */

type Tex = { tex: WebGLTexture; w: number; h: number };
type Kit = { prog: WebGLProgram; loc: Map<string, WebGLUniformLocation | null>; back: Tex; web: Tex };

// labels off the shop's own shelves, as they'd come on a sampler roll
const WEB = ["jam", "kombucha", "seal", "olive-oil", "candle", "sticker", "face-oil", "coffee"];
const WEB_H = 288; // the web texture's height; labels fill most of it
const WEB_LABEL = 0.74;
const WEB_GAP = 0.15;

function compile(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, ROLL_VERT],
    [gl.FRAGMENT_SHADER, ROLL_FRAG],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
    gl.deleteShader(s);
    if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error("seam roll:", gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog);
  return prog;
}

/** Waits until the graphics chip has the program ready: using it sooner would stop the page until it is. */
async function linked(gl: WebGL2RenderingContext, prog: WebGLProgram) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  if (!ext) return;
  for (let i = 0; i < 200 && !gl.isContextLost() && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 16));
}

function upload(gl: WebGL2RenderingContext, src: HTMLCanvasElement): Tex {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return { tex, w: src.width, h: src.height };
}

/** The liner's back print: the maker's name, small and on the slant, as in the material lab. */
function backPrint() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const sans = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "Arial";
  g.font = `900 30px ${sans}, Arial, sans-serif`;
  if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "4px";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // drawn at each wrap of the tile, so the pattern has no seam
  for (const [x, y] of [[128, 64], [384, 192]])
    for (const dx of [-512, 0, 512])
      for (const dy of [-256, 0, 256]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.rotate(-0.36);
        g.fillText("LABEL BROS", 0, 0);
        g.restore();
      }
  return c;
}

async function webArt() {
  const h = WEB_H * WEB_LABEL;
  const gap = WEB_H * WEB_GAP;
  const ok = (await Promise.all(WEB.map((n) => smallImage(`/products/labels/${n}.webp`, { height: h })))).filter((i) => i !== null);
  const widths = ok.map((i) => (i.width / i.height) * h);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(widths.reduce((a, w) => a + w + gap, 0)));
  c.height = WEB_H;
  const g = c.getContext("2d")!;
  g.shadowColor = "rgba(8,16,60,0.34)";
  g.shadowBlur = 5;
  g.shadowOffsetY = 2;
  let x = gap / 2;
  ok.forEach((i, k) => {
    g.drawImage(i, x, (WEB_H - h) / 2, widths[k], h);
    x += widths[k] + gap;
    i.close();
  });
  return c;
}

export class RollSeam {
  private kit: Kit | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private p = -1;
  private gone = false;

  private constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private sheet: HTMLCanvasElement,
    private gl: WebGL2RenderingContext,
  ) {
    sheet.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.kit = null;
    });
    sheet.addEventListener("webglcontextrestored", () => void this.load().then(() => this.redraw()));
  }

  /** null without WebGL2: the seam stays empty. */
  static async create(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    const sheet = document.createElement("canvas");
    const gl = sheet.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!ctx || !gl) return null;
    const seam = new RollSeam(canvas, ctx, sheet, gl);
    await seam.load();
    return seam;
  }

  private async load() {
    const { gl } = this;
    const prog = compile(gl);
    const [web] = await Promise.all([webArt(), document.fonts?.ready, linked(gl, prog)]);
    await calm(600);
    if (this.gone || gl.isContextLost()) return;
    const back = upload(gl, backPrint());
    await calm(200);
    if (this.gone || gl.isContextLost()) return;
    this.kit = { prog, loc: new Map(), back, web: upload(gl, web) };
  }

  /** Measure again (first, and whenever the page's width changes). */
  size() {
    const r = this.canvas.getBoundingClientRect();
    this.w = Math.round(r.width);
    this.h = Math.round(r.height);
    // fine detail stops showing past 2 (1.75 on wide screens), and the cost goes with the square
    this.dpr = Math.min(window.devicePixelRatio || 1, this.w > 900 ? 1.75 : 2);
    this.canvas.width = this.sheet.width = Math.round(this.w * this.dpr);
    this.canvas.height = this.sheet.height = Math.round(this.h * this.dpr);
    this.redraw();
  }

  private redraw() {
    const p = this.p;
    this.p = -1;
    if (p >= 0) this.render(p);
  }

  render(p: number) {
    const { kit, gl, w, h, dpr } = this;
    if (this.gone || !w || !h || Math.abs(p - this.p) < 0.0004) return;
    if (!kit || gl.isContextLost()) return;
    this.p = p;
    const { width: pw, height: ph } = this.canvas;
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(kit.prog);
    const u = (n: string) => {
      if (!kit.loc.has(n)) kit.loc.set(n, gl.getUniformLocation(kit.prog, n));
      return kit.loc.get(n)!;
    };
    const bind = (unit: number, name: string, t: Tex, tw: number, th: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.uniform1i(u(name), unit);
      gl.uniform2f(u(`${name}Size`), tw, th);
    };
    gl.uniform2f(u("uRes"), w, h);
    gl.uniform1f(u("uDpr"), dpr);
    gl.uniform1f(u("uP"), p);
    const web = h * 0.44;
    const back = w < 700 ? 190 : 250;
    gl.uniform1f(u("uH"), web);
    bind(0, "uTex", kit.web, (kit.web.w / kit.web.h) * web, web);
    bind(1, "uBack", kit.back, back, back / 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.ctx.clearRect(0, 0, pw, ph);
    this.ctx.drawImage(this.sheet, 0, 0);
  }

  destroy() {
    this.gone = true;
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
