import { BUSINESS_FAQ, HOME_FAQ, HOW_FAQ, LABELS_FAQ, STICKERS_FAQ } from "@/components/home/Faq";
import { DEALS, LABEL_PRODUCTS, SAMPLE_PACK, STICKER_PRODUCTS, type Product } from "@/lib/products";
import type { SearchEntry } from "@/lib/search";

/*
 * GET /search.json: what the header's search looks through, built once at build time from the
 * catalogue, the FAQ answers (the client's own words) and the help pages. Fetched the first time
 * someone opens search, so no page carries it.
 */

const product = (p: Product): SearchEntry => ({
  kind: "product",
  title: p.name,
  sub: p.tagline,
  href: `/shop/${p.slug}`,
  thumb: p.image.thumb,
  words: [p.plural, p.range, p.tagline, p.uses.join(" "), p.seo.description, p.aboutTitle, ...p.about].join(" "),
  range: p.range,
  slug: p.slug,
});

const PAGES: SearchEntry[] = [
  { kind: "page", title: "All labels", sub: "Product labels on rolls and sheets", href: "/labels", words: "labels product rolls sheets all" },
  { kind: "page", title: "All stickers", sub: "Custom stickers by material and use", href: "/stickers", words: "stickers all vinyl die-cut" },
  { kind: "page", title: "Bulk & business", sub: "500 to 100,000 labels, pay by invoice, quotes", href: "/business", words: "bulk business wholesale invoice quote volume large order" },
  { kind: "page", title: "How it works", sub: "From your file to your shelf", href: "/how-it-works", words: "how order process steps proof artwork file" },
  { kind: "page", title: "Track my order", sub: "Where your order is, and Order again", href: "/track", words: "track order status where reorder again repeat" },
  { kind: "page", title: "Shipping", sub: "Costs, times and duties", href: "/shipping", words: "shipping delivery cost time duties courier" },
  { kind: "page", title: "Reprints and refunds", sub: "Our reprint guarantee", href: "/reprints", words: "reprint refund guarantee wrong damaged misprint return" },
  { kind: "page", title: "Contact us", sub: "Ask about a file, a size or an order", href: "/contact", words: "contact phone email call help question" },
];

function answers(): SearchEntry[] {
  const sets: [typeof HOME_FAQ, string][] = [
    [HOME_FAQ, "/"],
    [LABELS_FAQ, "/labels"],
    [STICKERS_FAQ, "/stickers"],
    [BUSINESS_FAQ, "/business"],
    [HOW_FAQ, "/how-it-works"],
  ];
  const seen = new Set<string>();
  const out: SearchEntry[] = [];
  for (const [set, page] of sets)
    for (const f of set) {
      // answers still waiting on the client's details stay out
      if (seen.has(f.q) || f.a.includes("[[")) continue;
      seen.add(f.q);
      out.push({ kind: "answer", title: f.q, sub: f.a, href: f.href ?? page, words: f.a });
    }
  return out;
}

export function GET() {
  const products = [...LABEL_PRODUCTS, ...STICKER_PRODUCTS, ...DEALS, ...(SAMPLE_PACK ? [SAMPLE_PACK] : [])].filter((p) => p.group !== "test");
  return Response.json([...products.map(product), ...PAGES, ...answers()]);
}
