import assert from "node:assert/strict";
import { test } from "node:test";
import { currencyOf, nextCurrencyValue, pickedValue } from "../src/lib/currency-cookie.ts";

test("first visit: CAD in Canada, USD everywhere else", () => {
  assert.equal(nextCurrencyValue(undefined, "CA"), "cad");
  assert.equal(nextCurrencyValue(undefined, "ca"), "cad");
  for (const c of ["US", "IN", "GB", "AU"]) assert.equal(nextCurrencyValue(undefined, c), "usd");
});

test("no location: USD, or what the visitor already had", () => {
  for (const c of [undefined, null, "", "XX", "T1", "nonsense"]) {
    assert.equal(nextCurrencyValue(undefined, c), "usd");
    assert.equal(nextCurrencyValue("cad", c), null);
  }
});

test("a guess follows the visitor; a choice stays", () => {
  assert.equal(nextCurrencyValue("usd", "CA"), "cad");
  assert.equal(nextCurrencyValue("cad", "US"), "usd");
  assert.equal(nextCurrencyValue("cad", "CA"), null);
  assert.equal(nextCurrencyValue(pickedValue("usd"), "CA"), null);
  assert.equal(nextCurrencyValue(pickedValue("cad"), "US"), null);
});

test("cookie values: guessed, picked, broken", () => {
  assert.equal(currencyOf("cad"), "cad");
  assert.equal(currencyOf("usd-picked"), "usd");
  assert.equal(currencyOf("eur"), null);
  assert.equal(currencyOf(undefined), null);
  assert.equal(nextCurrencyValue("eur", "CA"), "cad");
});
