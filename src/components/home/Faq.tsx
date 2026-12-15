import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd, faqData } from "@/components/site/JsonLd";
import { SAMPLE_PACK } from "@/lib/products";
import { FaqBoard, type FaqItem } from "./FaqBoard";

/*
 * The questions people ask before an order, shown as an answer board (FaqBoard.tsx). Each page
 * has its own set, in the client's words (content document, 2026-11-23): the homepage, all labels,
 * all stickers, bulk & business, and How it works. Each answer may point to where to act on it.
 * Answers with no [[placeholders]] also go to search engines as FAQ data.
 */

// where an answer leads
const SIZE = { href: "/shop/custom-labels", link: "Type your size" };
const ROLLS = { href: "/shop/roll-labels", link: "Shop roll labels" };
const MATERIAL = { href: "/shop/custom-labels", link: "Choose a material" };
const DESIGN = { href: "/shop/custom-labels", link: "Start with “Design it for me”" };
const PRICES = { href: "/business", link: "See bulk prices" };
const BULK = { href: "/business", link: "Bulk & business" };
const INVOICE = { href: "/business#invoice", link: "Pay by invoice" };
const QUOTE = { href: "/business#quote", link: "Get a quote" };
const HOW = { href: "/how-it-works", link: "How it works" };
const SHIPPING = { href: "/shipping", link: "Shipping" };

export const HOME_FAQ: FaqItem[] = [
  {
    q: "1. How do I measure my packaging for a label?",
    a: "Measure the area where the label will sit, then cut a piece of paper to that size and test it on your packaging. Check curves, seams, and lids before entering the final width and height in inches.",
    ...SIZE,
  },
  {
    q: "2. Should I order roll labels or sheet labels?",
    a: "Sheets are convenient for small batches you label by hand. Rolls suit larger packing runs, dispensers and compatible applicators. If you use a machine, confirm its core size, roll diameter and unwind requirements before ordering.",
    ...ROLLS,
  },
  {
    q: "3. Which material should I choose?",
    a: "Paper works well for dry packaging. White and clear BOPP suit packaging exposed to moisture or splashes. Kraft provides a natural brown surface, while metallic materials add a reflective finish. Tell us about your packaging if you need help choosing.",
    ...MATERIAL,
  },
  {
    q: "4. Can I order a custom shape or size?",
    a: "Yes. Choose your shape and enter the dimensions you need. Label sizes range from 0.75 to 12 inches. Your proof will show the dimensions and cut line for you to review before printing.",
    ...SIZE,
  },
  {
    q: "5. What artwork files do you accept, and can you help with design?",
    a: "We accept PDF, AI, EPS, SVG, PNG, JPG, TIF, and PSD files. Send the original artwork or the highest-quality version available. If you need help creating custom labels for business, select “Design it for me” and share your logo, wording, and ideas.",
    ...DESIGN,
  },
  {
    q: "6. Will I receive a proof before printing?",
    a: "Yes. We check your artwork and send a free digital proof within 12–24 hours. Review spelling, product information, dimensions, and layout before approving. A digital proof shows the design and cut line; printed colours and special finishes can look different from your screen.",
    ...HOW,
  },
  {
    q: "7. How much will my order cost?",
    a: "Your price depends on the size, material, finish, format and quantity. It updates on the product page as you choose your options. Bulk pricing starts at 500 labels, with no setup fees or plate charges.",
    ...PRICES,
  },
  {
    q: "8. Can I pay by invoice?",
    a: "Business orders over $500 can select “Pay by invoice” at checkout. Enter your billing details and a PO number if needed. Printing begins once payment is received and your proof is approved.",
    ...INVOICE,
  },
  {
    q: "9. Custom labels Canada: Where are orders printed, and when do they ship?",
    a: "We provide custom label printing Canada businesses can order online, with production in Bolton, Ontario. Orders typically ship within 2–4 business days after proof approval and payment. Canadian shipping is free on orders over $100, and transit time is additional.",
    ...SHIPPING,
  },
  {
    q: "10. Custom labels USA: Can US businesses place an order?",
    a: "Yes. US businesses can order through our website. Contact us before ordering if you need delivery details, have a firm deadline, or want a quote for a larger order.",
    href: "/contact",
    link: "Contact us",
  },
];

export const LABELS_FAQ: FaqItem[] = [
  {
    q: "How do I choose the right label size?",
    a: "Measure the area where your label will sit, using width and height in inches. For round labels, measure the diameter. Cut a paper sample and place it on your packaging to check the fit before ordering. Custom sizes range from 0.75 to 12 inches.",
    ...SIZE,
  },
  {
    q: "Should I choose rolls or sheets?",
    a: "Sheets are easy to store and convenient for small batches you label by hand. Rolls suit larger packing runs and can be used with dispensers or applicators. If you use a machine, share its roll requirements so we can confirm the core size and unwind direction.",
    ...ROLLS,
  },
  {
    q: "Which material suits my packaging?",
    a: "Choose waterproof BOPP for products exposed to splashes, white paper for dry packaging, or kraft for a natural brown finish. Clear BOPP lets your packaging show through, while metallic silver and gold add shine. Tell us about your container and how it will be used if you need help choosing.",
    ...MATERIAL,
  },
  {
    q: "Can you design my labels for me?",
    a: "Yes. Choose “Design it for me” and share your logo, label wording, and any examples you like. Our designers will prepare artwork for you to review and approve before printing.",
    ...DESIGN,
  },
  {
    q: "What determines the price of my labels?",
    a: "Your price depends on the size, material, finish, format, and quantity you select. Pricing updates on the product page as you choose your options. Bulk savings start at 500 labels, with no setup fees or plate charges.",
    ...PRICES,
  },
  {
    q: "Can you handle large business orders?",
    a: "Yes. You can order bulk quantities directly online, and business orders over $500 can be paid by invoice. For more than 100,000 labels, custom materials, or multiple design versions, request a quote so we can price your requirements.",
    ...BULK,
  },
  {
    q: "Which artwork file types do you accept?",
    a: "We accept PDF, AI, EPS, SVG, PNG, JPG, TIF, and PSD files. Upload your artwork when ordering or send it later. Our team checks the file and contacts you if anything needs adjusting.",
    ...HOW,
  },
  {
    q: "Will I see a proof before my labels are printed?",
    a: "Yes. You’ll receive a free digital proof within 12 to 24 hours for you to check the artwork, layout, and text. Request any changes you need, then approve the proof so we can start printing.",
    ...HOW,
  },
  {
    q: "How quickly will my order ship?",
    a: "We print and ship your labels within 2 to 4 business days after proof approval. Next-day production is also available. Delivery time depends on your location and shipping service.",
    ...HOW,
  },
  {
    q: "Do you offer free shipping?",
    a: "Yes. Shipping is free within Canada on orders over $100.",
    ...SHIPPING,
  },
];

export const STICKERS_FAQ: FaqItem[] = [
  {
    q: "How do I choose the right sticker size?",
    a: "Measure the space where you’ll place your sticker, then enter the width and height in inches. For circles, use the diameter. A paper cutout helps you check the size in place. Custom sizes range from 1 to 24 inches.",
    href: "/shop/vinyl-stickers",
    link: "Type your size",
  },
  {
    q: "Can you cut stickers around my design?",
    a: "Yes. Choose custom die-cut stickers to follow the outline of your artwork, or select a circle, square, or rounded rectangle. Your digital proof will show the proposed cut line for you to review.",
  },
  {
    q: "Which sticker material should I choose?",
    a: "Vinyl works well for everyday branding and giveaways. Clear lets the surface show through, while kraft paper gives dry packaging a natural brown finish. Choose holographic for shifting rainbow colour, glitter for sparkle, or silver and gold for a metallic look.",
  },
  {
    q: "Are your stickers waterproof?",
    a: "Water resistance depends on the material and finish. Choose vinyl for items likely to get splashed, and keep kraft paper stickers for dry, indoor use. For outdoor exposure, frequent washing, or other demanding conditions, ask our team which option suits your project.",
  },
  {
    q: "What’s the smallest quantity I can order?",
    a: "Orders start at 10 stickers. You can also choose a set pack of 50 custom stickers or 250 vinyl stickers, with each sticker measuring 3 inches on its longest side.",
  },
  {
    q: "Can you help me design my stickers?",
    a: "Yes. Select “Design it for me” and share your idea, wording, logo, and any references you like. Have artwork ready? Upload a PDF, AI, EPS, SVG, PNG, JPG, TIF, or PSD file. You can also send your file after ordering.",
    href: "/shop/vinyl-stickers",
    link: "Start with “Design it for me”",
  },
  {
    q: "Will I see my stickers before you print them?",
    a: "You’ll receive a free digital proof showing your artwork, dimensions, and cut line. Check the spelling, layout, and border, then request adjustments or approve it for production. Printed colours and special finishes can look different from a screen preview.",
    ...HOW,
  },
  {
    q: "How is the price calculated, and do you offer bulk pricing?",
    a: "Your price depends on the size, material, finish, and quantity you choose. It updates on the product page as you select your options. For a larger order, check the bulk pricing for your chosen sticker.",
  },
  {
    q: "How quickly will my stickers ship?",
    a: "Your order is printed and shipped within 2 to 4 business days after proof approval. Delivery time depends on your location and shipping service. If you’re working towards an event or launch date, ask about next-day production.",
    ...HOW,
  },
  // only while the sample pack is on sale (SAMPLE_KIT_ON in lib/site.ts)
  ...(SAMPLE_PACK
    ? [
        {
          q: "Can I see the materials before ordering custom stickers?",
          a: "Yes. Our sample pack includes 15 printed examples of label materials and sticker finishes. Compare their appearance and feel in person to help choose for your project.",
          href: `/shop/${SAMPLE_PACK.slug}`,
          link: "Sample pack",
        },
      ]
    : []),
];

export const BUSINESS_FAQ: FaqItem[] = [
  {
    q: "What is the minimum quantity for bulk labels?",
    a: "Bulk pricing starts at 500 labels. Choose your label, select “Bulk 500+” and enter your quantity to see the price. You can order up to 100,000 labels online.",
    href: "#packs",
    link: "See bulk prices",
  },
  {
    q: "Do I need a quote before ordering?",
    a: "You can order directly online for standard quantities and materials. Contact us for a quote if you need more than 100,000 labels, specialist materials, multiple design versions or scheduled deliveries.",
    ...QUOTE,
  },
  {
    q: "How is the price calculated?",
    a: "Your price depends on the label size, material, finish, format and quantity. The price updates as you choose your options, and larger quantities reduce the cost per label. There are no setup or plate fees.",
  },
  {
    q: "Should I choose roll labels or sheet labels?",
    a: "Roll labels suit larger packing runs and can be used with compatible dispensers or applicators. Sheet labels are convenient for storage and applying by hand. If you use a machine, share its roll specifications before ordering.",
    ...ROLLS,
  },
  {
    q: "Which material is right for my products?",
    a: "Choose BOPP for products exposed to moisture or splashes, paper for dry packaging, kraft for a natural brown look, or metallic silver and gold for a reflective finish. Tell us about your packaging and how it will be used if you need help choosing.",
    ...MATERIAL,
  },
  {
    q: "Can I include different designs in one bulk order?",
    a: "If you need several designs, flavours or product versions, send us the artwork and quantity required for each. We’ll confirm the pricing and how to place your order.",
    ...QUOTE,
  },
  {
    q: "Can you help if my artwork isn’t ready?",
    a: "Yes. Choose “Design it for me” and share your logo, wording, and ideas. You can also place your order and send your artwork later. Production begins once your proof is approved and payment is received.",
    ...DESIGN,
  },
  {
    q: "Will I see a proof before printing?",
    a: "Yes. We check your artwork and send a free digital proof within 12–24 hours. Review the wording, dimensions, layout, and cut line, then request any changes before approving it. Nothing prints without your approval.",
    ...HOW,
  },
  {
    q: "Can my business pay by invoice?",
    a: "Business orders of $500 or more can select “Pay by invoice” at checkout. Add your billing details and a PO number if needed. We email an invoice due within 14 days, and printing begins after payment and proof approval.",
    href: "#invoice",
    link: "Pay by invoice",
  },
  {
    q: "How long does a bulk order take?",
    a: "Orders typically ship within 2–4 business days of proof approval and payment. Delivery time is additional and depends on your location. For larger or custom orders, we’ll confirm the production schedule with your quote.",
    ...HOW,
  },
];

export const HOW_FAQ: FaqItem[] = [
  {
    q: "How do I choose the right size?",
    a: "Measure the area where your label or sticker will go, then enter the width and height in inches. For circles, enter the diameter. A paper cutout can help you check the fit before ordering. Labels are available from 0.75 to 12 inches, and stickers from 1 to 24 inches.",
    ...SIZE,
  },
  {
    q: "Should I choose roll labels or sheet labels?",
    a: "Roll labels suit larger packing runs and compatible dispensers or applicators. Sheets are convenient for storage and applying labels by hand. If you use a labelling machine, share its roll requirements before ordering.",
    ...ROLLS,
  },
  {
    q: "Which material should I choose?",
    a: "Start with where and how you’ll use it. BOPP labels suit packaging exposed to moisture, while paper and kraft suit dry applications. For stickers, choose vinyl for everyday use or explore clear, holographic, glitter and metallic options for a different look. Ask us if you need help deciding.",
    ...MATERIAL,
  },
  {
    q: "Can you help me create a design?",
    a: "Yes. Choose “Design it for me” and share your logo, wording and ideas. We’ll prepare a design for you to review before printing.",
    ...DESIGN,
  },
  {
    q: "Which artwork files can I upload?",
    a: "We accept PDF, AI, EPS, SVG, PNG, JPG, TIF and PSD files. Send the original design file or the highest-quality version you have. Our team checks it and lets you know if anything needs attention.",
  },
  {
    q: "Can I order before my artwork is ready?",
    a: "Yes. Place your order and send your artwork afterward. We’ll prepare your proof once we have your file or design instructions. Printing begins after proof approval and payment.",
  },
  {
    q: "How is my price calculated?",
    a: "Your price depends on the product, size, material, finish and quantity, plus roll or sheet format where applicable. It updates as you choose your options, so you can check the cost before paying.",
    ...PRICES,
  },
  {
    q: "What happens when I receive my proof?",
    a: "Check the wording, dimensions, layout and cut line carefully. Request changes or approve it when everything looks right. Your digital proof is free, and nothing prints without your approval. Printed colours and special finishes can look different from a screen preview.",
  },
  {
    q: "Can I order labels in bulk?",
    a: "Yes. Bulk label pricing starts at 500, with quantities up to 100,000 available online. For larger quantities, specialist materials or multiple design versions, contact us for a custom quote.",
    ...BULK,
  },
  {
    q: "When will my order ship?",
    a: "Orders typically ship within 2–4 business days after proof approval and payment. Shipping transit time is additional and depends on your location. If you have a deadline, contact us before ordering to check what’s possible.",
    ...SHIPPING,
  },
];

const ASK_US = (
  <>
    Still stuck? <Link href="/contact">Ask us</Link> and a person answers.
  </>
);

export function Faq({ title = "Questions, answered.", items, lede = ASK_US }: { title?: string; items: FaqItem[]; lede?: ReactNode }) {
  const data = faqData(items);
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="fq-head">
        <h2 id="faq-title" className="display sec-title" data-reveal>
          {title}
        </h2>
        {lede != null && <p className="fq-lede">{lede}</p>}
      </div>
      <FaqBoard items={items} />
      {data && <JsonLd data={data} />}
    </section>
  );
}
