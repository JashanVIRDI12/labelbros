import { z } from "zod";
import { TRAP_FIELD } from "@/lib/api";
import { INVOICE_MIN } from "@/lib/facts";
import { BULK_FROM, FINISH_IDS, FORMAT_IDS, MATERIAL_IDS, SHAPE_IDS, sizeText, type FinishId, type FormatId, type MaterialId, type ShapeId } from "@/lib/options";
import { priceIn } from "@/lib/pricing";
import { checkLine, lineSummary, productBySlug, unitPriceUsd } from "@/lib/products";
import { USD_COUNTRIES } from "@/lib/countries";
import { cleanPostal, quoteShipping, type WeighLine } from "@/lib/shipping";
import { CHAT_ORDERS, INVOICE_ON, PAY_ONLINE } from "@/lib/site";
import { env, ready } from "@/server/env";
import { retrying } from "@/server/db";
import { createSubmission, getByRef, setSession } from "@/server/inbox";
import { notifyShop } from "@/server/mail";
import { clientIp, ipHash, rateLimit, reply, sameOrigin, siteOrigin } from "@/server/security";
import { createCheckout, quotedShipping } from "@/server/stripe";
import { checkFile, cleanName, currencySchema, fieldErrors, person } from "@/server/validate";

/*
 * POST /api/checkout: the cart, as one order (multipart: the customer, the lines as JSON, and
 * each line's artwork as file_<line id>). Every line is checked against the product list and
 * priced here; the browser's prices are never used. Three ways it goes:
 *   card     one Stripe Checkout with a line per item (Stripe takes the address and phone)
 *   whatsapp chosen in the cart (only with ORDER_ON_WHATSAPP), or every order while online payment
 *            is off (PAY_ONLINE in lib/site.ts): saved as "Confirm on WhatsApp", nothing charged;
 *            the customer sends it on WhatsApp and the shop confirms it and how to pay
 *   invoice  (INVOICE_ON) business orders over INVOICE_MIN: saved as "Invoice requested" with the
 *            business's billing address and PO number; the shop checks the artwork and sends a
 *            Stripe invoice from the admin.
 * Orders that aren't paid here answer `emailed`: whether the shop was emailed (if not, the browser
 * emails it).
 */

const STRIPE_MAX = 99_999_999;
const PHONE = "We need a phone number to call you about your design.";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\r\n]*$/)
    .optional()
    .transform((v) => v || undefined);
const required = (max: number, msg: string) => z.string({ error: msg }).trim().min(1, msg).max(max).regex(/^[^\r\n]*$/, msg);

const customerSchema = z.object({
  ...person,
  phone: z.string({ error: PHONE }).trim().max(40).regex(/^[^\r\n]*$/).regex(/\d(?:\D*\d){6}/, PHONE),
  needed: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date."),
  currency: currencySchema,
  pay: z.enum(["card", "invoice", "whatsapp"]).catch("card"),
  // where it ships, for the shipping price: a Canadian postal code (CAD) or a country (USD)
  ship_postal: optional(10),
  ship_country: optional(2).transform((v) => v?.toUpperCase()),
});

const billingSchema = z.object({
  company: required(160, "Which business is it for?"),
  line1: required(200, "Add the street address."),
  line2: optional(200),
  city: required(120, "Add the city."),
  state: required(80, "Add the province or state."),
  postal_code: required(20, "Add the postal or ZIP code."),
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Pick the country."),
  po: optional(60),
});

const lineSchema = z.object({
  id: z.string().max(64),
  slug: z.string().max(80),
  shape: z.enum(SHAPE_IDS as [ShapeId, ...ShapeId[]]),
  w: z.number(),
  h: z.number(),
  material: z.enum(MATERIAL_IDS as [MaterialId, ...MaterialId[]]),
  finish: z.enum(FINISH_IDS as [FinishId, ...FinishId[]]),
  format: z.enum(FORMAT_IDS as [FormatId, ...FormatId[]]),
  qty: z.number().int(),
  packs: z.number().int(),
  artwork: z.enum(["upload", "design", "later", "reuse", "none"]),
  /** with artwork "reuse" ("Order again"): the past order whose artwork prints again */
  from: z.string().regex(/^LB-[A-Z0-9]{6}$/).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const ARTWORK = { design: "Design it for me", later: "Sending it after ordering", none: "Nothing to print" } as const;

/** Whether a past order ("Order again") was placed with this email, so its artwork may print again. */
async function ownOrder(ref: string, email: string) {
  const past = await retrying(() => getByRef(ref)).catch(() => null);
  return Boolean(past && past.kind === "order" && past.email.trim().toLowerCase() === email.trim().toLowerCase());
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply({ error: "forbidden" }, 403);
  if (!ready.db()) return reply({ error: "offline" }, 503);

  const maxBytes = env.maxUploadMb * 1_000_000;
  const tooBig = { error: "invalid", fields: { form: `Your artwork files add up to more than ${env.maxUploadMb} MB. Choose "Send it later" for the big ones and email them after ordering.` } };
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes + 200_000) return reply(tooBig, 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return reply({ error: "invalid" }, 400);
  }
  if (form.get(TRAP_FIELD)) {
    console.warn("[checkout] spam-trap field filled in: dropped");
    return reply({ ok: true, ref: null });
  }

  const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const customer = customerSchema.safeParse(fields);
  if (!customer.success) return reply({ error: "invalid", fields: fieldErrors(customer.error) }, 422);
  const c = customer.data;
  const cur = c.currency;
  const invoice = INVOICE_ON && c.pay === "invoice";
  // with WhatsApp orders off (ORDER_ON_WHATSAPP), every order pays online, whatever the request asks
  const mode = invoice ? "invoice" : PAY_ONLINE && (c.pay === "card" || !CHAT_ORDERS) ? "card" : "whatsapp";
  if (mode === "card" && !ready.stripe()) return reply({ error: "offline" }, 503);
  const billing = invoice ? billingSchema.safeParse(fields) : null;
  if (billing && !billing.success) return reply({ error: "invalid", fields: fieldErrors(billing.error) }, 422);

  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("lines") ?? "[]"));
  } catch {
    return reply({ error: "invalid" }, 400);
  }
  const parsed = z.array(lineSchema).min(1).max(20).safeParse(raw);
  if (!parsed.success) return reply({ error: "invalid", fields: { form: "Your cart changed. Check it and try again." } }, 422);

  // each line: a real product, possible choices, its price worked out here, its artwork
  const lines = [];
  const weigh: WeighLine[] = [];
  const files: { name: string; bytes: Uint8Array }[] = [];
  let bytes = 0;
  for (const [i, l] of parsed.data.entries()) {
    const p = productBySlug(l.slug);
    const choice = p && checkLine(p, l);
    if (!p || !choice) return reply({ error: "invalid", fields: { form: "Something in your cart is no longer available. Remove it and try again." } }, 422);
    // "Order again" reuses a past order's artwork only when that order was placed with this email
    // (anyone else would be sent a proof of someone else's design); otherwise it is sent after ordering
    const reuse = !p.noArtwork && l.artwork === "reuse" && l.from && (await ownOrder(l.from, c.email)) ? l.from : null;
    const artwork = p.noArtwork ? "none" : l.artwork === "none" || (l.artwork === "reuse" && !reuse) ? "later" : l.artwork;
    if (artwork === "design" && (l.notes ?? "").length < 10)
      return reply({ error: "invalid", fields: { form: `Tell us your idea for “${p.name}” in its notes, or remove it.` } }, 422);
    const unit = priceIn(unitPriceUsd(p, choice), cur);
    const quantity = p.kind === "deal" ? choice.packs : 1;
    let fileName: string | undefined;
    const f = form.get(`file_${l.id}`);
    if (artwork === "upload" && f instanceof File && f.size > 0) {
      const problem = await checkFile(f, maxBytes);
      if (problem) return reply({ error: "invalid", fields: { form: `${p.name}: ${problem}` } }, 422);
      bytes += f.size;
      if (bytes > maxBytes) return reply(tooBig, 413);
      fileName = `${i + 1}-${cleanName(f.name)}`;
      files.push({ name: fileName, bytes: new Uint8Array(await f.arrayBuffer()) });
    }
    lines.push({
      product: p.name,
      slug: p.slug,
      summary: lineSummary(p, choice),
      size: sizeText(choice.shape, choice.w, choice.h),
      // the size as numbers too, so "Order again" can rebuild the line exactly
      w: choice.w,
      h: choice.h,
      shape: choice.shape,
      material: choice.material,
      finish: choice.finish,
      format: choice.format,
      quantity: choice.qty,
      packs: quantity,
      unit_cents: unit * 100,
      cents: unit * 100 * quantity,
      artwork: artwork === "upload" ? (fileName ? `Their file: ${fileName}` : ARTWORK.later) : artwork === "reuse" ? `Same as order ${reuse}: print its approved artwork` : ARTWORK[artwork],
      reuse_from: reuse ?? undefined,
      design_for_them: artwork === "design" ? "yes" : undefined,
      bulk: p.kind === "custom" && choice.qty >= BULK_FROM ? "yes" : undefined,
      notes: l.notes || undefined,
    });
    weigh.push({ w: choice.w, h: choice.h, qty: choice.qty, packs: choice.packs, material: choice.material, deal: p.kind === "deal", noShip: p.group === "test" });
  }
  const total = lines.reduce((n, l) => n + l.cents, 0);
  if (total < 50 || total > STRIPE_MAX) return reply({ error: "invalid", fields: { form: "This order is too large to pay online. Contact us and we invoice you." } }, 422);
  if (invoice && total < INVOICE_MIN * 100)
    return reply({ error: "invalid", fields: { form: `Pay by invoice is for orders of $${INVOICE_MIN} or more. Pay by card instead.` } }, 422);

  // shipping, by distance and weight (lib/shipping.ts), worked out again here: a card order needs a place to ship
  const country = cur === "usd" ? (c.ship_country ?? "") : "CA";
  const postal = cur === "cad" && c.ship_postal ? (cleanPostal(c.ship_postal) ?? undefined) : undefined;
  const quote = quoteShipping({ currency: cur, subtotal: total / 100, lines: weigh, postal, country });
  if (mode === "card") {
    if (cur === "cad" && !quote) return reply({ error: "invalid", fields: { ship_postal: "Add the postal code it ships to, for the shipping price." } }, 422);
    const shipsThere = (USD_COUNTRIES as readonly string[]).includes(country) && (!env.shipCountriesUsd.length || env.shipCountriesUsd.includes(country));
    if (cur === "usd" && (!quote || !shipsThere)) return reply({ error: "invalid", fields: { ship_country: country && !shipsThere ? "We don't ship there from the site yet. Contact us for a quote." : "Pick the country it ships to." } }, 422);
  }

  const ip = ipHash(clientIp(req.headers));
  const limits = await retrying(() => Promise.all([rateLimit(`checkout:${ip}`, 10, 600), rateLimit("checkout:all", 150, 600)]));
  if (limits.includes(false)) return reply({ error: "busy" }, 429);

  const b = billing?.success ? billing.data : undefined;
  const summary = lines.length === 1 ? lines[0].summary : `${lines.length} items: ${lines.map((l) => l.product).join(", ")}`;
  const order: Parameters<typeof createSubmission>[0] = {
    kind: "order",
    status: mode === "invoice" ? "invoice_requested" : mode === "whatsapp" ? "whatsapp" : undefined,
    name: c.name,
    email: c.email,
    phone: c.phone,
    company: b?.company ?? c.company,
    summary: summary.slice(0, 300),
    amountCents: total,
    currency: cur,
    ipHash: ip,
    files,
    details: {
      items: lines,
      needed_by: c.needed,
      design_for_them: lines.some((l) => l.design_for_them) ? "yes" : undefined,
      bulk: lines.some((l) => l.bulk) ? "yes" : undefined,
      payment: mode,
      billing: b,
      // what shipping was charged for: the place given in the cart, its zone, the estimated weight
      ship_to:
        quote && mode === "card"
          ? { place: cur === "cad" ? (postal ?? "Canada") : country, zone: quote.zone, charged: `${quote.label}, $${quote.price} ${quote.currency.toUpperCase()}`, weight: `${quote.kg} kg (estimate)`, kg: quote.kg, free: quote.free }
          : undefined,
      source: "shop",
    },
  };
  const s = await retrying(() => createSubmission(order));

  if (mode !== "card") {
    const emailed = ready.mail()
      ? await notifyShop(s, {
          adminUrl: `${env.siteUrl || siteOrigin(req)}/admin/${s.ref}`,
          headline: invoice ? "Invoice requested" : "New order: confirm on WhatsApp",
          attachments: files,
        }).then(
          () => true,
          (err) => {
            console.error("[mail]", err instanceof Error ? err.message : err);
            return false;
          },
        )
      : false;
    // with online payment on, an invoice request has its own page; otherwise the cart shows what's next
    const url = invoice && PAY_ONLINE ? `/order/requested?ref=${encodeURIComponent(s.ref)}` : undefined;
    return reply({ ok: true, ref: s.ref, url, emailed });
  }

  try {
    const session = await createCheckout(
      s,
      lines.map((l) => ({ name: l.product, description: l.summary, cents: l.unit_cents, quantity: l.packs })),
      siteOrigin(req),
      quote ? quotedShipping(quote, country) : {},
      { path: "/cart", hash: "" },
    );
    await retrying(() => setSession(s.id, session.id));
    return reply({ ok: true, ref: s.ref, url: session.url });
  } catch (err) {
    console.error("[checkout]", err instanceof Error ? err.message : err);
    return reply({ error: "payment" }, 502);
  }
}
