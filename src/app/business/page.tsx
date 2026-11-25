import Link from "next/link";
import { BulkBand } from "@/components/home/BulkBand";
import { BUSINESS_FAQ, Faq } from "@/components/home/Faq";
import { BULK_STEPS, Steps } from "@/components/home/Steps";
import { Arrow } from "@/components/site/Arrow";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Motion } from "@/components/site/Motion";
import { BulkPacks } from "@/components/store/BulkPacks";
import { CategoryHero } from "@/components/store/CategoryHero";
import { ProductGrid } from "@/components/store/ProductGrid";
import { QuoteForm } from "@/components/store/QuoteForm";
import { pageMeta } from "@/lib/meta";
import { BULK_FROM, MAX_QTY } from "@/lib/options";
import { LABEL_PRODUCTS } from "@/lib/products";
import { BRAND } from "@/lib/site";

export const metadata = pageMeta({
  title: `Bulk labels for business · ${BRAND}`,
  description: `Bulk custom labels from ${BULK_FROM} to ${MAX_QTY.toLocaleString("en-CA")}, bought straight from the shop at bulk prices. Pay by card or invoice. Free proof on every design.`,
  path: "/business",
});

export default function BusinessPage() {
  return (
    <>
      <Header current="/business" />
      <main id="main" className="store biz" data-motion-root>
        <Motion name="reveal" />
        <CategoryHero
          trail={[{ name: "Bulk & business", href: "/business" }]}
          title="Bulk labels. Ready for business."
          lede="Keep your next production run covered with 500 to 100,000 custom labels. See your bulk price online and order when you’re ready. Pay by card, or by invoice on orders over $500."
          facts={["No setup or plate fees", "Free proof before printing", "Lower cost per label as quantities increase"]}
          aside={
            <div className="biz-ask">
              <p className="biz-ask-title">Place your bulk order</p>
              <ol className="biz-ask-list">
                <li>Choose the label that suits your product.</li>
                <li>Select “Bulk 500+” and enter your quantity.</li>
                <li>Upload your artwork and check out. We’ll send a proof for approval before printing.</li>
              </ol>
              <a href="#packs" className="btn btn-primary">
                See bulk prices
                <Arrow />
              </a>
            </div>
          }
        />

        <section className="shelf-sec" id="packs" aria-labelledby="packs-title">
          <div className="sec-head">
            <h2 id="packs-title" className="display sec-title" data-reveal>
              Pick your starting point.
            </h2>
            <p className="sec-lede">Explore popular label options with prices upfront. Choose one, adjust the size, material, and quantity to suit your business, then add your artwork and order.</p>
          </div>
          <BulkPacks />
        </section>

        <BulkBand
          title="More labels. Lower cost per label."
          lede="Ordering for your next production run or stocking up on packaging? Choose 500 to 100,000 labels and see your price online. Larger quantities bring down the cost per label, with no setup or plate fees."
          perks={[
            ["See your price upfront.", "Choose your size, material, and quantity to get your price before ordering."],
            ["Flexible payment options.", "Pay by card, or by invoice on business orders over $500."],
            ["Approve before we print.", "We check your artwork and send a free digital proof for your approval."],
            ["Need a custom order?", "Contact us for quantities over 100,000, specialist materials, or multiple design versions."],
          ]}
        />

        <ProductGrid id="biz-all" title="Every label is available in bulk" lede="Choose any label below and select “Bulk 500+” on the product page. Set your quantity to see your price." products={LABEL_PRODUCTS} />

        <section className="invoice" id="invoice" aria-labelledby="invoice-title">
          <div className="invoice-copy">
            <h2 id="invoice-title" className="display sec-title" data-reveal>
              Pay by invoice.
            </h2>
            <p className="sec-lede">For business orders of $500 or more, select “Pay by invoice” at checkout. Enter your billing details and add a PO number if your business uses one.</p>
            <Link href="/cart" className="text-link">
              Go to your cart
              <Arrow />
            </Link>
          </div>
          <ol className="invoice-steps">
            <li>
              <b>Place your order.</b> Submit your order and artwork. No payment is taken at checkout.
            </li>
            <li>
              <b>Receive your proof and invoice.</b> We check your artwork and email your digital proof, along with a Stripe invoice due within 14 days.
            </li>
            <li>
              <b>Approve and pay.</b> Review your proof and pay your invoice online. Printing begins once we have your approval and payment.
            </li>
          </ol>
        </section>

        <Steps title="Your bulk order, step by step." steps={BULK_STEPS} />

        <section className="quote" id="quote" aria-labelledby="quote-title">
          <div className="quote-copy">
            <h2 id="quote-title" className="display sec-title" data-reveal>
              Have a larger or more complex order?
            </h2>
            <p className="sec-lede">Need over 100,000 labels, multiple designs, a specific material or scheduled deliveries? Send us your requirements. Our team will review the details and email you a custom quote.</p>
            <ul className="quote-points">
              <li>A quote tailored to your order</li>
              <li>A free proof for each design</li>
              <li>Payment by card or invoice</li>
            </ul>
          </div>
          <QuoteForm />
        </section>

        <Faq items={BUSINESS_FAQ} />
      </main>
      <Footer
        cta={{
          title: "Stock up on labels. Get more for your budget.",
          text: "Choose your labels and quantity to see your bulk price online. Need multiple designs, special materials or more than 100,000 labels? Get a quote today.",
        }}
      />
    </>
  );
}
