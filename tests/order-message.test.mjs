import assert from "node:assert/strict";
import test from "node:test";
import { orderMessage } from "../src/lib/order-message.ts";
import { PRODUCTS, productBySlug } from "../src/lib/products.ts";

const custom = PRODUCTS.find((p) => p.kind === "custom" && !p.noArtwork);
const line = (p, change = {}) => ({ id: "a1", slug: p.slug, ...p.defaults, packs: 1, artwork: "upload", fileName: "logo.pdf", ...change });
const who = { name: "Sam Lee", email: "sam@example.com", phone: "416 555 0100", company: "Sam's Jams", needed: "2026-12-10" };

test("the WhatsApp message carries the order number, each item, the total and who it's for", () => {
  const text = orderMessage({
    ref: "LB-ABC123",
    items: [{ line: line(custom, { notes: "Gold on black, please" }), price: 120 }],
    total: 120,
    cur: "cad",
    who,
    invoice: false,
    filesSent: true,
  });
  assert.match(text, /LB-ABC123/);
  assert.match(text, new RegExp(custom.name));
  assert.match(text, /\$120 CAD/);
  assert.match(text, /attached to the order \(logo\.pdf\)/);
  assert.match(text, /Notes: Gold on black, please/);
  for (const v of Object.values(who)) assert.ok(text.includes(v), `missing ${v}`);
  assert.doesNotMatch(text, /Payment: by invoice/);
});

test("without an order number it asks to place the order, and asks for files that didn't travel", () => {
  const text = orderMessage({ ref: null, items: [{ line: line(custom), price: 80 }], total: 80, cur: "usd", who, invoice: true, filesSent: false });
  assert.match(text, /^Hi Label Bros! I'd like to place this order/);
  assert.match(text, /I'll send the file here/);
  assert.match(text, /\$80 USD/);
  assert.match(text, /Payment: by invoice/);
});

test("long notes are shortened so the WhatsApp link stays usable", () => {
  const text = orderMessage({ ref: "LB-ABC123", items: [{ line: line(custom, { notes: "x".repeat(2000) }), price: 80 }], total: 80, cur: "cad", who, invoice: false, filesSent: true });
  assert.ok(text.length < 900, `message is ${text.length} characters`);
  assert.ok(productBySlug(custom.slug));
});
