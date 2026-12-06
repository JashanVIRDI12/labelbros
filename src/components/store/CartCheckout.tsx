"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Field, FormAlert, Honeypot, describedBy, type Status } from "@/components/forms/Field";
import { Arrow } from "@/components/site/Arrow";
import { Ph } from "@/components/site/Ph";
import { WhatsAppIcon } from "@/components/site/QuickContact";
import { ShipTo } from "@/components/site/ShipTo";
import { PayMarks } from "@/components/site/Trust";
import { TRAP_FIELD, isStripeUrl, send } from "@/lib/api";
import { clearCart, getFile, useCart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { sendMail } from "@/lib/emailjs";
import { CALL, CHECK, INVOICE_DAYS, INVOICE_MIN, PROOF, REPLY_HOURS, SHIPS_LONG, money } from "@/lib/facts";
import { EMAIL } from "@/lib/forms";
import { USD_COUNTRIES } from "@/lib/countries";
import { forgetPlaced, orderChat, orderMessage, rememberPlaced, usePlaced, type Placed } from "@/lib/order-message";
import { productBySlug } from "@/lib/products";
import { setShipPlace, useShipPlace } from "@/lib/ship-place";
import { cleanPostal, quoteShipping, shipsFree } from "@/lib/shipping";
import { CHAT_ORDERS, INVOICE_ON, ORDERING, PAY_ONLINE, contactOr } from "@/lib/site";
import { useUrlFlag } from "@/lib/use-url-flag";
import { CartLines, FreeShip, linePrice, usable } from "./CartDrawer";

/*
 * The cart page: the lines on the left; on the right who it's for and how to pay.
 *   Card     name, email, phone, then Stripe's checkout (Stripe takes the address and the card).
 *            Only while PAY_ONLINE (lib/site.ts) is on; then the only way, unless ORDER_ON_WHATSAPP.
 *   WhatsApp the order is saved and nothing is charged, then the page shows what's next and a
 *            button that opens WhatsApp with the order typed out. The only way while PAY_ONLINE
 *            is off (then there is no choice to make); beside card only with ORDER_ON_WHATSAPP.
 *   Invoice  (INVOICE_ON) business orders of INVOICE_MIN or more: the business, billing address
 *            and PO number; nothing is charged now, and we email a proof and a Stripe invoice.
 * Each line's artwork goes with the order; the server prices everything again.
 */

const COUNTRIES = [
  { id: "CA", label: "Canada" },
  { id: "US", label: "United States" },
];

export function CartCheckout() {
  const router = useRouter();
  const lines = usable(useCart());
  const cur = useCurrency();
  const cancelled = useUrlFlag("checkout", "cancelled");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pay, setPay] = useState<"card" | "whatsapp" | "invoice">(PAY_ONLINE ? "card" : "whatsapp");
  // the order this tab just placed: what's next stays up (through a reload) until a new cart begins
  const stored = usePlaced();
  const placed = stored && (lines.length === 0 || !stored.received) ? stored : null;
  useEffect(() => {
    if (stored?.received && lines.length > 0) forgetPlaced();
  }, [stored, lines.length]);

  const subtotal = lines.reduce((n, l) => n + linePrice(l, cur), 0);
  const canInvoice = INVOICE_ON && subtotal >= INVOICE_MIN;
  const invoice = pay === "invoice" && canInvoice;
  // on to WhatsApp after placing: the WhatsApp choice (when offered), or every order while online payment is off
  const chat = !invoice && CHAT_ORDERS && (pay === "whatsapp" || !PAY_ONLINE);
  const choices = Number(PAY_ONLINE) + Number(CHAT_ORDERS) + Number(INVOICE_ON);

  // shipping by distance and weight (lib/shipping.ts): a postal code in Canada, a country elsewhere
  // shared with the product page's shipping line (lib/ship-place.ts), so a postal code typed there is here
  const { postal, country } = useShipPlace();
  const setPostal = (v: string) => setShipPlace({ postal: v });
  const setCountry = (v: string) => setShipPlace({ country: v });
  const card = !invoice && !chat;
  const weigh = lines.map((l) => {
    const p = productBySlug(l.slug);
    return { w: l.w, h: l.h, qty: l.qty, packs: l.packs, material: l.material, deal: p?.kind === "deal", noShip: p?.group === "test" };
  });
  const needsPostal = card && cur === "cad" && !shipsFree(cur, subtotal, weigh);
  const quote = card ? quoteShipping({ currency: cur, subtotal, lines: weigh, postal: cleanPostal(postal) ?? undefined, country }) : null;
  const shipCost = quote?.price ?? 0;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const v = (k: string) => String(data.get(k) ?? "").trim();
    const errs: Record<string, string> = {};
    if (!v("name")) errs.name = "Tell us your name.";
    if (!EMAIL.test(v("email"))) errs.email = "We need your email to send your proof.";
    if (!/\d(?:\D*\d){6}/.test(v("phone"))) errs.phone = "We need a phone number to call you about your design.";
    if (needsPostal && !cleanPostal(v("ship_postal"))) errs.ship_postal = "Add the postal code it ships to, for the shipping price.";
    if (card && cur === "usd" && !v("ship_country")) errs.ship_country = "Pick the country it ships to.";
    if (invoice) {
      if (!v("company")) errs.company = "Which business is it for?";
      if (!v("line1")) errs.line1 = "Add the street address.";
      if (!v("city")) errs.city = "Add the city.";
      if (!v("state")) errs.state = "Add the province or state.";
      if (!v("postal_code")) errs.postal_code = "Add the postal or ZIP code.";
    }
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus(invoice || chat ? "sending" : "paying");
    data.set("currency", cur);
    data.set("pay", invoice ? "invoice" : chat ? "whatsapp" : "card");
    data.set("lines", JSON.stringify(lines.map(({ id, slug, shape, w, h, material, finish, format, qty, packs, artwork, from, notes }) => ({ id, slug, shape, w, h, material, finish, format, qty, packs, artwork, from, notes }))));
    for (const l of lines) {
      if (l.artwork !== "upload" || !l.fileName) continue;
      const f = await getFile(l.id);
      if (f) data.set(`file_${l.id}`, f, f.name);
    }
    const res = await send("/api/checkout", data);
    if (res.ok && res.url && isStripeUrl(res.url)) {
      window.location.assign(res.url);
      return;
    }
    if (res.ok && res.url?.startsWith("/order/requested")) {
      router.push(res.url);
      return;
    }
    if ((chat || (invoice && !PAY_ONLINE)) && (res.ok || (!res.fields && res.reason !== "busy"))) {
      // saved on the server, or the server isn't there: either way the order goes on to WhatsApp
      await handOff(res.ok ? res.ref : null, res.ok, res.ok && !!res.emailed, v, invoice);
      return;
    }
    if (!res.ok && res.fields) setErrors(res.fields);
    setStatus(res.ok ? "error" : res.reason);
  }

  /** The order is placed (or only the message is left): write the WhatsApp message and show what's next. */
  async function handOff(ref: string | null, saved: boolean, emailed: boolean, v: (k: string) => string, invoice: boolean) {
    const who = { name: v("name"), email: v("email"), phone: v("phone"), company: v("company") || undefined, needed: v("needed") || undefined, po: v("po") || undefined };
    const items = lines.map((line) => ({ line, price: linePrice(line, cur) }));
    const text = orderMessage({ ref, items, total: subtotal, cur, who, invoice, filesSent: saved });
    let received = saved;
    if (!emailed) {
      // the shop's inbox gets it too (the server couldn't email it, or wasn't there)
      const billing = invoice ? [v("line1"), v("line2"), v("city"), v("state"), v("postal_code"), v("country")].filter(Boolean).join(", ") : "";
      const mail = await sendMail({
        form: invoice ? "Order: invoice requested" : "Order: confirm on WhatsApp",
        name: who.name,
        email: who.email,
        phone: who.phone,
        company: who.company,
        message: text,
        details: { Order: ref ?? "Not saved on the site: artwork files were not sent", Payment: invoice ? "By invoice" : "To confirm on WhatsApp", "Billing address": billing || undefined, "PO number": who.po },
        trap: { website: v(TRAP_FIELD), started: 0 },
      });
      received ||= mail.ok;
    }
    const p: Placed = {
      ref,
      received,
      invoice,
      filesToSend: !saved && lines.some((l) => l.artwork === "upload" && l.fileName),
      total: subtotal,
      cur,
      text,
    };
    if (received) clearCart();
    rememberPlaced(p);
    setStatus("sent");
    window.scrollTo({ top: 0 });
  }

  if (placed)
    return (
      <OrderPlaced
        placed={placed}
        onBack={() => {
          forgetPlaced();
          setStatus("idle");
        }}
      />
    );

  if (lines.length === 0)
    return (
      <>
        <CartTitle text="Your cart." />
        <div className="cart-empty">
          <p className="cart-empty-title">Your cart is empty.</p>
          <p>Pick a label, type your size in inches, and the price follows. Every order starts with a free proof.</p>
          <div className="cart-empty-btns">
            <Link href="/labels" className="btn btn-primary">
              Shop labels
              <Arrow />
            </Link>
            <Link href="/business" className="btn btn-ghost">
              Bulk pricing
            </Link>
          </div>
        </div>
      </>
    );

  const busy = status === "paying" || status === "sending";
  const shipping = invoice
    ? "Added to your invoice"
    : shipsFree(cur, subtotal, weigh)
      ? "Free"
      : chat
        ? "Confirmed on WhatsApp"
        : quote
          ? money(quote.price, cur)
          : cur === "cad"
            ? "Add your postal code"
            : "Pick your country";
  const total = subtotal + shipCost;

  return (
    <>
      <CartTitle text="Your cart." />
      <div className="cart-grid">
        <section className="cart-items" aria-labelledby="cart-items-title">
          <h2 id="cart-items-title" className="cart-h2">
            {lines.length} {lines.length === 1 ? "item" : "items"}
          </h2>
          {cancelled && status === "idle" && (
            <p className="form-tip" role="status">
              Your payment wasn&apos;t finished, so nothing was charged. Your cart is still here.
            </p>
          )}
          <FreeShip subtotal={subtotal} cur={cur} />
          <CartLines lines={lines} />
          <Link href="/labels" className="text-link cart-more">
            Keep shopping
            <Arrow />
          </Link>
        </section>

        <section className="cart-pay form-card" aria-labelledby="cart-pay-title">
          <h2 id="cart-pay-title" className="cart-h2">
            Checkout
          </h2>
          {!PAY_ONLINE && (
            <p className="form-tip cart-soon">
              <b>{ORDERING.only}</b> {ORDERING.soon} Place your order below and send it to us on WhatsApp: we confirm the details, the total with shipping, and how to pay. Nothing is charged now.
            </p>
          )}
          <form noValidate onSubmit={onSubmit}>
            {choices > 1 && (
              <fieldset className="pay-pick">
                <legend className="field-label">How would you like to order?</legend>
                {PAY_ONLINE && (
                  <label className="pay-opt" data-checked={(!invoice && !chat) || undefined}>
                    <input type="radio" name="pay-method" checked={!invoice && !chat} onChange={() => setPay("card")} />
                    <span>
                      <b>Pay now</b>
                      <small>Card, Apple Pay or Google Pay, through Stripe</small>
                    </span>
                  </label>
                )}
                {CHAT_ORDERS && (
                  <label className="pay-opt" data-checked={chat || undefined}>
                    <input type="radio" name="pay-method" checked={chat} onChange={() => setPay("whatsapp")} />
                    <span>
                      <b>Order on WhatsApp</b>
                      <small>Nothing charged now: we confirm your order and how to pay in a chat</small>
                    </span>
                  </label>
                )}
                {INVOICE_ON && (
                  <label className="pay-opt" data-checked={invoice || undefined} data-disabled={!canInvoice || undefined}>
                    <input type="radio" name="pay-method" checked={invoice} disabled={!canInvoice} onChange={() => setPay("invoice")} />
                    <span>
                      <b>Pay by invoice</b>
                      <small>{canInvoice ? `For businesses: nothing charged now, invoice due in ${INVOICE_DAYS} days` : `For business orders of ${money(INVOICE_MIN, cur)} or more`}</small>
                    </span>
                  </label>
                )}
              </fieldset>
            )}

            <div className="cart-fields">
              <Field id="co-name" label="Your name" error={errors.name}>
                <input id="co-name" name="name" autoComplete="name" required maxLength={120} aria-invalid={!!errors.name} aria-describedby={describedBy("co-name", errors.name)} />
              </Field>
              <Field id="co-email" label="Email" error={errors.email} hint="Your proof comes here.">
                <input id="co-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} aria-invalid={!!errors.email} aria-describedby={describedBy("co-email", errors.email, "Your proof comes here.")} />
              </Field>
              <Field id="co-phone" label="Phone" error={errors.phone} hint="We call if your design needs changes.">
                <input id="co-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={40} aria-invalid={!!errors.phone} aria-describedby={describedBy("co-phone", errors.phone, "We call if your design needs changes.")} />
              </Field>
              <Field id="co-company" label="Business" optional={!invoice} error={errors.company}>
                <input id="co-company" name="company" autoComplete="organization" maxLength={160} aria-invalid={!!errors.company} aria-describedby={describedBy("co-company", errors.company)} />
              </Field>
              {invoice && (
                <>
                  <Field id="co-line1" label="Billing street address" error={errors.line1}>
                    <input id="co-line1" name="line1" autoComplete="address-line1" maxLength={200} aria-invalid={!!errors.line1} aria-describedby={describedBy("co-line1", errors.line1)} />
                  </Field>
                  <Field id="co-line2" label="Suite or unit" optional>
                    <input id="co-line2" name="line2" autoComplete="address-line2" maxLength={200} />
                  </Field>
                  <div className="cart-two">
                    <Field id="co-city" label="City" error={errors.city}>
                      <input id="co-city" name="city" autoComplete="address-level2" maxLength={120} aria-invalid={!!errors.city} aria-describedby={describedBy("co-city", errors.city)} />
                    </Field>
                    <Field id="co-state" label="Province or state" error={errors.state}>
                      <input id="co-state" name="state" autoComplete="address-level1" maxLength={80} aria-invalid={!!errors.state} aria-describedby={describedBy("co-state", errors.state)} />
                    </Field>
                  </div>
                  <div className="cart-two">
                    <Field id="co-postal" label="Postal or ZIP code" error={errors.postal_code}>
                      <input id="co-postal" name="postal_code" autoComplete="postal-code" maxLength={20} aria-invalid={!!errors.postal_code} aria-describedby={describedBy("co-postal", errors.postal_code)} />
                    </Field>
                    <Field id="co-country" label="Country">
                      <select id="co-country" name="country" autoComplete="country" defaultValue={cur === "usd" ? "US" : "CA"}>
                        {COUNTRIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <Field id="co-po" label="PO number" optional>
                    <input id="co-po" name="po" maxLength={60} />
                  </Field>
                </>
              )}
              <Field id="co-needed" label="Need them by" optional error={errors.needed}>
                <input id="co-needed" name="needed" type="date" aria-invalid={!!errors.needed} aria-describedby={describedBy("co-needed", errors.needed)} />
              </Field>
            </div>
            <Honeypot />

            <ShipTo className="cart-ship" />
            {needsPostal && (
              <Field id="co-ship-postal" label="Postal code it ships to" error={errors.ship_postal} hint="Shipping is priced by distance from our shop in Caledon, Ontario.">
                <input
                  id="co-ship-postal"
                  name="ship_postal"
                  autoComplete="shipping postal-code"
                  maxLength={7}
                  value={postal}
                  onChange={(e) => setPostal(e.target.value.toUpperCase())}
                  aria-invalid={!!errors.ship_postal}
                  aria-describedby={describedBy("co-ship-postal", errors.ship_postal, "Shipping is priced by distance from our shop in Caledon, Ontario.")}
                />
              </Field>
            )}
            {card && cur === "usd" && (
              <Field id="co-ship-country" label="Country it ships to" error={errors.ship_country}>
                <select id="co-ship-country" name="ship_country" autoComplete="shipping country" value={country} onChange={(e) => setCountry(e.target.value)} aria-invalid={!!errors.ship_country} aria-describedby={describedBy("co-ship-country", errors.ship_country)}>
                  {countryOptions().map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}

            <dl className="cart-sum">
              <div>
                <dt>Subtotal</dt>
                <dd>{money(subtotal, cur)}</dd>
              </div>
              <div>
                <dt>{quote && !quote.free ? quote.label : "Shipping"}</dt>
                <dd>{shipping}</dd>
              </div>
              <div className="cart-sum-total">
                <dt>Total</dt>
                <dd>
                  {money(total, cur)} <small>{cur.toUpperCase()}</small>
                </dd>
              </div>
            </dl>

            <AfterOrder when={invoice ? "After you send your request" : chat ? "After you place your order" : "After you pay"} design={lines.some((l) => l.artwork === "design")} />

            {errors.form && <FormAlert>{errors.form}</FormAlert>}
            <FormAlert status={status} />

            <button type="submit" className="btn btn-primary cart-paybtn" disabled={busy}>
              {status === "paying"
                ? "Taking you to checkout…"
                : status === "sending"
                  ? "Placing your order…"
                  : invoice
                    ? "Request invoice"
                    : chat
                      ? "Place order"
                      : `Pay ${money(total, cur)} ${cur.toUpperCase()}`}
              <Arrow />
            </button>
            <ul className="buy-trust">
              {invoice ? (
                <li>We check your artwork, then email your proof and the invoice</li>
              ) : chat ? (
                <li>Nothing is charged now: you confirm your order on WhatsApp next</li>
              ) : (
                <li>Secure checkout by Stripe; any tax is shown there</li>
              )}
              <li>{PROOF}: nothing prints until you approve</li>
              <li>{CALL}</li>
            </ul>
            {!invoice && !chat && <PayMarks className="cart-marks" />}
          </form>
        </section>
      </div>
    </>
  );
}

/** The countries an order in USD can ship to, by name, the United States first. */
let countryList: { id: string; name: string }[] | null = null;
function countryOptions() {
  if (countryList) return countryList;
  const names = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
  const all = USD_COUNTRIES.map((id) => ({ id, name: names?.of(id) ?? id }));
  countryList = [all.find((c) => c.id === "US")!, ...all.filter((c) => c.id !== "US").sort((a, b) => a.name.localeCompare(b.name, "en"))];
  return countryList;
}

/** When we get in touch once the order is in (client, 2026-11-26), read before paying. */
function AfterOrder({ when, design }: { when: string; design: boolean }) {
  return (
    <div className="cart-next">
      <p className="cart-next-title">{when}</p>
      <p>
        Our team contacts you as soon as possible, on business days during business hours: <Ph text={contactOr("hours")} />.
      </p>
      <p>
        {design ? "You chose “Design it for me”, so we contact you" : "If we have any questions about your order or artwork, we contact you"} within {REPLY_HOURS} business hours.
      </p>
    </div>
  );
}

function CartTitle({ text }: { text: string }) {
  return (
    <h1 className="display cart-title">
      <span className="title-line">
        <span style={{ ["--i" as string]: 0 }}>{text}</span>
      </span>
    </h1>
  );
}

/*
 * After "Place order" while online payment is off: the order is in (or, if the shop's server and
 * email were both out of reach, only the message is), nothing was charged, and the next step is
 * WhatsApp. The message is shown as it will be sent, and can be copied for WhatsApp on another phone.
 */
function OrderPlaced({ placed, onBack }: { placed: Placed; onBack: () => void }) {
  const chat = orderChat(placed);
  const title = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);
  const { ref, received, invoice } = placed;

  useEffect(() => title.current?.focus(), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(placed.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <CartTitle text={received ? "Order placed." : "Almost there."} />
      <div className="placed">
        <section className="placed-main form-card" aria-labelledby="placed-title">
          {received && (
            <span className="sent-stamp" aria-hidden="true">
              Received
            </span>
          )}
          <h2 id="placed-title" ref={title} tabIndex={-1} className="sent-title placed-title">
            {received ? "Now confirm it on WhatsApp." : "Send your order on WhatsApp."}
          </h2>
          <p className="sent-body">
            {ref ? (
              <>
                Order <b>{ref}</b> is saved. Keep this number to track it.{" "}
              </>
            ) : received ? (
              "We have your order by email. "
            ) : (
              "We couldn't save your order on the site just now, so it isn't with us yet. "
            )}
            Nothing has been charged.
          </p>
          <p className="placed-soon">
            {!PAY_ONLINE && (
              <>
                <b>{ORDERING.only}</b> {ORDERING.soon}{" "}
              </>
            )}
            {invoice
              ? "Your proof and invoice come by email. Message us on WhatsApp to check anything first."
              : "Send us your order on WhatsApp and we reply to confirm it, with the total including shipping and how to pay."}
          </p>

          <div className="placed-btns">
            {chat ? (
              <a href={chat} className="btn btn-primary placed-wa" target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                Continue on WhatsApp
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
            ) : (
              <span className="btn btn-primary placed-wa qc-ph">
                <WhatsAppIcon />
                <Ph text="[[WHATSAPP NUMBER]]" />
              </span>
            )}
            <button type="button" className="btn btn-ghost" onClick={copy}>
              {copied ? "Copied" : "Copy the order"}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Order copied" : ""}
            </span>
          </div>
          {placed.filesToSend && <p className="placed-files">Attach your artwork files in the same chat.</p>}

          <h3 className="placed-h3">What happens next</h3>
          <ol className="ty-steps">
            {invoice ? (
              <li>We check your artwork by hand. {CALL}.</li>
            ) : (
              <>
                <li>Send the order on WhatsApp. We reply to confirm it, with the total and how to pay.</li>
                <li>
                  {CHECK}. {CALL}.
                </li>
              </>
            )}
            <li>
              {PROOF.replace("Free proof", "Your free proof comes by email")}
              {invoice ? `, with an invoice due in ${INVOICE_DAYS} days` : ""}. Nothing prints until you approve it.
            </li>
            <li>{SHIPS_LONG}.</li>
          </ol>

          <div className="placed-links">
            {ref && (
              <Link href="/track" className="text-link">
                Track your order
                <Arrow />
              </Link>
            )}
            {received ? (
              <Link href="/labels" className="text-link" onClick={forgetPlaced}>
                Keep shopping
              </Link>
            ) : (
              <button type="button" className="text-link" onClick={onBack}>
                Back to your cart
              </button>
            )}
          </div>
        </section>

        <aside className="placed-msg" aria-labelledby="placed-msg-title">
          <h2 id="placed-msg-title" className="cart-h2">
            Your message
          </h2>
          <p className="placed-msg-note">This is what WhatsApp opens with. You can change it before you send it.</p>
          <p className="placed-bubble">{placed.text}</p>
          <p className="placed-total">
            Items total <b>{money(placed.total, placed.cur)}</b> {placed.cur.toUpperCase()}
          </p>
        </aside>
      </div>
    </>
  );
}
