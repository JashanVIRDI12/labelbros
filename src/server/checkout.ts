import "server-only";
import { after } from "next/server";
import type Stripe from "stripe";
import { shippingDiffers } from "@/lib/shipping";
import { env } from "./env";
import { addEvent, filesWithBytes, markInvoicePaid, markPaid } from "./inbox";
import { confirmToCustomer, notifyShop, safely } from "./mail";
import { paidDetails, paymentOfInvoice } from "./stripe";

/*
 * A payment Stripe says went through: mark the order paid and send the emails. The webhook and
 * the thank-you page both call these; only the first call changes anything, so emails go once.
 * Emails go after the response (later), so neither Stripe nor the customer waits on the mail
 * server, and a mail problem never fails the payment.
 */

/** Work for after the response is sent. It never fails the request; problems are logged. */
export function later(task: () => Promise<unknown>) {
  after(() => safely(task));
}

/** The order's page in the admin, for links in the shop's emails. */
export const adminUrl = (ref: string) => (env.siteUrl ? `${env.siteUrl}/admin/${ref}` : undefined);

/** A finished checkout: paid now (card), or nothing yet (a bank payment still on its way). */
export async function completeCheckout(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return null;
  const details = paidDetails(session);
  const row = await markPaid(session.id, details);
  if (!row) return null;

  // shipping was priced from the postal code given in the cart: if Stripe's address is in another zone, say so
  const shipNote = shippingDiffers(row.details.ship_to, details.shipping?.address?.postal_code ?? null);
  if (shipNote) await safely(() => addEvent(row.id, "stripe", "shipping zone differs", shipNote));

  later(async () => {
    const files = await filesWithBytes(row.id);
    await notifyShop(row, {
      adminUrl: adminUrl(row.ref),
      headline: row.kind === "sample_kit" ? "Sample kit paid" : shipNote ? "New paid order: check shipping" : "New paid order",
      attachments: files.map((f) => ({ name: f.name, bytes: f.bytes })),
    });
  });
  later(() => confirmToCustomer(row));
  return row;
}

/** An invoice Stripe says is paid: mark the order paid and tell the shop and the customer. */
export async function completeInvoice(invoice: Stripe.Invoice) {
  const ref = invoice.metadata?.ref;
  if (!ref || !invoice.id) return null;
  // the payment behind it, kept so a later refund or dispute finds this order straight away
  // (not needed to mark it paid: if Stripe can't say right now, refunds look it up again)
  const paymentIntent = await paymentOfInvoice(invoice.id).catch((err) => {
    console.error("[invoice] payment lookup", invoice.id, err instanceof Error ? err.message : err);
    return null;
  });
  const row = await markInvoicePaid(
    ref,
    { id: invoice.id, url: invoice.hosted_invoice_url ?? null, number: invoice.number ?? null, cents: invoice.amount_paid, currency: invoice.currency },
    paymentIntent,
  );
  if (!row) return null;
  later(() => notifyShop(row, { adminUrl: adminUrl(row.ref), headline: "Invoice paid" }));
  later(() => confirmToCustomer(row));
  return row;
}
