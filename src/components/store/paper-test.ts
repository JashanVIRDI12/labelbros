import { cutlinePath, fitCutline, prepareArtwork } from "@/lib/artwork-outline";
import { inch, type ShapeId } from "@/lib/options";
import { radii, roundRect } from "./LabelPreview";

/*
 * "Print a paper test": the FAQ's own advice ("cut a piece of paper to the size you're
 * considering and tape it onto your container") in one click. A page with the label's cut line at
 * actual size (in inches), the customer's artwork inside it when they've uploaded an image, and a
 * one-inch bar to check the printer didn't scale it. Opened in a new tab, which prints itself.
 * It draws only the size and shape chosen: no bleed or safe margins, which the proof confirms.
 */

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function printPaperTest(o: { shape: ShapeId; w: number; h: number; sizeWords: string; art: string | null; brand: string }) {
  // open the tab now, inside the click, so the browser doesn't block it; fill it once it's drawn
  const tab = window.open("", "_blank");
  if (!tab) return false;

  const { shape, w, h } = o;
  let d = roundRect(0, 0, w, h, radii(shape, w, h).rx, radii(shape, w, h).ry);
  let image = "";
  if (o.art) {
    const pad = Math.min(w, h) * 0.08;
    image = `<image href="${esc(o.art)}" x="${pad}" y="${pad}" width="${Math.max(0.1, w - pad * 2)}" height="${Math.max(0.1, h - pad * 2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cut)"/>`;
    if (shape === "die-cut") {
      try {
        const prepared = await prepareArtwork(o.art);
        if (prepared.cutline) {
          const c = fitCutline(prepared.cutline, w, h);
          d = cutlinePath(c, 0, 0, w, h);
          const iw = (c.inset.w * w) / c.crop.w;
          const ih = (c.inset.h * h) / c.crop.h;
          image = `<image href="${prepared.print.toDataURL("image/png")}" x="${c.inset.x * w - c.crop.x * iw}" y="${c.inset.y * h - c.crop.y * ih}" width="${iw}" height="${ih}" preserveAspectRatio="none" clip-path="url(#cut)"/>`;
        }
      } catch {
        // keep the rounded box and the plain image
      }
    }
  }
  const dieCutNote = shape === "die-cut" && !image.includes("data:") ? "<p>Die-cut labels follow your artwork's outline. This shows the box it fits in.</p>" : "";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Paper test: ${esc(o.sizeWords)} label · ${esc(o.brand)}</title>
<style>
  @page { margin: 0.5in; }
  body { margin: 0.5in; font: 14px/1.45 Archivo, Helvetica, Arial, sans-serif; color: #0d0d0c; }
  h1 { margin: 0 0 6px; font-size: 18px; }
  p { margin: 0 0 6px; max-width: 6.5in; }
  .label { display: block; margin: 0.35in 0 0.25in; overflow: visible; }
  .bar { display: flex; align-items: center; gap: 10px; font-size: 12px; }
  @media print { body { margin: 0; } }
</style></head>
<body>
<h1>Paper test: ${esc(o.sizeWords)} label</h1>
<p>Print at 100% or "Actual size", not "Fit to page". Check that the bar below measures 1 inch.</p>
<p>Cut along the line and tape the paper onto your container. Check it sits flat and leaves room around curves, seams and lids.</p>
${dieCutNote}
<svg class="label" width="${w}in" height="${h}in" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${inch(w)} by ${inch(h)} inch label outline`)}">
  <defs><clipPath id="cut"><path d="${d}"/></clipPath></defs>
  ${image}
  <path d="${d}" fill="none" stroke="#0d0d0c" stroke-width="0.012" stroke-dasharray="0.08 0.05"/>
</svg>
<div class="bar"><svg width="1in" height="0.25in" viewBox="0 0 1 0.25" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0.006 0.03V0.22M0.994 0.03V0.22M0.006 0.125H0.994" fill="none" stroke="#0d0d0c" stroke-width="0.012"/></svg><span>1 inch</span></div>
</body></html>`;

  // the new tab is still the blank page from this site, so it can be written straight in
  tab.document.open();
  tab.document.write(html);
  tab.document.close();
  // give the artwork a moment to draw, then bring up the print dialog
  window.setTimeout(() => {
    tab.focus();
    tab.print();
  }, 450);
  return true;
}
