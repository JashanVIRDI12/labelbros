import type { Currency } from "./facts";

/*
 * The cookie that says which currency a visitor sees: CAD in Canada, USD everywhere else and
 * whenever we can't tell. "cad" or "usd" is our guess from where they are, checked again on every
 * page so it follows them; "cad-picked" or "usd-picked" is their own choice on the "Shipping to"
 * switch, which nothing overrides.
 */

export const CURRENCY_COOKIE = "lb_cur";
export const CURRENCY_COOKIE_AGE = 60 * 60 * 24 * 365;
/** What everyone outside Canada sees, and anyone whose location isn't known. */
export const DEFAULT_CURRENCY: Currency = "usd";

/** The currency in a cookie's value, guessed or picked; null when there isn't one. */
export const currencyOf = (value: string | undefined): Currency | null =>
  (value?.match(/^(cad|usd)(?:-picked)?$/)?.[1] as Currency | undefined) ?? null;

export const pickedValue = (cur: Currency) => `${cur}-picked`;

/**
 * The value the cookie should change to on this visit, or null to leave it alone. `country` is the
 * two-letter code the host sends (Cloudflare's XX is unknown, T1 is Tor).
 */
export function nextCurrencyValue(saved: string | undefined, country: string | null | undefined): Currency | null {
  const had = currencyOf(saved);
  if (had && saved === pickedValue(had)) return null;
  const c = (country ?? "").toUpperCase();
  const known = /^[A-Z]{2}$/.test(c) && c !== "XX" && c !== "T1";
  const guess: Currency = known ? (c === "CA" ? "cad" : "usd") : (had ?? DEFAULT_CURRENCY);
  return guess === saved ? null : guess;
}
