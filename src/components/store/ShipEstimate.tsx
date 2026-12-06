"use client";

import { useEffect, useId, useState } from "react";
import { useCart } from "@/lib/cart";
import { FREE_SHIPPING, SHIPS_LONG, money, type Currency } from "@/lib/facts";
import { productBySlug } from "@/lib/products";
import { shipWindow } from "@/lib/ship-dates";
import { setShipPlace, useShipPlace } from "@/lib/ship-place";
import { ZONES, cleanPostal, parcelKg, shippingPrice, zoneOfPostal, type WeighLine } from "@/lib/shipping";
import { linePrice } from "./CartDrawer";

/*
 * Under the product page's total: what shipping costs and when the order leaves, so the price
 * shown is close to the price paid. Canada: free once the cart, with this order, reaches
 * FREE_SHIPPING; otherwise the price for the postal code typed here (the checkout reuses it), or
 * the nearest zone's price as a "from" until one is typed. Elsewhere: the price to the US and to
 * other countries. Weights and prices are the checkout's own (lib/shipping.ts).
 *
 * The "ships" dates are worked out in the visitor's browser, after load: the page is built ahead
 * of time, so until then it shows the plain promise, on the same line.
 */
export function ShipEstimate({ cur, total, line, proof }: { cur: Currency; total: number; line: WeighLine; proof: boolean }) {
  const id = useId();
  const cart = useCart();
  const place = useShipPlace();
  const [left, setLeft] = useState(false);
  const [when, setWhen] = useState<ReturnType<typeof shipWindow> | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- dates depend on today, known only in the browser
  useEffect(() => setWhen(shipWindow()), []);

  const lines: WeighLine[] = [
    ...cart.map((l) => {
      const p = productBySlug(l.slug);
      return { w: l.w, h: l.h, qty: l.qty, packs: l.packs, material: l.material, deal: p?.kind === "deal", noShip: p?.group === "test" };
    }),
    line,
  ];
  const kg = parcelKg(lines);
  const subtotal = cart.reduce((n, l) => n + linePrice(l, cur), 0) + total;

  let cost: string;
  let ask = false;
  if (cur === "usd") {
    cost = `${money(shippingPrice("us", kg), "usd")} to the US · ${money(shippingPrice("world", kg), "usd")} elsewhere`;
  } else if (subtotal >= FREE_SHIPPING) {
    cost = "Free in Canada";
  } else {
    ask = true;
    const zone = zoneOfPostal(place.postal);
    const typed = place.postal.trim();
    cost = zone
      ? `${money(shippingPrice(zone, kg), "cad")} to ${ZONES[zone].label}`
      : left && typed && !cleanPostal(typed)
        ? "Check the postal code"
        : `From ${money(shippingPrice("near", kg), "cad")}, free over ${money(FREE_SHIPPING, "cad")}`;
  }

  return (
    <div className="ship-est">
      <p className="ship-est-row">
        <b>Shipping</b>
        <span aria-live="polite">{cost}</span>
      </p>
      {ask && (
        <p className="ship-est-field">
          <label htmlFor={`${id}-postal`}>Postal code for the exact price</label>
          <span className="cfg-dim-box">
            <input
              id={`${id}-postal`}
              autoComplete="shipping postal-code"
              maxLength={7}
              placeholder="A1A 1A1"
              value={place.postal}
              onChange={(e) => {
                setLeft(false);
                setShipPlace({ postal: e.target.value.toUpperCase() });
              }}
              onBlur={() => setLeft(true)}
              aria-invalid={(left && place.postal.trim() !== "" && !cleanPostal(place.postal)) || undefined}
            />
          </span>
        </p>
      )}
      {proof && <p className="ship-est-when">{when ? `Approve your proof by ${when.approve} and it ships ${when.ships}.` : `${SHIPS_LONG}.`}</p>}
    </div>
  );
}
