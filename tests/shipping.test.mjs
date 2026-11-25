import assert from "node:assert/strict";
import test from "node:test";
import { cleanPostal, parcelKg, quoteShipping, shippingDiffers, shippingPrice, shipsFree, zoneOfCountry, zoneOfPostal } from "../src/lib/shipping.ts";

const roll = (qty, w = 3, h = 2, material = "white-bopp") => ({ w, h, qty, packs: 1, material });

test("postal codes are tidied and checked", () => {
  assert.equal(cleanPostal("l7e3b5"), "L7E 3B5");
  assert.equal(cleanPostal("M5V 2T6"), "M5V 2T6");
  assert.equal(cleanPostal("v6b"), "V6B");
  assert.equal(cleanPostal("D1A 1A1"), null); // D isn't used
  assert.equal(cleanPostal("12345"), null);
  assert.equal(cleanPostal(""), null);
});

test("zones follow the distance from Caledon, Ontario", () => {
  assert.equal(zoneOfPostal("M5V 2T6"), "near"); // Toronto
  assert.equal(zoneOfPostal("L7E 3B5"), "near"); // Caledon
  assert.equal(zoneOfPostal("N6A 1A1"), "near"); // London ON
  assert.equal(zoneOfPostal("K1A 0B1"), "central"); // Ottawa
  assert.equal(zoneOfPostal("H2X 1Y4"), "central"); // Montreal
  assert.equal(zoneOfPostal("B3H 1A1"), "far"); // Halifax
  assert.equal(zoneOfPostal("V6B 1A1"), "far"); // Vancouver
  assert.equal(zoneOfPostal("Y1A 1A1"), "north"); // Whitehorse
  assert.equal(zoneOfCountry("US"), "us");
  assert.equal(zoneOfCountry("GB"), "world");
  assert.equal(zoneOfCountry("CA"), null);
});

test("weight grows with size, quantity and material", () => {
  const small = parcelKg([roll(500)]);
  assert.ok(small > 0.3 && small < 0.8, `500 labels at 3×2 in: ${small} kg`);
  const big = parcelKg([roll(10_000)]);
  assert.ok(big > 6 && big < 9, `10,000 labels at 3×2 in: ${big} kg`);
  assert.ok(parcelKg([roll(500, 3, 2, "vinyl")]) > small, "vinyl weighs more than BOPP");
  assert.equal(parcelKg([{ w: 2, h: 2, qty: 25, packs: 4, material: "vinyl", deal: true }]), parcelKg([{ w: 2, h: 2, qty: 100, packs: 1, material: "vinyl" }]));
});

test("prices: farther and heavier cost more", () => {
  assert.equal(shippingPrice("near", 0.5), 14);
  assert.ok(shippingPrice("central", 0.5) > shippingPrice("near", 0.5));
  assert.ok(shippingPrice("far", 0.5) > shippingPrice("central", 0.5));
  assert.ok(shippingPrice("north", 0.5) > shippingPrice("far", 0.5));
  assert.equal(shippingPrice("near", 5), 18);
  assert.equal(shippingPrice("near", 6.2), 18 + 2); // two more kg (or part) at $1
  assert.ok(shippingPrice("us", 25) > shippingPrice("us", 5));
  assert.equal(shippingPrice("us", 32), 127 + 2 * 4);
});

test("quotes: free in Canada over $100, postal code needed under it, country for USD", () => {
  const lines = [roll(500)];
  assert.ok(shipsFree("cad", 100) && !shipsFree("cad", 99) && !shipsFree("usd", 5000));
  assert.deepEqual(quoteShipping({ currency: "cad", subtotal: 150, lines }).price, 0);
  assert.equal(quoteShipping({ currency: "cad", subtotal: 80, lines }), null);
  const q = quoteShipping({ currency: "cad", subtotal: 80, lines, postal: "V6B 1A1" });
  assert.equal(q.zone, "far");
  assert.equal(q.price, 21);
  assert.equal(q.currency, "cad");
  const us = quoteShipping({ currency: "usd", subtotal: 3000, lines: [roll(20_000)], country: "US" });
  assert.equal(us.zone, "us");
  assert.ok(us.price > 53, `20,000 labels to the US: $${us.price}`);
  assert.equal(quoteShipping({ currency: "usd", subtotal: 50, lines }), null);
});

test("an address in another zone than the one charged is noted for the shop", () => {
  const shipTo = { zone: "near", kg: 0.6, free: false };
  assert.equal(shippingDiffers(shipTo, "M5V 2T6"), null);
  assert.match(shippingDiffers(shipTo, "V6B 1A1"), /Atlantic and Western Canada \(\$21 CAD\)\. \$7 CAD short\./);
  assert.match(shippingDiffers({ zone: "far", kg: 0.6 }, "M5V 2T6"), /\$7 CAD over/);
  assert.equal(shippingDiffers({ zone: "near", kg: 0.6, free: true }, "V6B 1A1"), null);
  assert.equal(shippingDiffers({ zone: "us", kg: 1 }, "V6B 1A1"), null);
  assert.equal(shippingDiffers(undefined, "V6B 1A1"), null);
});
