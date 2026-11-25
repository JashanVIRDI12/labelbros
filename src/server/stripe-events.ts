/*
 * The Stripe events the shop listens for, in one place: the webhook endpoint in the Stripe
 * Dashboard must send all of them (reference/BACKEND.md, step 2.3). scripts/payment-env.mjs keeps
 * a copy for `pnpm stripe:listen` and `pnpm payments:check`; a test keeps the two the same.
 */
export const WEBHOOK_EVENTS = [
  // card checkouts, and bank payments that clear days later
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  // after the payment: refunds made in the Dashboard, and disputes (chargebacks)
  "charge.refunded",
  "charge.dispute.created",
  "charge.dispute.closed",
  // business orders paid by invoice
  "invoice.paid",
  "invoice.payment_failed",
  "invoice.voided",
  "invoice.marked_uncollectible",
] as const;

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];
