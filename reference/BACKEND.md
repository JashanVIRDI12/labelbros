# Backend: orders, payments, messages and the admin

The site takes payments with Stripe, saves every order, quote and message in a Postgres database, emails the shop about each one, and gives the shop a password-protected back office at `/admin`. It runs on Vercel or on a cPanel host (GoDaddy) unchanged.

Until a part is set up, the site says so plainly ("We can't take orders or messages from the site yet") instead of failing, and `/admin` shows a checklist of what is still missing.

## Prices and currencies

Prices follow Sticker Bros and are kept in **US dollars**. One formula prices every label and sticker, in `src/lib/pricing.ts` (2026-11-11):

    price each (USD) = 1.215 × (quantity ÷ 50) ^ −0.438 × (size ÷ 3) × material
    size = √(width × height) in inches for labels (the longest side for die-cut, circle and square stickers)
    material = 1 for white/clear BOPP, paper, kraft and vinyl; 1.128 for metallic silver, holographic, glitter

It gives Sticker Bros' 50 × 3 in = $60.75 exactly; double the quantity and each costs about 26% less. No setup or plate fees.

- **Shipping to Canada:** prices shown and charged in **CAD** (USD × `CAD_PER_USD`, now 1.38). Free shipping over $100 CAD; under it, shipping by distance and weight (step 4 below).
- **Shipping anywhere else:** prices shown and charged in **USD**, exactly Sticker Bros' amounts.

The site picks the currency from the visitor's location (Vercel and Cloudflare send it), checked again on every page so a wrong first guess doesn't stick. When the location isn't known, prices are in USD (so on a cPanel host without Cloudflare, and on localhost, everyone starts in USD). A **Shipping to: Canada · CAD / Elsewhere · USD** switch in the footer and the cart changes it everywhere, and that choice is kept for a year whatever the location (`src/lib/currency-cookie.ts`). The server works the price out again in the chosen currency, and Stripe Checkout only accepts Canadian addresses for CAD orders and non-Canadian addresses for USD orders.

Checkout disables Stripe Adaptive Pricing explicitly, so an Indian browser does not introduce
an INR conversion option to a CAD order. Deploy this setting to the host as well as testing it
locally. Existing converted Checkout Sessions keep their original settings: return to the cart
and create a new checkout after deploying. The Stripe Dashboard's Adaptive Pricing setting can
also be switched off separately in each sandbox and in live mode.

To match Sticker Bros exactly, add their listed sticker prices to `LISTED_USD` in `src/lib/pricing.ts` (`"material|size|quantity": price`). Listed prices are used as they are; anything not listed comes from the formula. Update `CAD_PER_USD` in `src/lib/facts.ts` when the exchange rate moves.

## What happens

| Visitor does | What the backend does |
| --- | --- |
| Adds labels or stickers to the cart (any size, material, quantity; their file, "Design it for me" or "Send it later") and presses **Pay** on `/cart` | Saves one order with every line and its artwork (up to 4 MB in all), works every price out again on the server, sends them to Stripe Checkout. When Stripe says it's paid: **Paid: check artwork**, emails the shop (artwork attached) and the customer. |
| Chooses **Pay by invoice** on `/cart` (orders of $500 or more) with their business, billing address and PO number | Saves the order as **Invoice requested** (nothing charged) and emails the shop. From the admin you check the artwork, send the proof and press **Send Stripe invoice**: Stripe emails the invoice (due in 14 days by default, shipping added by you). When it's paid, the order is marked paid. |
| Gets a proof | From the job page you upload the proof (PNG, JPG or PDF). The customer gets a private link (`/proof/…`) to **Approve and print** or **Ask for changes**; their answer moves the order and emails the shop. Without email set up, copy the link from the job page. |
| Sends the **quote** form on `/business` (over 100,000, many versions, custom materials) or the **contact** form | Saves it, emails the shop with Reply-To set to the customer. |
| Sends the **contact** form or the **business** form (on `/business`) | Saves it, emails the shop with Reply-To set to the customer. |
| Leaves Stripe without paying | Back on the page with "nothing was charged". After 2 hours the order is marked **Checkout abandoned**. |
| Pays by a bank debit that clears days later (if one is switched on in Stripe) | The order waits as **Awaiting payment** with "payment processing" in its history. When the money arrives it is paid as above; if the bank refuses it, the order is marked **Payment failed** and the shop is emailed. |

Refunds are made in the Stripe dashboard. Refund all of it and the order is marked **Refunded**; refund part of it (the shipping, a credit) and the amount is written in the order's history with a **Part refunded** flag, and the job stays where it is. The overview's money counts what was kept.

If a customer disputes a payment with their bank (a chargeback), the order gets a **Disputed** flag, its history says why and by when to answer, and the shop is emailed. Answer it in the Stripe dashboard before that date. When it closes, the history says whether it was won or lost.

Invoices: a failed invoice payment is noted and emailed to the shop. An invoice voided in the Stripe dashboard is taken off its order, which goes back to **Invoice requested** so a new one can be sent from the admin. "Send Stripe invoice" sends one invoice per order, even if pressed twice, and if Stripe stops halfway nothing half-made is left behind.

## Setting it up (about 30 minutes)

### 1. Database (Neon, free)

1. Sign up at neon.tech, create a project (region near the host, e.g. AWS us-west-2 or Canada if offered).
2. Copy the **pooled** connection string. That is `DATABASE_URL` (it ends in `?sslmode=require`).
3. The tables are created on first use. To create them ahead of time: `DATABASE_URL=... pnpm db:setup`.

**Pick the region next to where the site runs**, not next to you: every query is a trip to the database and back. Vercel runs in Washington DC by default, so Neon's US East (N. Virginia) is right for it (about 1–2 ms a trip). For a GoDaddy server, pick the region nearest that server. Testing from far away is slower (about 0.25 s a trip from South Asia to US East) but customers never feel that: the server and database talk to each other, not the visitor's computer. The app keeps connections open for 5 minutes and sends each query in one trip.

Any Postgres works (Supabase, the host's own). GoDaddy cPanel usually offers MySQL, not Postgres, which is why an outside Postgres is used: it works from both hosts.

### 2. Stripe

For local development, put your test key in `.env.local`, start `pnpm dev`, then run
`pnpm stripe:listen` in a second terminal. The listener forwards the payment events below to
`http://localhost:3000/api/stripe/webhook` and saves its matching signing secret without printing it.
Keep the listener running while testing. For a different port, use `pnpm stripe:listen http://localhost:3001`.
(It never saves a localhost address as `NEXT_PUBLIC_SITE_URL`, and the site ignores one anyway, so
a build made on this computer can't link to localhost.)

`pnpm test:e2e` (with `pnpm dev` and `pnpm stripe:listen` running) places test orders in a real
browser against the Stripe sandbox: a card payment, a part and a full refund, and an invoice
request. It refuses to run with a live key. `pnpm test` runs the quick checks (prices, the
catalogue, uploads, rate limits, admin sessions) with no server.

Run `pnpm payments:check` to verify the database, Stripe key, webhook configuration, shipping,
tax settings and SMTP authentication. It does not send emails or change Stripe settings.
Use `pnpm payments:check --live` before launch; it requires a live key, public HTTPS site URL,
activated payments/payouts and the public webhook rather than the local CLI signing secret.
The local listener deliberately accepts only test keys and local URLs.

Shipping charges, the real sending mailbox, business identity and tax registrations must come
from the shop. Do not fill these with sample charges or invented business details.

1. dashboard.stripe.com: finish the account (business details, Canadian bank account). Stay in **Test mode** until you've tried an order.
2. Developers > API keys: copy the **Secret key** → `STRIPE_SECRET_KEY`.
3. Developers > Webhooks > Add endpoint: `https://YOUR-DOMAIN/api/stripe/webhook`, **API version `2026-10-28.endive`** (the version the code is pinned to), with these 11 events (the list lives in `src/server/stripe-events.ts`):
   - `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`
   - `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed`
   - `invoice.paid`, `invoice.payment_failed`, `invoice.voided`, `invoice.marked_uncollectible`

   Copy its **Signing secret** → `STRIPE_WEBHOOK_SECRET`. For live mode, use a **restricted key** (`rk_live_…`) as `STRIPE_SECRET_KEY` rather than the full secret key, with write access to Checkout Sessions, Customers, Invoices and Invoice items, and read access to Invoice payments, Shipping rates, Tax settings, Tax registrations, Webhook endpoints and the Account; on Vercel mark it **Sensitive**.
4. **Shipping** (2026-11-25): priced by the site, by distance from Caledon and by weight, in `src/lib/shipping.ts`; no Stripe shipping rates are needed. The cart asks for the **postal code** (Canadian orders under $100 CAD; $100 and more ship free) or the **country** (USD orders), shows the price and total before payment, and Stripe charges exactly that as the order's only shipping option. Zones by the postal code's first letter: Southern Ontario (L, M, N), Ontario and Quebec (K, P, G, H, J), Atlantic and Western Canada (A, B, C, E, R, S, T, V), the territories (X, Y); then the United States and the rest of the world. Weight comes from each line's size, quantity and material. The prices are starting estimates from Canada Post's small-business guide (Sept 2026) plus fuel surcharge and packing: change them in that one file. USD orders are locked at Stripe to the country chosen; a Canadian order whose Stripe address is in another zone than the postal code given gets a "shipping zone differs" note in its history (and "check shipping" in the shop's email) with the difference to collect or refund. Limit where USD orders ship with `SHIP_COUNTRIES_USD` (e.g. `US`).
5. **Sales tax** (decide, with your accountant): Stripe Tax is already set up (head office Bolton, ON). Add the GST/HST registration (Tax > Registrations > Canada, the normal GST/HST regime, your business number's RT account), then set `STRIPE_AUTOMATIC_TAX=true` on the host and redeploy. Checkout then adds 13% HST in Ontario, 14% in Nova Scotia, 15% in NB, NL and PEI, 5% GST elsewhere, on the goods and the shipping. Stripe charges about 0.5% per order where you're registered. Without it, prices are charged with no tax added.
6. Settings > Customer emails: turn on receipts for successful payments.
7. Going live: switch to Live mode, repeat steps 2 and 3 with the live keys.

### 3. Email

Any mailbox that offers SMTP works:

| Mailbox | SMTP_HOST | SMTP_PORT |
| --- | --- | --- |
| cPanel email on your domain | `mail.YOUR-DOMAIN` (see cPanel > Email Accounts > Connect Devices) | 465 |
| GoDaddy Microsoft 365 email | `smtp.office365.com` | 587 |
| Google Workspace | `smtp.gmail.com` (with an app password) | 465 |
| Resend / Postmark (best delivery) | as their SMTP page says | 465 |

Set `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (e.g. `Label Bros <hello@labelbros.ca>`) and `SHOP_INBOX` (where new orders go). Add SPF and DKIM records for the domain so the emails don't land in spam.

### 3b. Email from the forms: EmailJS

The quote form (the "Get a quote" button on every page, and the business page) and the contact form go first to the site's own server (`/api/messages`): checked there, rate limited, and kept in the admin (**Business leads** and **Messages**). Once SMTP (step 3) is set up the server emails the shop itself. Until then, or if the server can't be reached, the email goes through [EmailJS](https://www.emailjs.com) from the browser, so every message reaches the shop exactly once (`src/lib/enquiry.ts`).

**Protect the EmailJS key (5 minutes):** EmailJS keys are public by design, so in the EmailJS dashboard > Account > Security, add your domain to the allowed origins and switch on its reCAPTCHA option. Without that, anyone could send email through your account.

1. Sign up at emailjs.com (the free plan sends 200 emails a month).
2. **Email Services** > Add New Service: connect the mailbox that should receive the requests (Gmail, Outlook, or SMTP). Copy its **Service ID**.
3. **Email Templates** > Create New Template. In **Settings**: To Email = the shop's inbox, From Name = `{{from_name}} via Label Bros`, Reply To = `{{reply_to}}`. Subject: `{{form_name}} from {{from_name}}`. Content:

   ```
   {{form_name}}

   Name: {{from_name}}
   Email: {{reply_to}}
   Phone or WhatsApp: {{phone}}
   Business: {{company}}

   {{details}}

   Message:
   {{message}}

   Sent from {{page}} on {{sent_at}}
   ```

   Save, and copy the **Template ID**.
4. **Account** > General: copy the **Public Key**. Under Security, add the site's domain to the allowed origins so no other site can use the key.
5. Set `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` and `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` (in `.env.local`, and in the host's settings), then rebuild. Until all three are set the forms say they can't send yet.

The WhatsApp button under "Get a quote" opens a chat with `CONTACT.whatsapp` in `src/lib/site.ts` (the number with its country code). Until it is set the button shows `[[WHATSAPP NUMBER]]`.

**Online payment on, the only way to order (2026-11-25).** `PAY_ONLINE` in `src/lib/site.ts` is `true` and `ORDER_ON_WHATSAPP` is `false`: the cart has one button, "Pay $…", to Stripe Checkout, and the server treats every order as a card payment (a WhatsApp order sent to it by hand is refused the same way). Set `ORDER_ON_WHATSAPP` to `true` to offer "Order on WhatsApp" beside it again. Checkout redirects to Stripe's own page, so it needs only the server keys above (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`); no publishable key (`pk_…`) is used anywhere. If the secret key is missing on the host, checkout answers that the shop can't take orders from the site yet.

**Messaging customers.** Each order's admin page has **Message the customer**: Order confirmed, Proof ready (with the private proof link), Now printing and Shipped, each with a WhatsApp button (wa.me, the customer's number with its country code) and an Email button, which open the shop's own WhatsApp or mail app with the message typed out. Nothing sends by itself. The automatic emails (payment received, proof ready) need the SMTP settings in step 3.

**To go back to WhatsApp-only ordering**, set `PAY_ONLINE` to `false`. Checkout then charges nothing: the order is saved as "Confirm on WhatsApp" (first column of the admin board; the shop emailed, or EmailJS as the fallback), and the cart shows "Our payment gateway will be integrated soon" with a button that opens WhatsApp with the whole order typed out (`src/lib/order-message.ts`). Confirm it with the customer, take payment, then press the order's next step ("Paid") and carry on as usual. "Pay by invoice" at checkout is off too (`INVOICE_ON`). The site says "For now, we take orders on WhatsApp only" (wording in `ORDERING`, `src/lib/site.ts`). The trust strip, footer card marks, cart drawer and the terms, privacy and refunds pages follow the same switch.

### 4. Admin password

On any computer with the project: `pnpm admin:password`. It asks for a password (12+ characters, a few random words is good) and prints `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`. Paste both into the host's settings. Changing the password signs everyone out.

### 5. The rest

`NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN` (links in emails, the sitemap and canonical links; it is built into the site, so set it before building, and rebuild when it changes). All settings are listed in `.env.example`.

- `BEHIND_CLOUDFLARE=true` only if a cPanel site sits behind Cloudflare: rate limits then use Cloudflare's visitor address. Leave it unset otherwise (on Vercel it is not needed).
- `DATABASE_LIMIT_MB`: the database plan's storage (default 512, Neon's free plan). Artwork and proofs are kept in the database; the admin's Setup box warns when it is 80% full: then upgrade the plan and raise this number.

### 6. Search and analytics (SEO plan, phase 1, 2026-12-03)

- **Search Console:** the verification tag (`google-site-verification`) is in the home page's `<head>` (`src/app/page.tsx`). Don't change its content.
- **One address:** `www.labelbros.ca` answers with a 301 to the same page on `labelbros.ca` (`next.config.ts`, built from `BASE_URL`); Vercel sends HTTP to HTTPS with a 308. `http://www.` takes those two steps, as on every Vercel site. Canonical links, the sitemap and structured data all use `https://labelbros.ca`.
- **Sitemap** (`/sitemap.xml`, `src/app/sitemap.ts`): every public page with its `lastmod`. Products come from the catalogue, dated by their `updated` field; the other pages are dated in `sitemap.ts`. When a page changes in substance, set its date to the day the change goes live. Pages kept out of search (cart, orders, proofs, unsubscribe, admin) are never listed, and `robots.txt` blocks `/admin`, `/api/`, `/order/`, `/cart` and `/proof/` (private order and proof links).
- **Google Tag Manager and GA4:** the client's container `GTM-5X4PMP9G` is the default in `lib/site.ts` (2026-12-13); `NEXT_PUBLIC_GTM_ID` on Vercel overrides it, and `""` switches Google off. Public pages load the container once interactive, the Content-Security-Policy allows Google's GTM, preview-mode and GA4 addresses, and the privacy page names Google Analytics and its `_ga` cookie. Set up GA4 inside GTM (a Google tag with the `G-…` measurement ID, firing on all pages); GA4's enhanced measurement counts the in-page navigation. The container never loads on `/admin`, `/proof`, `/order` or `/unsubscribe` (their addresses carry order numbers and tokens). A tag for another service (ads, pixels) needs its addresses added to the CSP in `next.config.ts`. The site sends `Cross-Origin-Opener-Policy: same-origin`, so if Tag Assistant's preview can't connect to the site, use the Tag Assistant Companion browser extension.

## Deploying

**Vercel.** Import the repo, add the environment variables, deploy. Nothing else.

**Any host's public_html, no Node.js (plain files):** `SITE_URL=https://YOUR-DOMAIN pnpm build:public-html` makes `public_html/` and `public_html.zip` (with an `.htaccess` for HTTPS, security headers, old-address redirects and the 404 page). In cPanel > File Manager, upload the zip to your home folder and Extract: it fills `public_html`. This version has no server, so the back office, saved orders, proofs, order tracking and Stripe are left out; checkout (always WhatsApp-only here: the build switches `PAY_ONLINE` off), the quote, contact and sign-up forms send through EmailJS, and orders continue on WhatsApp. labelbros.ca was served this way on 2026-11-25; to take card payments, move it to Vercel or a cPanel Node.js app (below). Rebuild and upload again after any change.

**GoDaddy cPanel** (a plan with *Setup Node.js App*; HTTPS must be on, the admin sign-in needs it):

1. On your computer: `pnpm install && NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN pnpm build`. This makes `.next/standalone` (the address is built in, so name the real domain here).
2. Copy `public` into `.next/standalone/public` and `.next/static` into `.next/standalone/.next/static`.
3. Upload the contents of `.next/standalone` to the app folder (e.g. `~/labelbros`).
4. cPanel > Setup Node.js App > Create: Node 22, application root `labelbros`, startup file `server.js`, add the environment variables, Start.
5. If the host limits database connections, set `DATABASE_POOL_MAX=3`.

## Using the back office

`https://YOUR-DOMAIN/admin`, sign in with the shop password.

Sections down the side (across the top on a phone), each with a yellow count of what is waiting:

- **Overview:** money paid this month (CAD and USD apart), proofs to send, jobs in production, new enquiries, the production line stage by stage, paid orders over the last 30 days, "Needs you" and the latest activity.
- **Production · Orders:** a board with one column per stage (Invoice requested → Check artwork → Proof sent → Approved → Printing → Shipped). Each job is a ticket with its items, due date (red when late), customer, amount and flags (We design it, Bulk, Invoice to send / sent / paid, Changes asked); the longest-waiting job is on top, and the button along its bottom goes to the next step (Send proof and Send invoice open the job page). **List** shows every order with a filter per status.
- **Production · Sample kits:** paid kits to pack, with the sticker size.
- **Sales · Quotes, Business leads, Messages:** each a list with filters (New, Replied...). Leads show the label types, quantity and how often.
- **Everything / search:** the search box at the top finds anything by name, email, business or `LB-` number.
- **A job's page:** a stepper showing where it is, with "Mark as …" for the next step (or any status from the menu); the items (with Bulk and We design it flags) and their notes; **Pay by invoice** (billing address, PO number, Send Stripe invoice, and the invoice once sent); **Proofs** (every version with the customer's answer, and the form to send a new one); artwork to download; private shop notes; the customer (Reply by email opens your mail app with the order number in the subject); payment and the shipping address, with a link to the receipt and refunds in Stripe; and the history of every change.
- The **Setup** box at the bottom of the side shows which settings are still missing.

## Security, in short

- Card details never reach this server (Stripe Checkout).
- Prices are always worked out on the server; the browser's price is ignored.
- Stripe's webhook is checked against its signing secret, and each event is handled once (a failure answers 500 so Stripe sends it again). Emails go after the reply, so a slow mail server never holds up Stripe.
- Forms: checked on the server (lengths, types, emails, no line breaks in names), same-site only, a hidden bot field and a too-fast check, rate limits per visitor and site-wide (kept in the database, so they hold on Vercel too).
- Uploads: only the artwork file types, up to 4 MB, and each file must really be its type (its first bytes are checked, so a renamed program is refused); stored in the database and only ever served to the signed-in shop as a download.
- A Content-Security-Policy on every page: scripts, styles and images from the site itself only; the one outside service is EmailJS.
- Rate limits use an address the host sets (Vercel's, Cloudflare's with `BEHIND_CLOUDFLARE`, or the server proxy's), never one a visitor can fake.
- A dropped database connection is retried once on a fresh one (checkout, the webhook, tracking, the forms).
- Admin: scrypt password hash, constant-time checks, 5 tries per 15 minutes, signed http-only cookie (8 hours, SameSite strict), checked by the proxy and again by every page and action. Never indexed.
- Visitor IPs are stored only as a keyed hash. Customers get an email only after paying (an open form that emails any address could be used for spam).
- Security headers on every page (no framing, no sniffing, HSTS, permissions policy).

## Where the code is

| | |
| --- | --- |
| `src/server/` | settings (`env.ts`), database and tables (`db.ts`, `schema.ts`), the inbox (`inbox.ts`), Stripe (`stripe.ts`, `checkout.ts`, what each webhook event does in `webhooks.ts`, the events in `stripe-events.ts`), email (`mail.ts`), admin sign-in (`auth.ts`, `session-token.ts`), guards (`security.ts`), form checks and server prices (`validate.ts`) |
| `src/app/api/` | `checkout` (cart: card or invoice), `messages`, `track`, `subscribe`, `stripe/webhook` |
| `src/app/proof/` | the customer's proof page and its answers |
| `src/app/admin/` | the back office; `src/proxy.ts` guards it |
| `src/app/order/` | the page after paying (`thanks`) and after an invoice request (`requested`) |
| `src/lib/api.ts`, `src/lib/forms.ts` | the browser side of the forms, and the form choices shared with the server |
