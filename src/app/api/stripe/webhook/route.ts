import type Stripe from "stripe";
import { db, retrying } from "@/server/db";
import { env, ready } from "@/server/env";
import { stripe } from "@/server/stripe";
import { handleStripeEvent } from "@/server/webhooks";

/*
 * POST /api/stripe/webhook: Stripe tells us what happened to a payment. Every call is checked
 * against the signing secret (anything unsigned is refused) and handled once, by event id; what
 * each event does is in server/webhooks.ts, the events to send in server/stripe-events.ts.
 */
export async function POST(req: Request) {
  if (!ready.db() || !ready.stripe() || !env.stripeWebhookSecret) return new Response("not configured", { status: 503 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("no signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), signature, env.stripeWebhookSecret);
  } catch {
    return new Response("bad signature", { status: 400 });
  }

  let sql: Awaited<ReturnType<typeof db>>;
  try {
    sql = await retrying(() => db());
    const fresh = await retrying(() => sql`insert into stripe_events (id, type) values (${event.id}, ${event.type}) on conflict do nothing returning id`);
    if (fresh.length === 0) return new Response("already handled");
  } catch (err) {
    // the database is out of reach (a dropped connection): Stripe sends the event again later
    console.error("[webhook] database", event.type, event.id, err instanceof Error ? err.message : err);
    return new Response("database unavailable", { status: 500 });
  }

  try {
    // every handler is safe to run twice, so a dropped connection gets one more go
    await retrying(() => handleStripeEvent(event));
  } catch (err) {
    // let Stripe retry: forget the event so the retry is handled
    await retrying(() => sql`delete from stripe_events where id = ${event.id}`).catch(() => {});
    console.error("[webhook]", event.type, event.id, err instanceof Error ? err.message : err);
    return new Response("error", { status: 500 });
  }
  return new Response("ok");
}
