import "server-only";
import Stripe from "stripe";
import { FREE_SHIPPING } from "@/lib/facts";
import { BRAND } from "@/lib/site";
import { USD_COUNTRIES } from "./countries";
import { env } from "./env";
import type { Submission } from "./inbox";

/*
 * Payments through Stripe Checkout: the customer pays on Stripe's own page, so card details
 * never touch this server. We send Stripe the amount we worked out ourselves; Stripe tells us
 * when it is paid through the signed webhook (api/stripe/webhook).
 */

declare global {
  var __lbStripe: Stripe | undefined;
}

export function stripe() {
  if (!env.stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not set");
  globalThis.__lbStripe ??= new Stripe(env.stripeSecretKey, {
    // Pinned, so an SDK update can't change the API under the code; the live webhook endpoint
    // uses the same version, so event payloads match these types.
    apiVersion: "2026-10-28.endive",
    appInfo: { name: "labelbros-site" },
    maxNetworkRetries: 2,
    timeout: 20_000,
  });
  return globalThis.__lbStripe;
}

/** An id from a field Stripe may send as an id or as the expanded object. */
export const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

type Country = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;

/**
 * CAD orders ship within Canada: free over the line, else the CAD rate from the dashboard (if set).
 * USD orders ship everywhere else, at the USD rate from the dashboard (if set).
 */
function shipping(cents: number, currency: string) {
  if (currency === "usd")
    return {
      countries: (env.shipCountriesUsd.length ? env.shipCountriesUsd : [...USD_COUNTRIES]) as Country[],
      options: env.stripeShippingRateIdUsd ? [{ shipping_rate: env.stripeShippingRateIdUsd }] : undefined,
    };
  return { countries: ["CA"] as Country[], options: cadShipping(cents) };
}

function cadShipping(cents: number): Stripe.Checkout.SessionCreateParams.ShippingOption[] | undefined {
  if (cents >= FREE_SHIPPING * 100)
    return [
      {
        shipping_rate_data: {
          display_name: "Free shipping",
          type: "fixed_amount",
          fixed_amount: { amount: 0, currency: "cad" },
        },
      },
    ];
  if (env.stripeShippingRateId) return [{ shipping_rate: env.stripeShippingRateId }];
  return undefined;
}

/**
 * The cart's own shipping price (lib/shipping.ts) as Checkout's only option, and where it may ship:
 * Canada for CAD orders, the one country the customer chose for USD orders. Shipping is taxed like
 * the goods (GST/HST follows the parcel), so it carries Stripe's shipping tax code.
 */
export function quotedShipping(q: { label: string; price: number; currency: "cad" | "usd" }, country: string) {
  return {
    shipping_address_collection: { allowed_countries: [(q.currency === "cad" ? "CA" : country) as Country] },
    shipping_options: [
      {
        shipping_rate_data: {
          display_name: q.label.slice(0, 100),
          type: "fixed_amount" as const,
          fixed_amount: { amount: Math.round(q.price * 100), currency: q.currency },
          tax_behavior: "exclusive" as const,
          tax_code: "txcd_92010001",
        },
      },
    ],
  } satisfies Partial<Stripe.Checkout.SessionCreateParams>;
}

/** Start a Stripe Checkout for a saved order or sample kit; returns the page to send them to. */
type Item = { name: string; description: string; cents: number; quantity?: number };

export async function createCheckout(
  s: Submission,
  item: Item | Item[],
  origin: string,
  extra: Partial<Stripe.Checkout.SessionCreateParams> = {},
  back: { path: string; hash: string } = s.kind === "sample_kit" ? { path: "/", hash: "samples" } : { path: "/cart", hash: "" },
) {
  const items = Array.isArray(item) ? item : [item];
  const total = items.reduce((n, i) => n + i.cents * (i.quantity ?? 1), 0);
  const currency = s.currency === "usd" ? "usd" : "cad";
  const ship = shipping(total, currency);
  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      currency,
      line_items: items.map((i) => ({
        quantity: i.quantity ?? 1,
        price_data: {
          currency,
          unit_amount: i.cents,
          product_data: { name: i.name.slice(0, 250), description: i.description.slice(0, 500) },
          tax_behavior: "exclusive" as const,
        },
      })),
      customer_email: s.email || undefined,
      client_reference_id: s.ref,
      // tags every session from this site, so its checkouts can be compared in the Dashboard
      integration_identifier: "labelbros_cart_qvhtmkze",
      metadata: { ref: s.ref, kind: s.kind },
      payment_intent_data: {
        metadata: { ref: s.ref, kind: s.kind },
        description: `${BRAND} ${s.ref}: ${s.summary}`.slice(0, 1000),
      },
      shipping_address_collection: { allowed_countries: ship.countries },
      shipping_options: ship.options,
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: env.stripeAutomaticTax },
      success_url: `${origin}/order/thanks?ref=${encodeURIComponent(s.ref)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${back.path}?checkout=cancelled${back.hash ? `#${back.hash}` : ""}`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 2, // 2 hours
      ...extra,
      // Keep the shop's selected CAD/USD currency, regardless of the visitor's location.
      // Apply this after extra options so a caller cannot re-enable INR conversion.
      adaptive_pricing: { enabled: false },
    },
    { idempotencyKey: `checkout-${s.ref}` },
  );
  if (!session.url) throw new Error("Stripe returned no checkout URL");
  return session;
}

/** What markPaid needs from a finished checkout. */
export function paidDetails(session: Stripe.Checkout.Session) {
  const pi = idOf(session.payment_intent);
  const ship = session.collected_information?.shipping_details ?? null;
  return {
    paymentIntent: pi,
    amountCents: session.amount_total ?? null,
    shipping: ship
      ? {
          name: ship.name,
          address: ship.address,
          cost: session.shipping_cost?.amount_total ?? 0,
          tax: session.total_details?.amount_tax ?? 0,
          custom: session.custom_fields?.map((f) => ({ key: f.key, value: f.dropdown?.value ?? f.text?.value ?? null })),
        }
      : null,
    phone: session.customer_details?.phone ?? null,
    name: session.customer_details?.name ?? ship?.name ?? null,
    email: session.customer_details?.email ?? null,
  };
}

/*
 * Pay by invoice (business orders): a Stripe invoice that Stripe emails to the customer, with a
 * page where they pay by card or bank transfer. One customer per order, so the invoice carries
 * the business name, address and PO number they gave.
 */
type Billing = { company?: string; line1?: string; line2?: string; city?: string; state?: string; postal_code?: string; country?: string; po?: string };

export async function sendInvoice(
  s: Submission,
  items: Item[],
  /** `attempt`: the order's invoice claim, so a retried request can't make a second invoice */
  opts: { shippingCents: number; days: number; billing: Billing; note?: string; attempt: string },
) {
  const st = stripe();
  const currency = s.currency === "usd" ? "usd" : "cad";
  const b = opts.billing;
  const address = b.line1
    ? { line1: b.line1, line2: b.line2 || undefined, city: b.city, state: b.state, postal_code: b.postal_code, country: b.country }
    : undefined;
  const key = `${s.ref}-${opts.attempt}`;
  const customer = await st.customers.create(
    {
      email: s.email,
      name: b.company || s.name,
      phone: s.phone ?? undefined,
      address,
      shipping: address ? { name: s.name, address, phone: s.phone ?? undefined } : undefined,
      metadata: { ref: s.ref, contact: s.name },
    },
    { idempotencyKey: `cust-${key}` },
  );
  const invoice = await st.invoices.create(
    {
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: opts.days,
      currency,
      auto_advance: false,
      pending_invoice_items_behavior: "exclude",
      automatic_tax: { enabled: env.stripeAutomaticTax },
      description: (opts.note || `${BRAND} order ${s.ref}. We print once your proof is approved and this invoice is paid.`).slice(0, 1500),
      custom_fields: [
        { name: "Order", value: s.ref },
        ...(b.po ? [{ name: "PO number", value: b.po.slice(0, 140) }] : []),
      ],
      metadata: { ref: s.ref, kind: s.kind },
    },
    { idempotencyKey: `inv-${key}` },
  );
  const invoiceId = invoice.id;
  if (!invoiceId) throw new Error("Stripe returned no invoice id");
  try {
    for (const [i, it] of items.entries())
      await st.invoiceItems.create(
        {
          customer: customer.id,
          invoice: invoiceId,
          currency,
          amount: it.cents * (it.quantity ?? 1),
          description: `${it.name}: ${it.description}${(it.quantity ?? 1) > 1 ? ` (× ${it.quantity})` : ""}`.slice(0, 500),
          tax_behavior: "exclusive",
        },
        { idempotencyKey: `ii-${key}-${i}` },
      );
    if (opts.shippingCents > 0)
      await st.invoiceItems.create(
        { customer: customer.id, invoice: invoiceId, currency, amount: opts.shippingCents, description: "Shipping", tax_behavior: "exclusive" },
        { idempotencyKey: `ii-${key}-ship` },
      );
    const final = await st.invoices.finalizeInvoice(invoiceId, { auto_advance: false }, { idempotencyKey: `fin-${key}` });
    await st.invoices.sendInvoice(invoiceId, {}, { idempotencyKey: `send-${key}` });
    return { id: invoiceId, url: final.hosted_invoice_url ?? null, number: final.number ?? null, cents: final.amount_due };
  } catch (err) {
    // leave nothing half made for the customer to find: a draft is deleted, a finalized one voided
    await discardInvoice(invoiceId).catch((e) => console.error("[invoice] could not discard", invoiceId, e instanceof Error ? e.message : e));
    throw err;
  }
}

async function discardInvoice(id: string) {
  const st = stripe();
  const inv = await st.invoices.retrieve(id);
  if (inv.status === "draft") await st.invoices.del(id);
  else if (inv.status === "open") await st.invoices.voidInvoice(id);
}

/** The payment that paid an invoice (refunds and disputes arrive with only the payment). */
export async function paymentOfInvoice(invoiceId: string) {
  const list = await stripe().invoicePayments.list({ invoice: invoiceId, status: "paid", limit: 1 });
  return idOf(list.data[0]?.payment.payment_intent);
}

/** The checkout session a payment was made in, if it was made in one. */
export async function sessionOfPayment(paymentIntent: string) {
  const list = await stripe().checkout.sessions.list({ payment_intent: paymentIntent, limit: 1 });
  return list.data[0]?.id ?? null;
}

/** The invoice a payment paid, if it paid one. */
export async function invoiceOfPayment(paymentIntent: string) {
  const list = await stripe().invoicePayments.list({ payment: { type: "payment_intent", payment_intent: paymentIntent }, limit: 1 });
  return idOf(list.data[0]?.invoice);
}
