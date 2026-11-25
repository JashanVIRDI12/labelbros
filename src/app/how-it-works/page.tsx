import Link from "next/link";
import "../order-process.css";
import { Faq, HOW_FAQ } from "@/components/home/Faq";
import { HOW_STEPS } from "@/components/home/Steps";
import { StepStack } from "@/components/home/StepStack";
import { Arrow } from "@/components/site/Arrow";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Motion } from "@/components/site/Motion";
import { CategoryHero } from "@/components/store/CategoryHero";
import { pageMeta } from "@/lib/meta";
import { BRAND } from "@/lib/site";

export const metadata = pageMeta({
  title: `How ordering works · ${BRAND}`,
  description: "Pick your label, type your size, upload your artwork or let us design it, approve a free proof, and we print and ship. Every file is checked by hand.",
  path: "/how-it-works",
});

const CHECKS = [
  { t: "Size and layout", b: "We check that your artwork matches the dimensions and shape you ordered, without stretching or cropping important details." },
  { t: "Image quality", b: "We check whether photos, logos, and graphics have enough detail to print clearly at your chosen size." },
  { t: "Text and barcodes", b: "We check text size and barcode placement for potential readability issues. You’ll need to confirm spelling, product information, and barcode accuracy." },
  { t: "Cut lines and margins", b: "We check the cut line, background bleed, and spacing to keep important text and graphics safely inside the edges." },
];

export default function HowPage() {
  return (
    <>
      <Header current="/how-it-works" />
      <main id="main" className="store" data-motion-root>
        <Motion name="reveal" />
        <CategoryHero
          trail={[{ name: "How it works", href: "/how-it-works" }]}
          title="How to order your labels & stickers."
          lede="Choose your product, size, and quantity to see your price. Upload your artwork or let us help with the design, then approve your free proof. We’ll take care of printing and shipping."
          facts={["Free proof within 12–24 hours", "Every file checked before printing", "Ships in 2–4 business days after approval and payment"]}
        />
        <StepStack title="Here’s the process" more={false} steps={HOW_STEPS} />

        <section className="checks" aria-labelledby="checks-title">
          <div className="sec-head">
            <h2 id="checks-title" className="display sec-title" data-reveal>
              What we check before printing.
            </h2>
            <p className="sec-lede">Our team reviews every file for print quality and flags anything that needs attention. You’ll receive a digital proof to review, and we won’t print anything until you approve it.</p>
          </div>
          <ul className="checks-list">
            {CHECKS.map((c) => (
              <li key={c.t}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <b>{c.t}</b>
                <span>{c.b}</span>
              </li>
            ))}
          </ul>
          <div className="checks-cta">
            <Link href="/labels" className="btn btn-primary">
              Shop labels
              <Arrow />
            </Link>
            <Link href="/business" className="btn btn-ghost">
              Bulk pricing
            </Link>
          </div>
        </section>

        <Faq title="You got questions? We’ve got answers." items={HOW_FAQ} />
      </main>
      <Footer
        cta={{
          title: "Ready to order your labels & stickers?",
          text: "Choose your product and see your price online. Have your design ready, or need a hand? We’ll help you get it ready for print, with a free proof for your approval.",
        }}
      />
    </>
  );
}
