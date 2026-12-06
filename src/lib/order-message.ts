import { useSyncExternalStore } from "react";
import type { CartLine } from "./cart";
import { money, type Currency } from "./facts";
import { lineSummary, productBySlug } from "./products";
import { whatsappLink } from "./site";

/*
 * While online payment is off (PAY_ONLINE in lib/site.ts), an order goes on to WhatsApp after
 * checkout: this writes the message the customer sends, with everything the shop needs to confirm
 * it (the order number, each item, the total, who it's for). The last order placed is kept for the
 * browser tab, so a reload still shows where to go next.
 */

export type Placed = {
  /** the order number, when the shop's server saved it */
  ref: string | null;
  /** the shop has it (saved or emailed); if not, the WhatsApp message is the order */
  received: boolean;
  invoice: boolean;
  /** artwork chosen in the cart that couldn't go with the order: send it in the chat */
  filesToSend: boolean;
  total: number;
  cur: Currency;
  text: string;
};

export type Customer = { name: string; email: string; phone: string; company?: string; needed?: string; po?: string };

const NOTE_MAX = 280;
const clip = (s: string) => (s.length > NOTE_MAX ? `${s.slice(0, NOTE_MAX - 1).trimEnd()}…` : s);

function artworkWords(l: CartLine, filesSent: boolean) {
  if (l.artwork === "upload") return l.fileName && filesSent ? `attached to the order (${l.fileName})` : "I'll send the file here";
  if (l.artwork === "design") return "please design it for me";
  if (l.artwork === "later") return "I'll send it here";
  if (l.artwork === "reuse") return l.from ? `the same as order ${l.from}` : "the same as my last order";
  return "";
}

export function orderMessage(o: {
  ref: string | null;
  items: { line: CartLine; price: number }[];
  total: number;
  cur: Currency;
  who: Customer;
  invoice: boolean;
  filesSent: boolean;
}) {
  const C = o.cur.toUpperCase();
  const out: string[] = [
    o.ref ? `Hi Label Bros! I just placed order ${o.ref} on your website and I'd like to confirm it.` : "Hi Label Bros! I'd like to place this order from your website.",
    "",
  ];
  for (const { line: l, price } of o.items) {
    const p = productBySlug(l.slug);
    if (!p) continue;
    out.push(`• ${p.name}: ${lineSummary(p, l)}, ${money(price, o.cur)} ${C}`);
    const art = p.noArtwork ? "" : artworkWords(l, o.filesSent);
    if (art) out.push(`  Artwork: ${art}`);
    if (l.notes) out.push(`  Notes: ${clip(l.notes.replace(/\s+/g, " "))}`);
  }
  out.push("", `Items total: ${money(o.total, o.cur)} ${C} (shipping and any tax to confirm)`);
  if (o.invoice) out.push(`Payment: by invoice${o.who.po ? `, PO ${o.who.po}` : ""}`);
  out.push("", `Name: ${o.who.name}`, `Email: ${o.who.email}`, `Phone: ${o.who.phone}`);
  if (o.who.company) out.push(`Business: ${o.who.company}`);
  if (o.who.needed) out.push(`Need them by: ${o.who.needed}`);
  return out.join("\n");
}

/** The chat with the shop, this order typed in; null until the WhatsApp number is set. */
export const orderChat = (p: Placed) => whatsappLink(p.text);

const KEY = "lb-placed";
const EVENT = "lb-placed";
let cache: { raw: string | null; placed: Placed | null } = { raw: null, placed: null };
let memory: Placed | null = null; // when the browser keeps no storage

function read(): Placed | null {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(KEY);
  } catch {
    return memory;
  }
  if (raw !== cache.raw) {
    let placed: Placed | null = null;
    try {
      const p = JSON.parse(raw ?? "null") as Placed | null;
      placed = p && typeof p.text === "string" ? p : null;
    } catch {}
    cache = { raw, placed };
  }
  return cache.placed;
}

function write(p: Placed | null) {
  memory = p;
  try {
    if (p) sessionStorage.setItem(KEY, JSON.stringify(p));
    else sessionStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export const rememberPlaced = (p: Placed) => write(p);
export const forgetPlaced = () => write(null);

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

/** The order this tab last placed (null on the server and until one is). */
export const usePlaced = () => useSyncExternalStore(subscribe, read, () => null);
