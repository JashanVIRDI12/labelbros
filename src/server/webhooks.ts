import "server-only";
import type Stripe from "stripe";
import { adminUrl, completeCheckout, completeInvoice, later } from "./checkout";
import {
  getByInvoice,
  getByPaymentIntent,
  getBySession,
  markAbandoned,
  markInvoiceVoided,
  markPaymentFailed,
  noteInvoice,
  notePaymentProcessing,
  recordDispute,
  recordRefund,
  setPaymentIntent,
  type Submission,
} from "./inbox";
import { notifyShop } from "./mail";
import { idOf, invoiceOfPayment, sessionOfPayment } from "./stripe";
import type { WebhookEvent } from "./stripe-events";

/*
 * What each Stripe event means for an order. The route (api/stripe/webhook) checks the signature
 * and hands each event here once; every handler is also safe to run again. A handler that throws
 * makes the route answer 500, and Stripe sends the event again later.
 */
export async function handleStripeEvent(event: Stripe.Event) {
  const type = event.type as WebhookEvent;
  switch (type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      // a bank debit completes the checkout before the money arrives: async_payment_succeeded pays it
      if (session.payment_status === "unpaid") await notePaymentProcessing(session.id);
      else await completeCheckout(session);
      return;
    }
    case "checkout.session.async_payment_succeeded":
      await completeCheckout(event.data.object as Stripe.Checkout.Session);
      return;
    case "checkout.session.async_payment_failed": {
      const row = await markPaymentFailed((event.data.object as Stripe.Checkout.Session).id);
      if (row) tellShop(row, "Payment failed: nothing was charged");
      return;
    }
    case "checkout.session.expired":
      await markAbandoned((event.data.object as Stripe.Checkout.Session).id);
      return;
    case "charge.refunded":
      return refunded(event.data.object as Stripe.Charge);
    case "charge.dispute.created":
    case "charge.dispute.closed":
      return disputed(event.data.object as Stripe.Dispute, type === "charge.dispute.created");
    case "invoice.paid":
      await completeInvoice(event.data.object as Stripe.Invoice);
      return;
    case "invoice.payment_failed": {
      const inv = event.data.object as Stripe.Invoice;
      const row = inv.id ? await noteInvoice(inv.id, "invoice payment failed", inv.number ?? "") : null;
      if (row) tellShop(row, "Invoice payment failed");
      return;
    }
    case "invoice.voided": {
      // voided in the Dashboard: the order can take a new invoice from the admin
      const inv = event.data.object as Stripe.Invoice;
      if (inv.id) await markInvoiceVoided(inv.id);
      return;
    }
    case "invoice.marked_uncollectible": {
      const inv = event.data.object as Stripe.Invoice;
      if (inv.id) await noteInvoice(inv.id, "invoice marked uncollectible", inv.number ?? "");
      return;
    }
  }
}

function tellShop(row: Submission, headline: string) {
  later(() => notifyShop(row, { adminUrl: adminUrl(row.ref), headline }));
}

const money = (cents: number, currency: string) => `$${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
const day = (d: Date) => d.toLocaleDateString("en-CA", { dateStyle: "medium", timeZone: process.env.SHOP_TIMEZONE || "America/Vancouver" });

/**
 * The order a payment belongs to. Usually the order saved the payment when it was paid. Stripe
 * doesn't send events in order, though: a dispute can arrive before the checkout that paid (a
 * card flagged as fraud at once), so the order is also found through its checkout session, and
 * an invoice payment through its invoice. Found that way, the payment is saved on the order.
 */
async function orderOfPayment(paymentIntent: string | null) {
  if (!paymentIntent) return null;
  const direct = await getByPaymentIntent(paymentIntent);
  if (direct) return direct;
  const sessionId = await sessionOfPayment(paymentIntent);
  let order = sessionId ? await getBySession(sessionId) : null;
  if (!order) {
    const invoiceId = await invoiceOfPayment(paymentIntent);
    order = invoiceId ? await getByInvoice(invoiceId) : null;
  }
  if (order) await setPaymentIntent(order.id, paymentIntent);
  return order;
}

/** A refund made in the Dashboard: all of it moves the order to "Refunded", part of it is noted. */
async function refunded(charge: Stripe.Charge) {
  const order = await orderOfPayment(idOf(charge.payment_intent));
  if (!order) return;
  await recordRefund(order.id, { full: charge.refunded, refundedCents: charge.amount_refunded, currency: charge.currency });
}

/** A dispute opened (the shop must answer in Stripe by the date given) or settled. */
async function disputed(d: Stripe.Dispute, opened: boolean) {
  const order = await orderOfPayment(idOf(d.payment_intent));
  if (!order) return;
  const respondBy = d.evidence_details?.due_by ? new Date(d.evidence_details.due_by * 1000) : null;
  const reason = d.reason.replace(/_/g, " ");
  const outcome = d.status === "won" ? "won" : d.status === "lost" ? "lost" : "closed";
  const row = await recordDispute(
    order.id,
    { id: d.id, status: d.status, reason: d.reason, amount_cents: d.amount, currency: d.currency, respond_by: respondBy?.toISOString() ?? null },
    opened ? "payment disputed" : `dispute ${outcome}`,
    `${money(d.amount, d.currency)}, ${reason}${opened && respondBy ? `; answer in Stripe by ${day(respondBy)}` : ""}`,
  );
  if (row) tellShop(row, opened ? `Payment disputed${respondBy ? `: answer by ${day(respondBy)}` : ""}` : `Dispute ${outcome}`);
}
