import type { Metadata } from "next";
import Link from "next/link";
import { BulkSlider } from "@/components/fx/BulkSlider";
import { MaterialLab } from "@/components/fx/MaterialLab";
import { Seam } from "@/components/fx/Seam";
import { Hero } from "@/components/hero/Hero";
import { Faq, HOME_FAQ } from "@/components/home/Faq";
import { FormatCards } from "@/components/home/FormatCards";
import { ProcessSteps } from "@/components/home/ProcessSteps";
import { Snow } from "@/components/home/Snow";
import { StickerCards } from "@/components/home/StickerCards";
import { TapeMarquee } from "@/components/home/TapeMarquee";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Arrow } from "@/components/site/Arrow";
import { JsonLd } from "@/components/site/JsonLd";
import { Motion } from "@/components/site/Motion";
import { Reviews } from "@/components/site/Reviews";
import { TrustStrip } from "@/components/site/Trust";
import { ProductCard } from "@/components/store/ProductCard";
import { QuickPrice } from "@/components/store/QuickPrice";
import { pageMeta } from "@/lib/meta";
import { LABEL_PRODUCTS, STICKER_MATERIALS, productBySlug } from "@/lib/products";
import { BASE_URL, BRAND, CHRISTMAS, CONTACT } from "@/lib/site";

// the footer's address, in parts: "12545 Coleraine Dr, Unit 9, Caledon, ON L7E 3B5"
const addressParts = CONTACT.address.match(/^(.+), ([^,]+), ([A-Z]{2}) ([A-Z]\d[A-Z] ?\d[A-Z]\d)$/);

// who we are, for search engines (only details the client has filled in)
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND,
  url: BASE_URL,
  logo: `${BASE_URL}/brand/label-bros-logo.png`,
  description: "Custom product labels on rolls and sheets for food, drinks, candles and cosmetics, and custom stickers. Bulk pricing for business. Printed in Canada.",
  areaServed: ["CA", "US"],
  ...(CONTACT.email ? { email: CONTACT.email } : {}),
  // international form, which search engines read without guessing the country
  ...(CONTACT.whatsapp ? { telephone: CONTACT.whatsapp.trim().replace(/\s+/g, "-") } : CONTACT.phone ? { telephone: CONTACT.phone } : {}),
  ...(addressParts
    ? {
        address: {
          "@type": "PostalAddress",
          streetAddress: addressParts[1],
          addressLocality: addressParts[2],
          addressRegion: addressParts[3],
          postalCode: addressParts[4],
          addressCountry: "CA",
        },
      }
    : {}),
};

const PRODUCT_CARDS = [
  { slug: "food-labels", name: "Custom food labels", tagline: "Labels for jars, pouches, boxes and other food packaging, with paper and film options." },
  { slug: "beverage-labels", name: "Beverage labels", tagline: "Printed product labels for cold brew, juice and other drinks, sized to suit your containers." },
  { slug: "bottle-labels", name: "Bottle labels", tagline: "Waterproof product labels for bottles exposed to splashes, condensation and everyday handling." },
  { slug: "coffee-labels", name: "Coffee & tea labels", tagline: "Product packaging labels for coffee bags, tea pouches and tins, with space for blends, origins and brewing details." },
  { slug: "candle-labels", name: "Custom candle labels", tagline: "Give your jars, tins and candle boxes a consistent look across scents and collections." },
  { slug: "cosmetic-labels", name: "Custom cosmetic labels", tagline: "Labels for skincare jars, bottles and tubes, with materials and finishes to match your range." },
  { slug: "wine-beer-labels", name: "Wine & beer labels", tagline: "Labels for wine, beer, cider and spirits, sized to suit your bottles and cans." },
  { slug: "supplement-labels", name: "Supplement labels", tagline: "Labels for vitamin bottles, tubs and pouches, with space for product details and directions." },
  { slug: "bakery-labels", name: "Bakery & sweets labels", tagline: "Labels for cake boxes, cookie bags and sweet treats, including branding and packaging seals." },
];
const byProduct = PRODUCT_CARDS.flatMap(({ slug, name, tagline }) => {
  const p = productBySlug(slug);
  return p ? [{ ...p, name, tagline }] : [];
});
const byFormat = LABEL_PRODUCTS.filter((p) => p.group === "format");

// the home page is the canonical "/" (the layout sets none, so pages kept out of search don't point here)
export const metadata: Metadata = {
  ...pageMeta({
    title: "Custom Labels Canada & USA | Label Bros",
    description: "Order custom printed labels for products and packaging. Choose your size, shape and material, see pricing online, and approve a free digital proof.",
    path: "/",
  }),
  verification: { google: "ddCdJKbnJlrUMT53CsF7w6FS560kbRNjUfB7tENLmnE" },
};

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="store home" data-motion-root>
        <Motion name="reveal" />
        <Motion name="magnet" />
        <Hero />
        <div className="qp-wrap">
          <QuickPrice />
        </div>
        <TapeMarquee />

        <section className="shelf-sec" aria-labelledby="by-product-title">
          <div className="sec-head">
            <h2 id="by-product-title" className="display sec-title" data-reveal>
              FIND THE RIGHT LABEL FOR YOUR PRODUCT
            </h2>
            <div className="sec-side">
              <p className="sec-lede">Explore <strong>product labels</strong> for food, drinks, candles, cosmetics and more. Our <strong>custom product labels</strong> give you room for your branding, product details and finishing touches, with materials suited to your packaging.</p>
              <p className="sec-lede">Choose a category to start creating your <strong>custom printed labels</strong>.</p>
              <Link href="/labels" className="text-link">
                View all labels
                <Arrow />
              </Link>
            </div>
          </div>
          <ul className="grid-cards grid-cards-3">
            {byProduct.map((p) => (
              <li key={p.slug}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        </section>

        <Seam kind="roll" />
        <FormatCards products={byFormat} />

        <MaterialLab />
        <BulkSlider
          title="MORE LABELS. LOWER COST PER LABEL."
          lede="Order bulk custom labels for your next production run or packaging restock. Bulk pricing starts at 500, with quantities up to 100,000 available online."
        >
          <p className="bs-lede">Our <strong>custom label printing services</strong> include upfront pricing with no setup fees or plate charges. Business orders over $500 can be paid by invoice. For larger quantities, multiple designs, or specialist materials, request a quote.</p>
          <div className="mt-3 flex flex-wrap gap-x-5">
            <Link href="/business" className="text-link">
              See bulk pricing
              <Arrow />
            </Link>
            <Link href="/business#quote" className="text-link">
              Request a quote
              <Arrow />
            </Link>
          </div>
        </BulkSlider>
        <ProcessSteps />
        <Seam kind="cut" />
        <StickerCards products={STICKER_MATERIALS} />

        <TrustStrip className="trust-home" />
        <Reviews />
        <Faq title="You have questions? We have the answers!" items={HOME_FAQ} />
      </main>
      <Footer
        cta={{
          title: "LET’S PUT YOUR BRAND ON IT",
          text: "Create custom labels in the size, shape and material your packaging needs. See your price online, send your artwork and approve your free proof before we print.",
          links: [
            { href: "/labels", label: "Shop labels" },
            { href: "/business#quote", label: "Get a quote" },
          ],
        }}
      />
      {CHRISTMAS && <Snow />}
      <JsonLd data={ORGANIZATION} />
    </>
  );
}
