import { PROOF, SHIPS } from "@/lib/facts";
import { BASE_URL, BRAND } from "@/lib/site";

/*
 * Ready-to-send messages to a customer, one per step of an order (2026-11-25: the shop confirms
 * orders on WhatsApp and by email). Each opens WhatsApp (wa.me) or the mail app with the text
 * typed out, from the shop's own phone or mailbox, so the shop reads it and can change it before
 * sending. Nothing here sends anything by itself.
 */

export type MessageOrder = {
  ref: string;
  kind: string;
  status: string;
  name: string;
  email: string;
  phone: string | null;
  summary: string;
  amount: string;
  /** paid online (card or invoice); otherwise payment is still to be arranged in the chat */
  paid: boolean;
};

export type CustomerMessage = { id: "received" | "proof" | "printing" | "shipped" | "review"; title: string; text: string; now: boolean };

/**
 * A phone number as wa.me wants it: digits only, with the country code. Customers in Canada and
 * the US usually type 10 digits without the leading 1; numbers written with + or 00 keep their own
 * country code. Null when it can't be a phone number.
 */
export function waNumber(phone: string | null | undefined) {
  const raw = (phone ?? "").trim();
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (raw.startsWith("+")) return digits.length >= 8 ? digits : null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.length === 10) digits = `1${digits}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export const waLink = (phone: string | null | undefined, text: string) => {
  const n = waNumber(phone);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
};

export const mailLink = (email: string, subject: string, text: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

const STEP: Record<string, CustomerMessage["id"]> = {
  whatsapp: "received",
  invoice_requested: "received",
  invoiced: "received",
  paid: "received",
  proof_sent: "proof",
  changes: "proof",
  approved: "printing",
  printing: "printing",
  shipped: "shipped",
  done: "review",
};

/** The messages for an order or sample kit, the one for its current step marked `now`. */
export function customerMessages(o: MessageOrder, proofLink: string | null): CustomerMessage[] {
  if (o.kind !== "order" && o.kind !== "sample_kit") return [];
  const hi = `Hi ${o.name.split(" ")[0] || "there"},`;
  const kit = o.kind === "sample_kit";
  const received = o.paid
    ? `${hi} thanks for your order ${o.ref} with ${BRAND}. We have it: ${o.summary}${o.amount ? `, ${o.amount}` : ""}. ${
        kit ? "We're packing your sample kit and will tell you when it ships." : `${PROOF.replace("Free proof", "Your proof comes")}, for you to approve. Nothing prints until you say yes.`
      }`
    : `${hi} thanks for your order ${o.ref} with ${BRAND}: ${o.summary}${o.amount ? `, ${o.amount}` : ""}. We'll confirm shipping and how to pay here, then check your artwork and send your proof to approve. Nothing prints until you say yes.`;
  const list: Omit<CustomerMessage, "now">[] = [{ id: "received", title: "Order confirmed", text: received }];
  if (!kit && proofLink)
    list.push({
      id: "proof",
      title: "Proof ready",
      text: `${hi} your proof for order ${o.ref} is ready: ${proofLink} Open it to approve it or tell us what to change. Nothing prints until you approve.`,
    });
  if (!kit)
    list.push({ id: "printing", title: "Now printing", text: `${hi} thanks for approving your proof. Order ${o.ref} is printing now. ${SHIPS}, and we'll message you when it does.` });
  list.push({ id: "shipped", title: "Shipped", text: `${hi} your order ${o.ref} has shipped. Tracking number: ` });
  // once it has arrived: a review in their own words (the site shows only real ones, with their
  // permission: lib/reviews.ts), and the way to order the same again from Track my order
  if (!kit)
    list.push({
      id: "review",
      title: "Review and reorder",
      text: `${hi} we hope the labels from order ${o.ref} are working well. Would you reply with a line or two on how they turned out? If you're happy for us to, we'd like to show it on our site with your first name and business. When you need more, open ${BASE_URL}/track?ref=${o.ref}, enter your email and press "Order again": same size, material and artwork.`,
    });
  const now = STEP[o.status];
  return list.map((m) => ({ ...m, now: m.id === now }));
}
