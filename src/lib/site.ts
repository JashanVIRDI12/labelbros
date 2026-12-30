/*
 * The site's public address, for structured data and canonical links. Set NEXT_PUBLIC_SITE_URL
 * when the domain is known; until then anything that needs an absolute URL is left out.
 */
export const SITE_URL = publicUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** The address as set, unless it is this computer's (a local test): that is never the public site. */
export function publicUrl(value: string | undefined) {
  const url = (value ?? "").trim().replace(/\/$/, "");
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(url) ? "" : url;
}
export const BRAND = "Label Bros";

/**
 * The address canonical links, the sitemap and share cards are built on: NEXT_PUBLIC_SITE_URL
 * when set, else the shop's domain (labelbros.ca, 2026-11-25), whichever host serves the build.
 */
export const BASE_URL = SITE_URL || "https://labelbros.ca";

/**
 * Christmas dress (client, 2026-12-04, "for now"): holiday stickers on the homepage's sticker table
 * (hero/engine/christmas.ts), a Santa hat on the logo (site/Logo.tsx) and snow falling in front of
 * the homepage (home/Snow.tsx, 2026-12-27). Turn off in January.
 */
export const CHRISTMAS = true;
// The regular logo is back; the homepage holiday effects remain independent.
export const CHRISTMAS_LOGO = false;

/*
 * Google Tag Manager (SEO plan, phase 1, 2026-12-03; the client's container GTM-5X4PMP9G since
 * 2026-12-13). Public pages load the container, Google Analytics 4 is set up inside it, and the
 * privacy page names Google Analytics and its cookies. NEXT_PUBLIC_GTM_ID on the host overrides the
 * ID; set it to "" to switch Google off (no Google scripts, and the privacy page says there are no
 * tracking cookies).
 */
const gtm = (process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-5X4PMP9G").trim().toUpperCase();
export const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/.test(gtm) ? gtm : "";
export const ANALYTICS_ON = GTM_ID !== "";

/*
 * How to reach Label Bros. While a value is empty the site shows a visible [[PLACEHOLDER]] in its
 * place (client, 2026-11-09: the contact page, policies and trust strip name them); fill them in
 * here and every page follows.
 */
export const CONTACT = {
  legalName: "", // the registered business name, e.g. "Label Bros Printing Inc."
  email: "info@deegeegraphics.com", // the shop's public inbox (the same as deegeegraphics.com's, 2026-11-25)
  phone: "647 549 7017", // as it should be written
  address: "12545 Coleraine Dr, Unit 9, Caledon, ON L7E 3B5", // street, city, province and postal code
  city: "Bolton", // where the stickers are printed (the "Printed in Canada" mark)
  province: "Ontario", // whose laws the terms follow (where the shop is)
  hours: "Monday to Saturday, 9 am to 5 pm Eastern",
  privacyOfficer: "", // the person who answers privacy questions (PIPEDA)
  whatsapp: "+1 647 549 7017", // the WhatsApp number with its country code (the same as deegeegraphics.com's)
};

const PH: Record<keyof typeof CONTACT, string> = {
  legalName: "LEGAL BUSINESS NAME",
  email: "EMAIL",
  phone: "PHONE",
  address: "ADDRESS",
  city: "CITY",
  province: "PROVINCE",
  hours: "BUSINESS HOURS",
  privacyOfficer: "PRIVACY OFFICER NAME",
  whatsapp: "WHATSAPP NUMBER",
};
/** A contact detail, or its [[PLACEHOLDER]] while it is still empty (render it with <Ph>). */
export const contactOr = (k: keyof typeof CONTACT) => CONTACT[k] || `[[${PH[k]}]]`;

/** A WhatsApp chat with the shop, the first message already typed; null until the number is set. */
export function whatsappLink(text = "Hi Label Bros, I'd like a quote for labels.") {
  const digits = CONTACT.whatsapp.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}

/*
 * Online payment (Stripe Checkout) is on (2026-11-25, Stripe account verified): the cart takes
 * payment through Stripe ("Order on WhatsApp" beside it only with ORDER_ON_WHATSAPP). It needs
 * STRIPE_SECRET_KEY on the server (a live key on the host), or it answers "offline". Set this to
 * false to go back to WhatsApp-only ordering: checkout then saves the order without charging and
 * hands it to WhatsApp.
 */
export const PAY_ONLINE: boolean = true;

/*
 * With online payment on, also offer "Order on WhatsApp" at checkout (nothing charged, the order
 * confirmed in a chat). Off since 2026-11-25: customers pay online only. While PAY_ONLINE is off,
 * WhatsApp is the way to order whatever this says.
 */
export const ORDER_ON_WHATSAPP: boolean = false;
/** Whether checkout can hand an order to WhatsApp: always without online payment, else by choice. */
export const CHAT_ORDERS = !PAY_ONLINE || ORDER_ON_WHATSAPP;

/*
 * What the site says while PAY_ONLINE is false (2026-11-25: the gateway is being set up and goes
 * live within a week, then the cart offers both "Pay now" and "Order on WhatsApp"). Used by the
 * cart, the order screen, the top bar, the trust strip, the cart drawer and the terms.
 */
export const ORDERING = {
  only: "For now, we take orders on WhatsApp only.",
  soon: "Our payment gateway is being set up: within a week you can pay online here, or keep ordering on WhatsApp.",
  bar: "Orders on WhatsApp for now · online payment within a week",
};

/* "Pay by invoice" at checkout (business orders over INVOICE_MIN) is off (2026-11-25). The back office keeps its invoices. */
export const INVOICE_ON: boolean = false;

/*
 * The sample kit is switched off for now (client, 2026-11-09): its section, buttons and links are
 * hidden and its checkout is closed. Set this to true to bring it all back.
 */
export const SAMPLE_KIT_ON = false;

/*
 * A hidden $1 product for testing a real card payment end to end (2026-11-26): /shop/test-payment.
 * It ships nothing (no shipping charge; Stripe still adds HST), shows on no menu, shop page or
 * sitemap, and is kept out of search. Set this to false once the payment test is done.
 */
export const TEST_PRODUCT_ON = true;
