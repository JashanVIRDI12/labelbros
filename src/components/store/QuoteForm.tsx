"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Field, FormAlert, Honeypot, EMAIL, describedBy, type Status } from "@/components/forms/Field";
import { TRAP_FIELD } from "@/lib/api";
import { Arrow } from "@/components/site/Arrow";
import { sendEnquiry } from "@/lib/enquiry";
import { BUSINESS_KINDS, BUSINESS_OFTEN, BUSINESS_VOLUME, labelOf } from "@/lib/forms";

/*
 * "Get a quote": on the business page and in the quote drawer every page opens (site/QuickContact).
 * What a print job needs, as chips, then the contact details and a message. Saved to the admin's
 * Business leads and emailed to the shop (lib/enquiry.ts). `idPrefix` keeps the ids apart when
 * both are on one page.
 */
export function QuoteForm({ idPrefix = "qf" }: { idPrefix?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [labels, setLabels] = useState<string[]>([]);
  const [sent, setSent] = useState<string | null>(null);
  const started = useRef(0);
  const start = () => {
    if (!started.current) started.current = Date.now();
  };
  const toggle = (id: string) => setLabels((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const id = (name: string) => `${idPrefix}-${name}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const v = (k: string) => String(data.get(k) ?? "").trim();
    const errs: Record<string, string> = {};
    if (!v("name")) errs.name = "Tell us your name.";
    if (!EMAIL.test(v("email"))) errs.email = "We need your email to send the quote.";
    if (!v("company")) errs.company = "Which business is it for?";
    if (v("message").length < 2) errs.message = "Tell us about the labels: sizes, materials, how many versions.";
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    const res = await sendEnquiry(
      {
        kind: "business",
        name: v("name"),
        email: v("email"),
        phone: v("phone"),
        company: v("company"),
        labels,
        volume: v("volume") || undefined,
        often: v("often") || undefined,
        needed: v("needed"),
        message: v("message"),
        website: v(TRAP_FIELD),
        // how long since they started on the form, by their own clock (bots are quicker)
        elapsed: started.current ? Date.now() - started.current : 10_000,
        page: window.location.pathname,
      },
      {
      form: "Quote request",
      name: v("name"),
      email: v("email"),
      phone: v("phone"),
      company: v("company"),
      message: v("message"),
      details: {
        "What they are for": labels.map((l) => labelOf(BUSINESS_KINDS, l)).join(", "),
        "How many, per order": labelOf(BUSINESS_VOLUME, v("volume")),
        "How often": labelOf(BUSINESS_OFTEN, v("often")),
        "Needed by": v("needed"),
      },
      trap: { website: v(TRAP_FIELD), started: started.current },
      },
    );
    if (res.ok) {
      setSent(v("name").split(" ")[0]);
      setStatus("sent");
      return;
    }
    if (res.fields) setErrors(res.fields);
    setStatus(res.reason);
  }

  if (status === "sent")
    return (
      <div className="form-card quote-sent" role="status">
        <p className="quote-sent-title">Thanks{sent ? `, ${sent}` : ""}. We have it.</p>
        <p>We read every request ourselves and reply by email with a quote. In the meantime, the shop prices up to 100,000 labels on the spot.</p>
        <Link href="/labels" className="btn btn-primary">
          Shop labels
          <Arrow />
        </Link>
      </div>
    );

  const hint = "Sizes, materials, how many designs or versions, roll or sheets, anything special.";
  return (
    <form className="form-card quote-form" noValidate onSubmit={onSubmit} onFocus={start}>
      <fieldset className="quote-field">
        <legend className="field-label">
          What are they for? <span className="field-opt">(pick any)</span>
        </legend>
        <div className="opts opts-chips">
          {BUSINESS_KINDS.map((k) => (
            <label key={k.id} className="opt opt-chip" data-checked={labels.includes(k.id) || undefined}>
              <input type="checkbox" checked={labels.includes(k.id)} onChange={() => toggle(k.id)} />
              <span>{k.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="quote-two">
        <Field id={id("volume")} label="How many, per order" optional>
          <select id={id("volume")} name="volume" defaultValue="">
            <option value="">Not sure yet</option>
            {BUSINESS_VOLUME.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={id("often")} label="How often" optional>
          <select id={id("often")} name="often" defaultValue="">
            <option value="">Not sure yet</option>
            {BUSINESS_OFTEN.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="form-grid">
        <Field id={id("name")} label="Your name" error={errors.name}>
          <input id={id("name")} name="name" autoComplete="name" maxLength={120} aria-invalid={!!errors.name} aria-describedby={describedBy(id("name"), errors.name)} />
        </Field>
        <Field id={id("company")} label="Business" error={errors.company}>
          <input id={id("company")} name="company" autoComplete="organization" maxLength={160} aria-invalid={!!errors.company} aria-describedby={describedBy(id("company"), errors.company)} />
        </Field>
        <Field id={id("email")} label="Email" error={errors.email}>
          <input id={id("email")} name="email" type="email" autoComplete="email" inputMode="email" maxLength={200} aria-invalid={!!errors.email} aria-describedby={describedBy(id("email"), errors.email)} />
        </Field>
        <Field id={id("phone")} label="Phone or WhatsApp" optional>
          <input id={id("phone")} name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </Field>
        <Field id={id("needed")} label="Need them by" optional>
          <input id={id("needed")} name="needed" type="date" />
        </Field>
        <div className="form-wide">
          <Field id={id("message")} label="About the labels" error={errors.message} hint={hint}>
            <textarea
              id={id("message")}
              name="message"
              rows={5}
              maxLength={5000}
              aria-invalid={!!errors.message}
              aria-describedby={describedBy(id("message"), errors.message, hint)}
            />
          </Field>
        </div>
      </div>
      <Honeypot id={id("trap")} />
      <FormAlert status={status} />
      <div className="form-foot">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Get my quote"}
          <Arrow />
        </button>
        <p className="form-note">We reply by email with your quote.</p>
      </div>
    </form>
  );
}
