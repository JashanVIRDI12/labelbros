/*
 * `pnpm test:e2e`: the shop's payments end to end, in a real browser against the Stripe sandbox.
 * Needs the site running (`pnpm dev`) and `pnpm stripe:listen` in another terminal, and a TEST
 * Stripe key in .env.local (it refuses a live one). It places real test orders, named "E2E Test"
 * with @example.com emails:
 *   1. a card order through the cart and Stripe Checkout (test card 4242), paid on the thank-you page
 *   2. order tracking shows it paid
 *   3. a $1 part refund leaves the job where it is; refunding the rest marks it refunded
 *   4. a business order of $500+ asks for an invoice; a made-up order number is "not found"
 * Usage: pnpm test:e2e [http://localhost:3000]
 */
import { chromium } from "playwright";
import { loadSettings } from "./payment-env.mjs";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const KEY = (loadSettings().STRIPE_SECRET_KEY ?? "").trim();
if (!/^[sr]k_test_/.test(KEY)) {
  console.error("Needs a Stripe TEST key in .env.local (sk_test_… or rk_test_…). Never run this against live payments.");
  process.exit(1);
}

let failed = 0;
const check = (ok, what, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}${detail ? `: ${detail}` : ""}`);
};
const stripe = async (path, body) => {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: body ? new URLSearchParams(body) : undefined,
  });
  return res.json();
};
const track = async (ref, email) => {
  const res = await fetch(`${BASE}/api/track`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref, email }) });
  return (await res.json()).order ?? null;
};
// webhooks arrive within seconds: ask again until the answer changes (tracking allows 12 asks
// per 10 minutes, so a few spaced-out tries)
const until = async (probe, ok) => {
  for (let i = 0; i < 7; i++) {
    const v = await probe();
    if (ok(v)) return v;
    await new Promise((r) => setTimeout(r, 3000));
  }
  return probe();
};

async function addToCart(page, qty) {
  await page.goto(`${BASE}/shop/custom-labels`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.getByRole("button", { name: /^Add to cart$/ }).first().click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("lb-cart-v2") || "[]").length > 0, null, { timeout: 15_000 });
  if (qty)
    await page.evaluate((q) => {
      const lines = JSON.parse(localStorage.getItem("lb-cart-v2"));
      lines[0].qty = q;
      lines[0].artwork = "later";
      localStorage.setItem("lb-cart-v2", JSON.stringify(lines));
    }, qty);
  await page.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
}

const browser = await chromium.launch();
let page;
try {
  const reach = await fetch(BASE).catch(() => null);
  if (!reach?.ok) throw new Error(`The site isn't running at ${BASE}: start it with pnpm dev`);

  // 1. a card order
  const email = `e2e-${Date.now()}@example.com`;
  page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" })).newPage();
  await addToCart(page);
  await page.fill("#co-name", "E2E Test");
  await page.fill("#co-email", email);
  await page.fill("#co-phone", "416 555 0199");
  await page.locator(".cart-paybtn").click();
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 60_000 });
  const form = page.frameLocator('iframe[src*="elements-inner"]').first();
  await form.locator("#payment-numberInput").waitFor({ timeout: 90_000 });
  const fill = async (sel, v) => {
    const el = form.locator(sel).first();
    if ((await el.isVisible().catch(() => false)) && (await el.isEditable().catch(() => false)) && !(await el.inputValue().catch(() => ""))) await el.fill(v);
  };
  await fill("#shippingAddress-nameInput", "E2E Test");
  await fill("#shippingAddress-addressLine1Input", "100 Queen St W");
  await page.keyboard.press("Escape");
  await fill("#shippingAddress-localityInput", "Toronto");
  const province = form.locator("#shippingAddress-administrativeAreaInput");
  if (await province.isVisible().catch(() => false)) await province.selectOption("ON");
  await fill("#shippingAddress-postalCodeInput", "M5H 2N2");
  await fill("#shippingAddress-phoneInput", "4165550199");
  await form.locator("#payment-numberInput").fill("4242424242424242");
  await form.locator("#payment-expiryInput").fill("12 / 34");
  await form.locator("#payment-cvcInput").fill("123");
  const optIn = form.locator("#payment-linkOptInInput");
  if ((await optIn.isVisible().catch(() => false)) && (await optIn.isChecked().catch(() => false))) await optIn.uncheck().catch(() => {});
  await form.locator('[data-testid="payment-form-submit-button"], button[name="payment-form-submit-button"]').first().click();
  await page.waitForURL(/\/order\/thanks/, { timeout: 90_000 });
  await page.locator("h1").first().waitFor();
  const url = new URL(page.url());
  const ref = url.searchParams.get("ref");
  const stamp = (await page.locator(".sent-stamp").first().innerText().catch(() => "")).trim();
  check(/paid/i.test(stamp), "card order paid", ref ?? "no order number");

  // 2. tracking
  const placed = await until(() => track(ref, email), (o) => o?.step === 0);
  check(placed?.step === 0 && !placed.state, "tracking shows it placed and paid");

  // 3. refunds (made in Stripe, reported by the webhook)
  const session = await stripe(`checkout/sessions/${url.searchParams.get("session_id")}`);
  await stripe("refunds", { payment_intent: session.payment_intent, amount: "100" });
  await new Promise((r) => setTimeout(r, 4000));
  const part = await track(ref, email);
  check(part?.step === 0 && !part.state, "a part refund leaves the job in production");
  await stripe("refunds", { payment_intent: session.payment_intent });
  const all = await until(() => track(ref, email), (o) => o?.state === "refunded");
  check(all?.state === "refunded", "a full refund marks the order refunded", all?.state === "refunded" ? "" : "is pnpm stripe:listen running?");

  // 4. pay by invoice
  await addToCart(page, 5000);
  await page.locator("label.pay-opt", { hasText: "Pay by invoice" }).click();
  await page.fill("#co-name", "E2E Test");
  await page.fill("#co-email", email);
  await page.fill("#co-phone", "416 555 0199");
  await page.fill("#co-company", "E2E Test Co.");
  await page.fill("#co-line1", "100 Queen St W");
  await page.fill("#co-city", "Toronto");
  await page.fill("#co-state", "ON");
  await page.fill("#co-postal", "M5H 2N2");
  await page.locator(".cart-paybtn").click();
  await page.waitForURL(/\/order\/requested/, { timeout: 60_000 });
  const invRef = new URL(page.url()).searchParams.get("ref");
  // the page streams in: wait for the order number itself
  const shown = await page.locator("main.ty").getByText(invRef ?? "-").first().waitFor({ timeout: 30_000 }).then(() => true, () => false);
  check(Boolean(invRef) && shown, "invoice request saved and confirmed", invRef ?? "");
  await page.goto(`${BASE}/order/requested?ref=LB-AAAAAA`);
  check(/couldn.t find/i.test(await page.locator("h1").first().innerText()), "a made-up order number is not confirmed");
} catch (err) {
  failed++;
  console.log("FAIL ", err instanceof Error ? err.message.split("\n")[0] : err);
  // what the page looked like when it stopped (Stripe's page is sometimes just slow: run it again)
  await page?.screenshot({ path: "test-results/e2e-failure.png", fullPage: true }).then(() => console.log("      screenshot: test-results/e2e-failure.png"), () => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} check(s) failed.` : "All payment checks passed.");
process.exitCode = failed ? 1 : 0;
