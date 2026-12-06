"use client";

import { useSyncExternalStore } from "react";

/*
 * Where the order ships, as typed on this visit: a Canadian postal code, or a country outside
 * Canada. The product page's shipping line and the cart's checkout share it, so it's typed once.
 * Kept in memory only (nothing stored in the browser), so it lasts until the page is reloaded.
 */

export type ShipPlace = { postal: string; country: string };

const EVENT = "lb-ship-place";
const START: ShipPlace = { postal: "", country: "US" };
let place = START;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function useShipPlace(): ShipPlace {
  return useSyncExternalStore(subscribe, () => place, () => START);
}

export function setShipPlace(next: Partial<ShipPlace>) {
  place = { ...place, ...next };
  window.dispatchEvent(new Event(EVENT));
}
