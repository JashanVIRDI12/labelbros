import assert from "node:assert/strict";
import test from "node:test";
import { MATERIALS, MAX_QTY, minQty } from "../src/lib/options.ts";
import { PRODUCTS, checkLine, materialsOf, productBySlug, unitPriceUsd } from "../src/lib/products.ts";

const line = (p, change = {}) => ({ ...p.defaults, packs: 1, ...change });

test("every product's starting choices pass the server's own check and have a price", () => {
  assert.ok(PRODUCTS.length >= 19);
  for (const p of PRODUCTS) {
    const c = checkLine(p, line(p));
    assert.ok(c, `${p.slug}: its defaults are refused at checkout`);
    assert.ok(unitPriceUsd(p, c) > 0, `${p.slug}: no price`);
  }
});

test("the cart check refuses what the shop can't print", () => {
  const p = productBySlug("custom-labels");
  assert.equal(checkLine(p, line(p, { qty: 0 })), null);
  assert.equal(checkLine(p, line(p, { qty: MAX_QTY + 1 })), null);
  assert.equal(checkLine(p, line(p, { qty: 500.5 })), null);
  assert.equal(checkLine(p, line(p, { w: 500 })), null);
  assert.equal(checkLine(p, line(p, { w: Number.NaN })), null);
  assert.equal(checkLine(p, line(p, { material: "gold-leaf" })), null);
  assert.equal(checkLine(p, line(p, { packs: 0 })), null);
});

test("a custom product is one order however many packs the browser claims", () => {
  const p = productBySlug("custom-labels");
  assert.equal(checkLine(p, line(p, { packs: 9 })).packs, 1);
});

test("every material a product offers can be ordered, with each of its finishes", () => {
  for (const p of PRODUCTS.filter((x) => x.kind === "custom"))
    for (const m of materialsOf(p))
      for (const finish of MATERIALS[m].finishes) {
        const qty = Math.max(p.defaults.qty, minQty(p.range, m));
        assert.ok(checkLine(p, line(p, { material: m, finish, qty })), `${p.slug}: ${m} ${finish} refused`);
      }
});

test("every sample artwork carries its measured cut-line proportion (scripts/measure-label-art.mjs)", () => {
  for (const p of PRODUCTS) {
    const a = p.image.label.aspect;
    assert.ok(Number.isFinite(a) && a > 0.2 && a < 5, `${p.slug}: no usable label aspect`);
  }
});
