import type { NextConfig } from "next";
import { BASE_URL, GTM_ID } from "./src/lib/site";

// Sent with every page: no framing by other sites, no type sniffing, HTTPS only, and the
// browser features the site never uses switched off.
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/*
 * Content-Security-Policy: what the pages may load. Everything comes from the site itself; the
 * one outside service the browser calls is EmailJS (the forms' email until SMTP is set up). Stripe
 * is a redirect to its own page, so it needs nothing here. Inline scripts and styles stay allowed
 * (Next.js writes its page data inline; a nonce would make every page dynamic). Production only:
 * the dev server's live reload needs eval.
 * With Google Tag Manager on (GTM_ID in lib/site.ts), Google's own list for GTM, its preview
 * mode and Google Analytics 4 is added; a tag for another service (ads, pixels) needs its own.
 */
const GOOGLE = GTM_ID
  ? {
      script: " https://*.googletagmanager.com https://tagmanager.google.com",
      style: " https://*.googletagmanager.com https://tagmanager.google.com https://fonts.googleapis.com",
      img: " https://*.googletagmanager.com https://*.google-analytics.com https://ssl.gstatic.com https://www.gstatic.com",
      font: " https://fonts.gstatic.com",
      connect: " https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
    }
  : { script: "", style: "", img: "", font: "", connect: "" };
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${GOOGLE.script}`,
  `style-src 'self' 'unsafe-inline'${GOOGLE.style}`,
  `img-src 'self' data: blob:${GOOGLE.img}`,
  `font-src 'self' data:${GOOGLE.font}`,
  `connect-src 'self' https://api.emailjs.com${GOOGLE.connect}`,
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");
if (process.env.NODE_ENV === "production") SECURITY_HEADERS.push({ key: "Content-Security-Policy", value: CSP });

const nextConfig: NextConfig = {
  cacheComponents: true,
  devIndicators: false,
  partialPrefetching: true,
  poweredByHeader: false,
  // one self-contained server folder (.next/standalone) for cPanel's Node.js app; Vercel ignores it
  output: "standalone",
  // proofs are uploaded through an admin server action (up to MAX_UPLOAD_MB, 4 MB by default)
  // (inlineCss was measured on 2026-11-24: it made the HTML heavier and phones slower, so it stays off)
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    // 75 is the default; 62 is for hero images that are the largest paint on phones
    qualities: [62, 75],
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // private links (a customer's proof, an order page): never indexed, even when shared
      { source: "/proof/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/order/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  // the names people guess for the policy pages, and the pages the shop replaced (2026-11-11)
  async redirects() {
    const moved: [string, string][] = [
      ["/quote", "/labels"],
      ["/shop/build", "/shop/custom-labels"],
      ["/services", "/labels"],
      ["/services/roll-labels", "/shop/roll-labels"],
      ["/services/packaging-seals", "/shop/circle-labels"],
      ["/services/die-cut-stickers", "/shop/vinyl-stickers"],
      ["/shop/die-cut-stickers", "/shop/vinyl-stickers"],
      ["/shop/circle-stickers", "/shop/vinyl-stickers?shape=circle"],
      ["/shop/rectangle-stickers", "/shop/vinyl-stickers?shape=rounded"],
      ["/services/holographic-glitter", "/shop/holographic-stickers"],
      ["/services/kiss-cut-sheets", "/stickers"],
      ["/services/custom-design", "/how-it-works"],
      ["/shop/product-labels", "/shop/custom-labels"],
      ["/shop/embossed-labels", "/shop/custom-labels"],
      ["/shop/square-stickers", "/shop/vinyl-stickers?shape=square"],
      ["/shop/bumper-stickers", "/shop/vinyl-stickers?shape=rounded"],
      ["/shop/kiss-cut-stickers", "/stickers"],
      ["/shop/embossed-stickers", "/stickers"],
      ["/shop/chrome-stickers", "/stickers"],
      ["/shop/reflective-stickers", "/stickers"],
      ["/shop/qr-code-stickers", "/stickers"],
      ["/shop/100-4in-die-cut-stickers", "/stickers"],
      ["/shop/200-4in-custom-stickers", "/stickers"],
      ["/shop/50-2-5in-holographic-stickers", "/shop/holographic-stickers"],
    ];
    // one address for the whole site (SEO plan, 2026-12-03): www.labelbros.ca answers with a 301 to
    // the same page on labelbros.ca, query included. HTTP to HTTPS is Vercel's own (a 308).
    const { host, origin } = new URL(BASE_URL);
    const www = host.startsWith("www.")
      ? []
      : [{ source: "/:path*", has: [{ type: "host" as const, value: `www.${host}` }], destination: `${origin}/:path*`, statusCode: 301 as const }];
    return [
      ...www,
      ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
      { source: "/refunds", destination: "/reprints", permanent: true },
      { source: "/returns", destination: "/reprints", permanent: true },
      { source: "/refund-policy", destination: "/reprints", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
