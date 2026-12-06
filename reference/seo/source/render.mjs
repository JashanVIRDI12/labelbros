import { chromium } from "/Users/jashan/Documents/GitHub/labelbros/node_modules/playwright/index.mjs";
const dir = "/private/tmp/claude-501/s/082041561687/scratchpad/seo";
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(`file://${dir}/${process.argv[3] ?? "report.html"}`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
console.log("font loaded:", await p.evaluate(() => document.fonts.check("12px Archivo")));
await p.pdf({ path: process.argv[2], format: "A4", printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="font:7pt Helvetica,Arial;color:#777;width:100%;padding:0 15mm;display:flex;justify-content:space-between"><span>Label Bros · SEO report, Canada and United States · 4 Dec 2026</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' });
await b.close();
