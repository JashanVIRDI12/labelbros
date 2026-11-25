import "server-only";
import { z } from "zod";
import { FILES } from "@/lib/facts";
import { CURRENCIES, type Currency } from "@/lib/facts";
import { BUSINESS_KINDS, BUSINESS_OFTEN, BUSINESS_VOLUME, CONTACT_TOPICS } from "@/lib/forms";

/*
 * What each public form may send, checked on the server whatever the browser did. Text is
 * trimmed and capped; anything unexpected is rejected. Prices are never taken from the browser
 * (the cart is priced again in /api/checkout from lib/products.ts).
 */

const text = (max: number) => z.string().trim().max(max, `Keep it under ${max.toLocaleString("en-CA")} characters.`);
// one line only: no line breaks (they could forge email headers)
const line = (max: number) => text(max).regex(/^[^\r\n]*$/, "One line only");

const ids = <T extends { id: string }>(list: readonly T[]) => list.map((x) => x.id) as [string, ...string[]];

export const person = {
  name: line(120).min(1, "Tell us your name."),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("We need a valid email.")),
  phone: line(40).optional().transform((v) => v || undefined),
  company: line(160).optional().transform((v) => v || undefined),
};

const date = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined)
  .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date.");

export const currencySchema = z.enum(CURRENCIES as [Currency, ...Currency[]]).catch("cad");

export const contactSchema = z.object({
  kind: z.literal("contact"),
  name: person.name,
  email: person.email,
  topic: z.enum(ids(CONTACT_TOPICS)),
  order: line(40).optional().transform((v) => v || undefined),
  message: text(5000).min(2, "What would you like to ask?"),
});

export const businessSchema = z.object({
  kind: z.literal("business"),
  ...person,
  company: line(160).min(1, "Which business is it for?"),
  labels: z.array(z.enum(ids(BUSINESS_KINDS))).max(BUSINESS_KINDS.length).default([]),
  volume: z.enum(ids(BUSINESS_VOLUME)).optional(),
  often: z.enum(ids(BUSINESS_OFTEN)).optional(),
  needed: date,
  message: text(5000).min(2, "Tell us a little about the labels."),
});

export const messageSchema = z.discriminatedUnion("kind", [contactSchema, businessSchema]);

/*
 * Artwork: the file types the site lists, up to the size limit, and the file must really be one:
 * its first bytes are checked against its type, so a program renamed ".png" is turned away before
 * it is stored or emailed to the shop.
 */
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const PDF = ascii("%PDF");
const PS = ascii("%!PS");
const SIGNATURES: Record<string, number[][]> = {
  pdf: [PDF],
  ai: [PDF, PS], // Illustrator saves PDF-compatible files; older ones are PostScript
  eps: [PS, [0xc5, 0xd0, 0xd3, 0xc6]], // or the binary EPS header with a preview
  png: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  jpg: [[0xff, 0xd8, 0xff]],
  jpeg: [[0xff, 0xd8, 0xff]],
  tif: [ascii("II*\0"), ascii("MM\0*")],
  tiff: [ascii("II*\0"), ascii("MM\0*")],
  psd: [ascii("8BPS")],
  zip: [ascii("PK\x03\x04"), ascii("PK\x05\x06")],
};
const EXTENSIONS = [...Object.keys(SIGNATURES), "svg"];

/** Does the start of the file match what its type says it is? */
export function looksLike(ext: string, head: Uint8Array) {
  if (ext === "svg") {
    // text: an <svg> element near the top (after any XML declaration, comments or doctype)
    const text = new TextDecoder().decode(head).replace(/^\uFEFF/, "").toLowerCase();
    return text.includes("<svg");
  }
  return (SIGNATURES[ext] ?? []).some((sig) => sig.every((b, i) => head[i] === b));
}

export async function checkFile(file: File, maxBytes: number): Promise<string | null> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXTENSIONS.includes(ext)) return `We take ${FILES} files. Send other files as a link.`;
  if (file.size > maxBytes) return `That file is over ${Math.round(maxBytes / 1e6)} MB. Add it as a link instead.`;
  if (file.size === 0) return "That file is empty.";
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (!looksLike(ext, head)) return `That file isn't a real .${ext} file. Save or export it again, or send it as a link.`;
  return null;
}

/** A safe file name for storage and downloads. */
export const cleanName = (name: string) =>
  name.replace(/[^\w.\- ]+/g, "_").replace(/\s+/g, " ").trim().slice(-120) || "artwork";

/** Zod's errors as { field: first message }. */
export function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
