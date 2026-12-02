import type { Metadata } from "next";
import { PolicyPage, type PolicySection } from "@/components/policy/PolicyPage";
import { pageMeta } from "@/lib/meta";
import { ANALYTICS_ON, BRAND, PAY_ONLINE, contactOr } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: `Privacy policy · ${BRAND}`,
  description:
    "What Label Bros collects when you order or write to us, why, who helps us handle it, how long we keep it, and how to see, fix or delete it. Written for Canadian privacy law (PIPEDA).",
  path: "/privacy",
});

// with Google Analytics on (GTM_ID in lib/site.ts) the policy names it and its cookie
const NO_ADS = ANALYTICS_ON ? "We don't use advertising cookies." : "We don't use advertising or tracking cookies.";

const SECTIONS: PolicySection[] = [
  {
    id: "who",
    title: "Who we are",
    blocks: [
      `${BRAND} (${contactOr("legalName")}) prints custom stickers and labels. This policy explains how we handle personal information, following Canada's Personal Information Protection and Electronic Documents Act (PIPEDA).`,
      `Our privacy officer is responsible for it and answers every question about your information: ${contactOr("privacyOfficer")}, ${contactOr("email")}, ${contactOr("address")}.`,
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    blocks: [
      [
        PAY_ONLINE
          ? "**When you order:** your name, email, phone number and shipping address. Stripe collects these on its checkout page and passes them to us."
          : "**When you order:** your name, email and phone number at checkout, and your shipping address when we confirm your order.",
        "**On WhatsApp:** if you message us there, the chat and your WhatsApp number.",
        "**Your order:** the products, sizes and finishes you chose, your artwork files and any notes.",
        "**When you write to us:** what you send through the contact and business forms.",
        "**If you sign up for our emails:** your email address, the words you agreed to, and when.",
        "**To keep the site safe:** a scrambled (hashed) form of your IP address, used to stop spam and abuse. We never store the address itself.",
        ...(ANALYTICS_ON
          ? ["**How you use the site:** the pages you visit, your device and browser, and roughly where you are (the city), counted by Google Analytics. We don't send it your name, email or order."]
          : []),
      ],
      PAY_ONLINE
        ? "**Payments:** cards, Apple Pay, Google Pay and Link are handled by Stripe on its own secure page. We never see or store your full card number."
        : "**Payments:** nothing is charged on this site while our online payment is being set up. We never ask for your full card number in a chat or by email.",
    ],
  },
  {
    id: "why",
    title: "Why we use it",
    blocks: [
      [
        "To make your order, send your proof, and call you if your design needs changes.",
        "To ship your order and tell you where it is.",
        "To answer your messages.",
        "To keep the records that tax law requires.",
        "To keep the site secure and stop fraud.",
        ...(ANALYTICS_ON ? ["To see which pages help you and fix the ones that don't."] : []),
        "To send you news and offers, only if you said yes.",
      ],
      "We only use your information for the reason you gave it to us, or one you'd reasonably expect.",
    ],
  },
  {
    id: "consent",
    title: "Your consent",
    blocks: [
      "When you order or write to us, you agree to us using your information for that purpose. Marketing emails need your express consent (Canada's anti-spam law, CASL), and every one has an unsubscribe link.",
      "You can withdraw your consent at any time. We then stop, except for records the law makes us keep, such as tax records.",
    ],
  },
  {
    id: "share",
    title: "Who helps us",
    blocks: [
      "We don't sell or rent your information. We share it only with the companies that help us run the shop, and only what each one needs:",
      [
        "**Stripe:** payments and fraud checks.",
        "**WhatsApp (Meta):** carries the chats you start with us.",
        "**Vercel:** hosts this website.",
        ...(ANALYTICS_ON ? ["**Google (Analytics and Tag Manager):** counts visits to the site."] : []),
        "**Neon:** our order database.",
        "**[[EMAIL PROVIDER]]:** sends our emails.",
        "**[[CANADA CARRIERS]], UPS and FedEx:** deliver your order.",
      ],
      "Some of these companies store information outside Canada, mostly in the United States, where the courts and authorities there may be able to access it. We choose providers who protect it to a standard comparable to Canadian law.",
    ],
  },
  {
    id: "keep",
    title: "How long we keep it",
    blocks: [
      [
        "**Orders and payments:** as long as Canadian tax law requires (generally six years).",
        "**Artwork files:** [[ARTWORK RETENTION, e.g. 2 years]] after your order, so reorders are easy. Ask and we delete them sooner.",
        "**Messages:** [[MESSAGE RETENTION, e.g. 2 years]].",
        "**Email sign-ups:** until you unsubscribe. We keep a record that you did, so we never email you again by mistake.",
        "**Security records:** two days, then deleted.",
      ],
    ],
  },
  {
    id: "cookies",
    title: "Cookies and your browser",
    blocks: [
      [
        "**lb_cur:** remembers whether you see prices in Canadian or US dollars, for a year.",
        "**Your cart:** saved in your own browser, so it survives a reload. It stays on your device until you check out.",
        "**Our team's sign-in:** a cookie for the back office only.",
        ...(ANALYTICS_ON
          ? ["**Google Analytics (_ga):** tells one visit from the next, for up to two years. Block it in your browser's settings or with [Google's opt-out add-on](https://tools.google.com/dlpage/gaoptout)."]
          : []),
      ],
      PAY_ONLINE
        ? `${NO_ADS} Stripe's checkout page sets its own cookies to process payments safely; see [Stripe's privacy policy](https://stripe.com/privacy).`
        : NO_ADS,
    ],
  },
  {
    id: "rights",
    title: "See, fix or delete your information",
    blocks: [
      `Ask our privacy officer (${contactOr("email")}) for a copy of what we hold about you, to correct it, or to delete it. We answer within 30 days. If we have to keep something, for example a tax record, we tell you what and why.`,
    ],
  },
  {
    id: "safe",
    title: "How we protect it",
    blocks: [
      [
        "Encrypted connections (HTTPS) on every page.",
        ...(PAY_ONLINE ? ["Payments on Stripe's own secure page."] : []),
        "A password-protected back office that only our team can open; artwork files can only be downloaded there.",
      ],
      "If a breach of our safeguards creates a real risk of significant harm to you, we tell you and the Office of the Privacy Commissioner of Canada, as the law requires.",
    ],
  },
  {
    id: "concerns",
    title: "Concerns",
    blocks: [
      "Talk to us first and we'll do our best to fix it. If you're not satisfied, you can complain to the [Office of the Privacy Commissioner of Canada](https://www.priv.gc.ca).",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    blocks: ["When we change this policy we update the date at the top. If a change matters to how we use your information, we say so on the site."],
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage
      path="/privacy"
      name="Privacy"
      lines={["Your info,", "kept tight."]}
      lede="What we collect when you order or write to us, why, who helps us handle it, and how to see, fix or delete it. In plain English."
      facts={["Canadian privacy law (PIPEDA)", "We never see your card number", ANALYTICS_ON ? "No advertising cookies" : "No ad or tracking cookies"]}
      sections={SECTIONS}
    />
  );
}
