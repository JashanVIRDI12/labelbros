#!/usr/bin/env node
/*
 * `pnpm build:public-html`: the site as plain files for a host that serves only a public_html
 * folder (cPanel without a Node.js app), zipped as public_html.zip.
 *
 * What it leaves out, because plain files can't run a server: the back office (/admin), the API
 * (/api), proofs (/proof), the Stripe return pages (/order) and the proxy. What still works: every
 * shop page, the price calculator, the cart, and checkout with PAY_ONLINE switched off whatever
 * lib/site.ts says (each order is emailed to the shop through EmailJS and goes on to WhatsApp), the quote and contact forms
 * (EmailJS), the email sign-up (EmailJS). Order tracking points people to WhatsApp.
 *
 * How: the project is copied to .static-build/ without the server parts, built there with
 * `output: "export"`, given an .htaccess (HTTPS, security headers, the old addresses' redirects,
 * the 404 page), and written to public_html/ and public_html.zip. Only NEXT_PUBLIC_ settings reach
 * the build; no secret is copied. Set SITE_URL=https://your-domain for canonical links and the
 * sitemap (otherwise NEXT_PUBLIC_SITE_URL, else the built-in fallback).
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = path.join(root, ".static-build");
const outDir = path.join(root, "public_html");
const zip = path.join(root, "public_html.zip");
const log = (s) => console.log(`[public_html] ${s}`);

// 1. a clean copy, without what needs a server
rmSync(work, { recursive: true, force: true });
mkdirSync(work);
for (const f of ["src", "public", "package.json", "tsconfig.json", "postcss.config.mjs", "next-env.d.ts"]) {
  cpSync(path.join(root, f), path.join(work, f), { recursive: true });
}
for (const f of ["src/app/api", "src/app/admin", "src/app/proof", "src/app/order", "src/server", "src/proxy.ts"]) {
  rmSync(path.join(work, f), { recursive: true, force: true });
}
symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"), "dir");
// the metadata routes say outright that they are files written once, and the Cache Components
// setting a product page carries goes (every page here is written once anyway)
const patch = (f, change) => {
  const file = path.join(work, f);
  if (existsSync(file)) writeFileSync(file, change(readFileSync(file, "utf8")));
};
for (const f of ["src/app/robots.ts", "src/app/sitemap.ts", "src/app/search.json/route.ts"]) patch(f, (s) => `${s}\nexport const dynamic = "force-static";\n`);
patch("src/app/shop/[slug]/page.tsx", (s) => s.replace(/^export const instant = false;$/m, ""));
// card payments need the server (Stripe Checkout and its webhook): plain files always order on WhatsApp
patch("src/lib/site.ts", (s) => s.replace(/^export const PAY_ONLINE: boolean = true;$/m, "export const PAY_ONLINE: boolean = false;"));

writeFileSync(
  path.join(work, "next.config.ts"),
  `import type { NextConfig } from "next";
// written by scripts/build-public-html.mjs: plain files, no server
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // every page here is written once at build time (Cache Components is for a live server)
  devIndicators: false,
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default nextConfig;
`,
);

// 2. the public settings only (Next reads .env files itself; here only NEXT_PUBLIC_ values pass)
// @next/env comes with Next itself, so it is loaded from there
const fromNext = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
const { loadEnvConfig } = fromNext("@next/env");
const { combinedEnv } = loadEnvConfig(root, false, { info: () => {}, error: console.error });
const env = { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" };
for (const [k, v] of Object.entries(combinedEnv)) if (k.startsWith("NEXT_PUBLIC_") && v) env[k] = v;
if (process.env.SITE_URL) env.NEXT_PUBLIC_SITE_URL = process.env.SITE_URL;
log(`building for ${env.NEXT_PUBLIC_SITE_URL || "(no NEXT_PUBLIC_SITE_URL: canonical links use the built-in fallback)"}`);

// webpack: the copy borrows the project's node_modules through a link, which Turbopack won't follow
execFileSync(path.join(root, "node_modules/.bin/next"), ["build", "--webpack"], { cwd: work, env, stdio: "inherit" });
const exported = path.join(work, "out");
if (!existsSync(path.join(exported, "index.html"))) throw new Error("the export made no index.html");

// 3. Apache: HTTPS, the headers next.config.ts sends on the Node host, old addresses, 404 page
const config = readFileSync(path.join(root, "next.config.ts"), "utf8");
const moved = [...config.matchAll(/\["(\/[^"]+)", "(\/[^"]+)"\]/g)].map((m) => [m[1], m[2]]);
for (const [from, to] of [
  ["/refunds", "/reprints"],
  ["/returns", "/reprints"],
  ["/refund-policy", "/reprints"],
  ["/privacy-policy", "/privacy"],
  ["/about-us", "/about"],
]) moved.push([from, to]);
const slash = (to) => {
  const [p, q] = to.split("?");
  return `${p.endsWith("/") ? p : `${p}/`}${q ? `?${q}` : ""}`;
};
const csp = (config.match(/const CSP = \[([\s\S]*?)\]\.join/)?.[1] ?? "")
  .split("\n")
  .map((l) => l.trim().replace(/^"|",?$/g, ""))
  .filter(Boolean)
  .join("; ");
const htaccess = `# Written by scripts/build-public-html.mjs
Options -Indexes
DirectorySlash On
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On
# HTTPS only
RewriteCond %{HTTPS} off
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# addresses the shop replaced
${moved.map(([from, to]) => `RewriteRule ^${from.slice(1).replace(/[.]/g, "\\.")}/?$ ${slash(to)} [R=301,L]`).join("\n")}
</IfModule>

<IfModule mod_headers.c>
Header always set X-Frame-Options "DENY"
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
Header always set Cross-Origin-Opener-Policy "same-origin"
${csp ? `Header always set Content-Security-Policy "${csp}"` : ""}
<FilesMatch "\\.(html)$">
Header set Cache-Control "public, max-age=0, must-revalidate"
</FilesMatch>
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType text/css "access plus 1 year"
ExpiresByType application/javascript "access plus 1 year"
ExpiresByType image/webp "access plus 1 month"
ExpiresByType image/avif "access plus 1 month"
ExpiresByType image/png "access plus 1 month"
ExpiresByType image/jpeg "access plus 1 month"
ExpiresByType image/svg+xml "access plus 1 month"
ExpiresByType font/woff2 "access plus 1 year"
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain text/xml application/xml
</IfModule>

AddType font/woff2 .woff2
AddType image/avif .avif
AddType image/webp .webp
`;
writeFileSync(path.join(exported, ".htaccess"), htaccess);
// pages live at /page/ here: the sitemap names them that way, so search engines skip a redirect
const sitemap = path.join(exported, "sitemap.xml");
if (existsSync(sitemap))
  writeFileSync(sitemap, readFileSync(sitemap, "utf8").replace(/<loc>([^<]*?)<\/loc>/g, (m, u) => (/\/$|\.[a-z0-9]+$/i.test(u) ? m : `<loc>${u}/</loc>`)));

// 4. public_html/ and public_html.zip (the folder inside, ready for the host's file manager)
rmSync(outDir, { recursive: true, force: true });
cpSync(exported, outDir, { recursive: true });
rmSync(zip, { force: true });
execFileSync("zip", ["-qr", "-X", zip, "public_html"], { cwd: root, stdio: "inherit" });
rmSync(work, { recursive: true, force: true });
log(`done: ${path.relative(root, outDir)}/ and ${path.relative(root, zip)}`);
