import { BulkBand } from "@/components/home/BulkBand";
import { Faq, LABELS_FAQ } from "@/components/home/Faq";
import { Materials } from "@/components/home/Materials";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Motion } from "@/components/site/Motion";
import { CategoryHero } from "@/components/store/CategoryHero";
import { ProductGrid } from "@/components/store/ProductGrid";
import { ProductShowcase } from "@/components/store/ProductShowcase";
import { QuickPrice } from "@/components/store/QuickPrice";
import { pageMeta } from "@/lib/meta";
import { LABEL_PRODUCTS } from "@/lib/products";
import { BRAND } from "@/lib/site";

export const metadata = pageMeta({
  title: `Custom product labels on rolls and sheets · ${BRAND}`,
  description: "Custom labels for food, drinks, candles, coffee and cosmetics. Any shape and size, waterproof BOPP, paper, kraft or metallic, on rolls or sheets. Bulk pricing from 500.",
  path: "/labels",
});

export default function LabelsPage() {
  return (
    <>
      <Header current="/labels" />
      <main id="main" className="store" data-motion-root>
        <Motion name="reveal" />
        <CategoryHero
          trail={[{ name: "Labels", href: "/labels" }]}
          title="Find the right label for your product."
          lede="Explore labels for food, drinks, candles, cosmetics, and more. Shop by product, material, or format to find what suits your packaging, with custom sizes and a choice of rolls or sheets."
          facts={["Free proof within 12 to 24 hours", "Ships within 2 to 4 business days after proof approval", "Bulk pricing starts at 500 labels"]}
          aside={<QuickPrice />}
        />
        <ProductShowcase id="lbl-product" title="By product." lede="Every label, on the product it's made for." products={LABEL_PRODUCTS.filter((p) => p.group === "product")} />
        <ProductGrid id="lbl-format" title="By format." products={LABEL_PRODUCTS.filter((p) => p.group === "format")} cols={4} />
        <BulkBand
          title="Bulk labels. Upfront pricing."
          lede="Order 500, 5,000, or 50,000 labels with bulk savings built into your price. Choose your label and quantity to see the cost online, with no setup fees or plate charges."
          perks={[
            ["Order directly online", "– Your price is on the page, so you can order when you’re ready."],
            ["Pay your way", "– Pay by card, or choose invoice payment for business orders over $500."],
            ["Approve before we print", "– Our team checks your artwork and sends a free proof for your approval."],
            ["Need a larger or specialised run?", "Request a quote for over 100,000 labels, custom materials, or multiple design versions."],
          ]}
        />
        <Materials />
        <Faq title="Got questions? We have all the answers!" items={LABELS_FAQ} lede="Need help? We’ve got you!" />
      </main>
      <Footer
        cta={{
          title: "Your next big run. Our bulk label prices.",
          text: "Choose your labels, enter your quantity, and see your price upfront. We’ll check your artwork and send a free proof before printing. Need over 100,000 labels or custom materials? Request a quote.",
        }}
      />
    </>
  );
}
