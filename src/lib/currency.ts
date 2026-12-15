"use client";

import { useSyncExternalStore } from "react";
import { CURRENCY_COOKIE, CURRENCY_COOKIE_AGE, DEFAULT_CURRENCY, currencyOf, pickedValue } from "./currency-cookie";
import type { Currency } from "./facts";

/*
 * Which currency this visitor sees: CAD when shipping to Canada, USD everywhere else. The proxy
 * sets it from their location in a cookie (currency-cookie.ts); the "Shipping to" switch changes
 * it for good. Pages are built ahead of time in CAD and switch on arrival.
 */

const EVENT = "lb-currency";

function read(): Currency {
  const saved = document.cookie.split("; ").find((c) => c.startsWith(`${CURRENCY_COOKIE}=`));
  return currencyOf(saved?.slice(CURRENCY_COOKIE.length + 1)) ?? DEFAULT_CURRENCY;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, read, () => "cad");
}

export function setCurrency(cur: Currency) {
  document.cookie = `${CURRENCY_COOKIE}=${pickedValue(cur)}; path=/; max-age=${CURRENCY_COOKIE_AGE}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  window.dispatchEvent(new Event(EVENT));
}
