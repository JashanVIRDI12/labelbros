import type { MetadataRoute } from "next";
import { DEALS, LABEL_PRODUCTS, PRODUCTS, STICKER_MATERIALS, STICKER_PRODUCTS, type Product } from "@/lib/products";
import { BASE_URL } from "@/lib/site";

/*
 * Every public page, with the day its content last changed (lastmod). Products come from the
 * catalogue: one added, removed or hidden joins or leaves the sitemap by itself, dated by its
 * `updated`. The other pages are listed here; when one changes in substance (its copy, its
 * sections, its prices), set its date to the day the change goes live. A page that lists products
 * is never older than the newest of them. Pages kept out of search (cart, orders, proofs,
 * unsubscribe, admin) are never listed.
 */

type Page = { path: string; priority: number; updated: string; lists?: Product[] };

const PAGES: Page[] = [
  { path: "/", priority: 1, updated: "2026-12-02", lists: [...LABEL_PRODUCTS, ...STICKER_MATERIALS] },
  { path: "/labels", priority: 0.9, updated: "2026-11-25", lists: LABEL_PRODUCTS },
  { path: "/business", priority: 0.9, updated: "2026-11-25", lists: LABEL_PRODUCTS },
  { path: "/stickers", priority: 0.7, updated: "2026-12-02", lists: [...STICKER_PRODUCTS, ...DEALS] },
  { path: "/shop", priority: 0.7, updated: "2026-11-12", lists: PRODUCTS },
];
const HELP: Page[] = [
  { path: "/how-it-works", priority: 0.6, updated: "2026-11-25" },
  { path: "/contact", priority: 0.5, updated: "2026-11-25" },
  { path: "/about", priority: 0.4, updated: "2026-11-25" },
  { path: "/track", priority: 0.3, updated: "2026-11-12" },
  { path: "/shipping", priority: 0.2, updated: "2026-11-25" },
  { path: "/reprints", priority: 0.2, updated: "2026-11-25" },
  { path: "/privacy", priority: 0.2, updated: "2026-11-25" },
  { path: "/terms", priority: 0.2, updated: "2026-11-25" },
];

const newest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a));

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = ({ path, priority, updated, lists = [] }: Page) => ({
    url: `${BASE_URL}${path}`,
    lastModified: newest([updated, ...lists.map((p) => p.updated)]),
    priority,
  });
  const products = PRODUCTS.filter((p) => p.group !== "test").map((p) =>
    entry({ path: `/shop/${p.slug}`, priority: p.range === "labels" ? 0.8 : 0.6, updated: p.updated }),
  );
  return [...PAGES.map(entry), ...products, ...HELP.map(entry)];
}
