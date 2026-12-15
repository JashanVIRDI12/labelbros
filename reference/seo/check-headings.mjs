// Heading and meta check for every page in the sitemap (2026-12-08).
// Run against a running site:  node reference/seo/check-headings.mjs [base] [width]
//   base  defaults to http://localhost:3000 (pnpm dev), width to 1440; run again with 390 for phones.
// It fails a page when: it has no H1 or more than one; the first heading isn't the H1; a level is
// skipped; an H2 is as large as the H1 or an H3 as large as the smallest section H2; the title is
// outside 30 to 60 characters; the description is outside 120 to 160.
import { chromium } from "playwright";

const base = process.argv[2] || "http://localhost:3000";
const width = Number(process.argv[3] || 1440);

const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
let failed = 0;

for (const path of paths) {
  await page.goto(base + path, { waitUntil: "networkidle", timeout: 90_000 });
  const r = await page.evaluate(() => ({
    title: document.title,
    desc: document.querySelector('meta[name="description"]')?.content ?? "",
    hs: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({
      l: Number(h.tagName[1]),
      text: h.textContent.replace(/\s+/g, " ").trim(),
      px: parseFloat(getComputedStyle(h).fontSize),
    })),
  }));

  const issues = [];
  const h1 = r.hs.filter((h) => h.l === 1);
  if (h1.length !== 1) issues.push(`${h1.length} H1s`);
  if (r.hs[0]?.l !== 1) issues.push(`first heading is h${r.hs[0]?.l} "${r.hs[0]?.text}"`);
  let prev = 0;
  for (const h of r.hs) {
    if (h.l > prev + 1) issues.push(`h${prev} jumps to h${h.l} "${h.text.slice(0, 40)}"`);
    prev = h.l;
  }
  const h1px = Math.min(...h1.map((h) => h.px));
  for (const h of r.hs.filter((h) => h.l === 2 && h.px >= h1px)) issues.push(`h2 ${h.px}px is not smaller than the H1 (${h1px}px): "${h.text.slice(0, 40)}"`);
  const sectionH2 = Math.min(...r.hs.filter((h) => h.l === 2 && h.px > 30).map((h) => h.px));
  for (const h of r.hs.filter((h) => h.l === 3 && h.px >= sectionH2)) issues.push(`h3 ${h.px}px is not smaller than the H2s (${sectionH2}px): "${h.text.slice(0, 40)}"`);
  if (r.title.length < 30 || r.title.length > 60) issues.push(`title is ${r.title.length} characters`);
  if (r.desc.length < 120 || r.desc.length > 160) issues.push(`description is ${r.desc.length} characters`);

  if (issues.length) {
    failed++;
    console.log(`✗ ${path}\n   ${issues.join("\n   ")}`);
  }
}

await browser.close();
console.log(`${paths.length - failed} of ${paths.length} pages pass at ${width}px.`);
process.exit(failed ? 1 : 0);
