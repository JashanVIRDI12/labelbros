import assert from "node:assert/strict";
import test from "node:test";
import { priceIn, priceUsd } from "../src/lib/pricing.ts";
import { CAD_PER_USD } from "../src/lib/facts.ts";

const sticker = (qty, material = "vinyl", w = 3) => priceUsd({ range: "stickers", shape: "die-cut", w, h: w, material, qty });

test("the formula meets Sticker Bros' reference: 50 × 3 in = $60.75 USD", () => {
  assert.equal(sticker(50), 60.75);
});

test("twice the quantity costs about 26% less each", () => {
  const each = (q) => sticker(q) / q;
  const drop = 1 - each(100) / each(50);
  assert.ok(drop > 0.24 && drop < 0.28, `drop was ${drop}`);
});

test("foil materials cost 12.8% more than vinyl", () => {
  assert.ok(Math.abs(sticker(100, "holographic") / sticker(100) - 1.128) < 0.01);
});

test("Canadian prices are the USD price at CAD_PER_USD, in whole dollars", () => {
  const usd = sticker(50);
  assert.equal(priceIn(usd, "usd"), Math.round(usd));
  assert.equal(priceIn(usd, "cad"), Math.round(usd * CAD_PER_USD));
});

test("every price is at least $1 and grows with size and quantity", () => {
  const label = (w, qty) => priceUsd({ range: "labels", shape: "rectangle", w, h: w, material: "white-bopp", qty });
  assert.ok(priceIn(label(0.5, 500), "cad") >= 1);
  assert.ok(label(4, 500) > label(2, 500));
  assert.ok(label(2, 5000) > label(2, 500));
});
