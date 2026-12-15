import type { Metadata } from "next";
import Link from "next/link";
import { BulkSlider } from "@/components/fx/BulkSlider";
import { MaterialLab } from "@/components/fx/MaterialLab";
import { Hero } from "@/components/hero/Hero";
import { Faq, HOME_FAQ } from "@/components/home/Faq";
import { FormatCards } from "@/components/home/FormatCards";
import { ProcessSteps } from "@/components/home/ProcessSteps";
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
import { LABEL_PRODUCTS, STICKER_MATERIALS } from "@/lib/products";
import { BASE_URL, BRAND, CONTACT } from "@/lib/site";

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

// nine cards fill three rows of three; "All labels" has the rest
const byProduct = LABEL_PRODUCTS.filter((p) => p.group === "product").slice(0, 9);
const byFormat = LABEL_PRODUCTS.filter((p) => p.group === "format");

// the home page is the canonical "/" (the layout sets none, so pages kept out of search don't point here)
export const metadata: Metadata = {
  alternates: { canonical: "/" },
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
              We’ve got a variety of labels for your product!
            </h2>
            <Link href="/labels" className="text-link">
              All labels
              <Arrow />
            </Link>
          </div>
          <ul className="grid-cards grid-cards-3">
            {byProduct.map((p) => (
              <li key={p.slug}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        </section>

        <FormatCards products={byFormat} />

        <MaterialLab />
        <BulkSlider />
        <ProcessSteps />
        <StickerCards products={STICKER_MATERIALS} />

        <TrustStrip className="trust-home" />
        <Reviews />
        <Faq title="You have questions? We have the answers!" items={HOME_FAQ} />
      </main>
      <Footer
        cta={{
          title: "Let’s put your brand on it",
          text: "Choose your label size and upload your artwork, or let us design it for you. You’ll get a free proof to approve before we print. Bulk pricing applies to orders of 500 labels or more.",
        }}
      />
      <JsonLd data={ORGANIZATION} />
    </>
  );
}
