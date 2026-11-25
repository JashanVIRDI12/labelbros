import type { Result } from "./api";

/*
 * The quote and contact forms send through EmailJS (emailjs.com) for now: straight from the
 * browser to the shop's inbox, no database or mail server needed. One EmailJS template takes
 * every form (its variables are in reference/BACKEND.md, "Email from the forms: EmailJS").
 *
 * The shop's EmailJS account is set below. These three are public by design (EmailJS sends from
 * the browser, so they are in the page either way); the NEXT_PUBLIC_EMAILJS_* settings override
 * them. NEXT_PUBLIC_ values are written into the page when it is built: change them, rebuild.
 */
const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_svpnuxo";
const TEMPLATE = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_wx8uxnf";
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "CPKkPzb_cxAkwuW-b";

export const EMAILJS_READY = Boolean(SERVICE && TEMPLATE && PUBLIC_KEY);

export type Mail = {
  /** which form it came from, e.g. "Quote request" (the email's subject line starts with it) */
  form: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
  /** everything else the form asked, as question → answer; empty answers are left out */
  details?: Record<string, string | undefined>;
  /** the hidden field (`website`) and when the visitor started typing: a bot fills in the first, or sends within seconds */
  trap: { website: string; started: number };
};

export async function sendMail(m: Mail): Promise<Result> {
  // a bot is told it worked, and nothing is sent
  if (m.trap.website || (m.trap.started && Date.now() - m.trap.started < 2500)) return { ok: true, ref: null };
  if (!EMAILJS_READY) return { ok: false, reason: "offline" };

  const details = Object.entries(m.details ?? {})
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  try {
    // loaded only when someone sends a form
    const emailjs = (await import("@emailjs/browser")).default;
    await emailjs.send(
      SERVICE,
      TEMPLATE,
      {
        form_name: m.form,
        from_name: m.name,
        reply_to: m.email,
        phone: m.phone || "Not given",
        company: m.company || "Not given",
        message: m.message,
        details: details || "Nothing else",
        page: window.location.href,
        sent_at: new Date().toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }),
        // the names EmailJS's own "Contact Us" template uses, so it reads right as it comes too
        name: m.name,
        email: m.email,
        title: m.form,
        time: new Date().toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }),
      },
      // one send per form per visitor every 10 seconds (a double click, a stuck key); EmailJS answers
      // 429. Per form, so a quote sent just after a contact message still goes.
      { publicKey: PUBLIC_KEY, limitRate: { id: `labelbros-${m.form.toLowerCase().replace(/\W+/g, "-")}`, throttle: 10_000 } },
    );
    return { ok: true, ref: null };
  } catch (err) {
    return { ok: false, reason: (err as { status?: number } | null)?.status === 429 ? "busy" : "error" };
  }
}
