// Measures each sample artwork's cut line (`traceArtwork`, in Chromium, as the product page does)
// and checks it against the `aspect` stored in src/lib/products.ts. The server prices die-cut
// labels with that number, so a stale one makes the page's price differ from its Product schema.
//   node --experimental-strip-types scripts/measure-label-art.mjs
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright";
import { traceArtwork } from "../src/lib/artwork-outline.ts";

const dir = new URL("../public/products/labels/", import.meta.url);
const catalogue = readFileSync(new URL("../src/lib/products.ts", import.meta.url), "utf8");
const stored = new Map(
  [...catalogue.matchAll(/src: "\/products\/labels\/([\w-]+\.webp)", w: \d+, h: \d+, aspect: ([\d.]+)/g)].map((m) => [m[1], Number(m[2])]),
);

const browser = await chromium.launch();
const page = await browser.newPage();
let stale = 0;
for (const name of readdirSync(dir).filter((f) => stored.has(f))) {
  const url = `data:image/webp;base64,${readFileSync(new URL(name, dir)).toString("base64")}`;
  // the same downscale prepareArtwork() draws before tracing
  const px = await page.evaluate(async (src) => {
    const img = new Image();
    await new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; img.src = src; });
    const k = Math.min(1, 320 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height);
    return { width: d.width, height: d.height, data: Array.from(d.data) };
  }, url);
  const { cutline } = traceArtwork({ ...px, data: Uint8ClampedArray.from(px.data) });
  const aspect = cutline ? Number(cutline.aspect.toFixed(4)) : px.width / px.height;
  const ok = Math.abs(aspect - stored.get(name)) < 0.0005;
  if (!ok) stale++;
  console.log(`${ok ? "ok   " : "STALE"} ${name.padEnd(18)} measured ${aspect}  stored ${stored.get(name)}`);
}
await browser.close();
process.exitCode = stale ? 1 : 0;
