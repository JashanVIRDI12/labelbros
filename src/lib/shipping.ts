import { FREE_SHIPPING } from "./facts";
import type { MaterialId } from "./options";

/*
 * Shipping, by distance and weight (2026-11-25). Parcels leave Caledon, Ontario. The cart asks for
 * the postal code (Canada) or the country (everywhere else) before payment; the price follows the
 * zone and the parcel's weight, worked out from each line's size, quantity and material. The server
 * works it out again and Stripe charges exactly that. Canadian orders of FREE_SHIPPING CAD or more
 * still ship free.
 *
 * The prices are starting estimates from Canada Post's Solutions for Small Business price guide
 * (Expedited Parcel, Canada and USA; Tracked Packet International; updated September 7, 2026),
 * with about 10–15% added for the fuel surcharge and packing. Change them here when the shop
 * knows its own rates (its Canada Post account's rate calculator, or a cheaper courier).
 */

/** A price ladder: up to each weight, then so much for every kg (or part) beyond the last step. */
type Ladder = { upTo: [kg: number, price: number][]; perKgAfter: number };

export type ZoneId = "near" | "central" | "far" | "north" | "us" | "world";
type Zone = { id: ZoneId; label: string; currency: "cad" | "usd"; ladder: Ladder };

export const ZONES: Record<ZoneId, Zone> = {
  // Canadian postal codes by first letter, nearest first (prices in CAD)
  near: { id: "near", label: "Southern Ontario", currency: "cad", ladder: { upTo: [[1, 14], [3, 16], [5, 18]], perKgAfter: 1 } },
  central: { id: "central", label: "Ontario and Quebec", currency: "cad", ladder: { upTo: [[1, 17], [3, 20], [5, 23]], perKgAfter: 1.5 } },
  far: { id: "far", label: "Atlantic and Western Canada", currency: "cad", ladder: { upTo: [[1, 21], [3, 25], [5, 29]], perKgAfter: 2 } },
  north: { id: "north", label: "Yukon, Northwest Territories and Nunavut", currency: "cad", ladder: { upTo: [[1, 27], [3, 33], [5, 39]], perKgAfter: 3 } },
  // outside Canada (prices in USD)
  us: { id: "us", label: "United States", currency: "usd", ladder: { upTo: [[1, 18], [3, 25], [5, 32], [10, 53], [20, 89], [30, 127]], perKgAfter: 4 } },
  world: { id: "world", label: "Outside Canada and the US", currency: "usd", ladder: { upTo: [[0.5, 30], [1, 50], [2, 72]], perKgAfter: 18 } },
};

/** First letter of a Canadian postal code → zone: L, M, N (Toronto, GTA, Southern Ontario) are nearest. */
const LETTER: Record<string, ZoneId> = {
  L: "near", M: "near", N: "near",
  K: "central", P: "central", G: "central", H: "central", J: "central",
  A: "far", B: "far", C: "far", E: "far", R: "far", S: "far", T: "far", V: "far",
  X: "north", Y: "north",
};

/** A Canadian postal code (or just its first three characters), tidied to "A1A 1A1" / "A1A"; null if it isn't one. */
export function cleanPostal(input: string) {
  const s = input.toUpperCase().replace(/[\s-]/g, "");
  if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z](\d[ABCEGHJ-NPRSTV-Z]\d)?$/.test(s)) return null;
  return s.length === 6 ? `${s.slice(0, 3)} ${s.slice(3)}` : s;
}

export const zoneOfPostal = (postal: string): ZoneId | null => {
  const p = cleanPostal(postal);
  return p ? (LETTER[p[0]] ?? null) : null;
};
export const zoneOfCountry = (country: string): ZoneId | null => (country === "US" ? "us" : /^[A-Z]{2}$/.test(country) && country !== "CA" ? "world" : null);

/*
 * Weight: label stock (face, adhesive and liner) in g/m², times the label's area plus about 30%
 * for the liner round and between labels (or the sheet's margins), plus 150 g of packing.
 */
const GSM: Record<MaterialId, number> = {
  "white-bopp": 140, "clear-bopp": 140, paper: 160, kraft: 160, silver: 150, gold: 150,
  vinyl: 260, "clear-vinyl": 260, holographic: 260, glitter: 280,
};
const IN2_PER_M2 = 1550;
const PACKING_KG = 0.15;

export type WeighLine = { w: number; h: number; qty: number; packs: number; material: MaterialId; deal?: boolean; noShip?: boolean };

/** Every line is something that isn't posted (the hidden test product): no shipping to charge. */
const nothingToPost = (lines?: WeighLine[]) => !!lines?.length && lines.every((l) => l.noShip);

/** The parcel's estimated weight in kg. */
export function parcelKg(lines: WeighLine[]) {
  const g = lines.reduce((sum, l) => {
    const pieces = l.qty * (l.deal ? Math.max(1, l.packs) : 1);
    return sum + pieces * l.w * l.h * 1.3 * ((GSM[l.material] ?? 200) / IN2_PER_M2);
  }, 0);
  return Math.round((g / 1000 + PACKING_KG) * 100) / 100;
}

function priceOf(ladder: Ladder, kg: number) {
  for (const [upTo, price] of ladder.upTo) if (kg <= upTo) return price;
  const [lastKg, lastPrice] = ladder.upTo[ladder.upTo.length - 1];
  return lastPrice + Math.ceil(kg - lastKg) * ladder.perKgAfter;
}

/** The price for a zone and weight (in the zone's currency). */
export const shippingPrice = (zone: ZoneId, kg: number) => priceOf(ZONES[zone].ladder, kg);

export type ShipQuote = { zone: ZoneId; label: string; currency: "cad" | "usd"; price: number; kg: number; free: boolean };

/**
 * The shipping price for an order: Canada (CAD) needs the postal code unless the order ships free,
 * everywhere else (USD) the country. Null when the place to ship isn't known yet (or isn't valid
 * for the order's currency). `subtotal` is in the order's currency.
 */
export function quoteShipping(o: { currency: "cad" | "usd"; subtotal: number; lines: WeighLine[]; postal?: string; country?: string }): ShipQuote | null {
  const kg = parcelKg(o.lines);
  if (nothingToPost(o.lines)) {
    const zone = o.currency === "cad" ? ((o.postal ? zoneOfPostal(o.postal) : null) ?? "near") : o.country ? zoneOfCountry(o.country) : null;
    return zone ? { zone, label: "No shipping (test order)", currency: o.currency, price: 0, kg, free: true } : null;
  }
  if (o.currency === "cad") {
    if (o.subtotal >= FREE_SHIPPING) {
      const zone = o.postal ? zoneOfPostal(o.postal) : null;
      return { zone: zone ?? "near", label: "Free shipping in Canada", currency: "cad", price: 0, kg, free: true };
    }
    const zone = o.postal ? zoneOfPostal(o.postal) : null;
    if (!zone) return null;
    const z = ZONES[zone];
    return { zone, label: `Shipping to ${z.label}`, currency: "cad", price: priceOf(z.ladder, kg), kg, free: false };
  }
  const zone = o.country ? zoneOfCountry(o.country) : null;
  if (!zone) return null;
  const z = ZONES[zone];
  return { zone, label: zone === "us" ? "Shipping to the United States" : "International shipping", currency: "usd", price: priceOf(z.ladder, kg), kg, free: false };
}

/**
 * A Canadian order's shipping was charged for the zone of the postal code typed in the cart; the
 * address typed at Stripe can be elsewhere. Then a note for the order's history: both zones and
 * what each costs. Null when they match, or the order shipped free or outside Canada.
 */
export function shippingDiffers(shipTo: unknown, postal: string | null) {
  const t = (shipTo ?? {}) as { zone?: string; kg?: number; free?: boolean };
  if (!postal || t.free || !t.zone || !(t.zone in ZONES)) return null;
  const was = t.zone as ZoneId;
  if (ZONES[was].currency !== "cad") return null;
  const actual = zoneOfPostal(postal);
  if (!actual || actual === was) return null;
  const kg = typeof t.kg === "number" ? t.kg : 1;
  const charged = shippingPrice(was, kg);
  const owed = shippingPrice(actual, kg);
  const diff = owed - charged;
  return `Charged for ${ZONES[was].label} ($${charged} CAD); the address (${postal}) is in ${ZONES[actual].label} ($${owed} CAD). ${diff > 0 ? `$${diff} CAD short.` : diff < 0 ? `$${-diff} CAD over.` : "Same price."}`;
}

/** Whether a Canadian order pays for shipping (and so needs the postal code before checkout). */
export const shipsFree = (currency: "cad" | "usd", subtotal: number, lines?: WeighLine[]) =>
  (currency === "cad" && subtotal >= FREE_SHIPPING) || nothingToPost(lines);
