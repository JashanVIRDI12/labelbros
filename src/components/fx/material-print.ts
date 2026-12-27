/*
 * The material lab's sizes, and what is printed on its sticker and backing paper. The text needs the
 * page's fonts, so these sheets are drawn on the page and handed to the 3D (material-stage.ts), which
 * runs in a worker.
 */

export const W = 3.4; // the sticker, in inches
export const H = 2.1;
export const PAD = 0.42; // the backing paper round it
export const IW = 1536; // the print's resolution
export const IH = Math.round((IW * H) / W);

/** A drawn sheet, ready to hand over. */
export type InkSheet = ImageBitmap | HTMLCanvasElement;

/** A canvas to draw on, in the page or in a worker. */
export function cnv(w: number, h: number) {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
export function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

const archivo = () => getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "Arial";

/** The artwork: YOUR BRAND, a yellow rule and the material's name, in ink. */
export function inkSheet(line: string) {
  const c = cnv(IW, IH);
  const g = c.getContext("2d")!;
  const ink = "#121110";
  const sans = archivo();
  g.strokeStyle = ink;
  g.lineWidth = 9;
  rr(g, 70, 70, IW - 140, IH - 140, 92);
  g.stroke();
  g.lineWidth = 3.5;
  rr(g, 98, 98, IW - 196, IH - 196, 70);
  g.stroke();
  g.fillStyle = ink;
  g.textAlign = "center";
  g.font = `900 ${Math.round(IH * 0.25)}px ${sans}, Arial, sans-serif`;
  if ("fontStretch" in g) (g as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "expanded";
  g.fillText("YOUR BRAND", IW / 2, IH * 0.55, IW * 0.78);
  g.fillStyle = "#ffd21f";
  g.fillRect(IW / 2 - 110, IH * 0.62, 220, 16);
  g.fillStyle = ink;
  g.font = `700 ${Math.round(IH * 0.058)}px ${sans}, Arial, sans-serif`;
  if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "10px";
  g.fillText(line.toUpperCase(), IW / 2, IH * 0.77);
  return c;
}

/** The backing paper: glossy release liner with its maker's name printed faintly across it. */
export function linerSheet() {
  const w = 1600;
  const h = Math.round((w * (H + PAD * 2)) / (W + PAD * 2));
  const c = cnv(w, h);
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3f0e9";
  rr(g, 0, 0, w, h, 34);
  g.fill();
  const sans = archivo();
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(-0.42);
  g.fillStyle = "rgba(30,63,216,0.13)";
  g.font = `900 34px ${sans}, Arial, sans-serif`;
  if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "6px";
  for (let y = -h * 1.4; y < h * 1.4; y += 74) for (let x = -w * 1.4 + ((y / 74) % 2) * 160; x < w * 1.4; x += 330) g.fillText("LABEL BROS", x, y);
  g.restore();
  return c;
}
