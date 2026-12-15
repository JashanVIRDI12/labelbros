import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/home/Faq";
import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { Arrow } from "@/components/site/Arrow";

export const COFFEE_SLUG = "coffee-labels";
export const COFFEE_BULK_PANEL = "bulk-calculator";
export const COFFEE_CTA_LINKS = [
  { href: "#customize-order", label: "Order coffee labels" },
  { href: "/business#quote", label: "Get a quote" },
];

function CopyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children}
      <Arrow />
    </Link>
  );
}

export function CoffeeIntro({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="pdp-coffee-intro">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <ul>
        <li>Custom sizes from 0.75 to 12 inches</li>
        <li>Six material options</li>
        <li>Rolls or sheets</li>
      </ul>
      <div className="pdp-coffee-links">
        <CopyLink href="#customize-order">Start your order</CopyLink>
        <CopyLink href="/contact">Get design help</CopyLink>
      </div>
    </div>
  );
}

function CopySection({ headingId, title, children }: { headingId: string; title: string; children: ReactNode }) {
  return (
    <section className="pdp-coffee-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="display sec-title" data-reveal>{title}</h2>
      <div className="pdp-story-copy">{children}</div>
    </section>
  );
}

export function CoffeeDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-coffee-details">
      <CopySection headingId="about-title" title="LABELS FOR YOUR BAGS, TINS & POUCHES.">
        <p>Keep your branding consistent across whole beans, ground coffee, samples and gift packs. Your <strong>coffee packaging labels</strong> can share a common layout while using different colours or details to distinguish each roast.</p>
        <div className="pdp-coffee-grid">
          <div>
            <h3>Coffee bags</h3>
            <p>Create <strong>custom coffee bag labels</strong> sized for the usable front or back panel. Keep the design clear of folds, seams, closures and any degassing valve.</p>
          </div>
          <div>
            <h3>Resealable pouches</h3>
            <p>Choose <strong>labels for coffee bags</strong> and pouches that sit within the flat panel without crossing gussets or zippers. Test the dimensions on a filled pouch, since its shape can change once packed.</p>
          </div>
          <div>
            <h3>Coffee tins</h3>
            <p>Fit your artwork to the side or lid of the tin. Use separate panels when you want to keep branding apart from brewing instructions and product details.</p>
          </div>
          <div>
            <h3>Whole beans and ground coffee</h3>
            <p>Make roast level, origin and grind type easy to identify. Coordinate your <strong>coffee bean labels</strong> across pack sizes so customers can recognise the same product throughout the range.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="coffee-stickers-title" title="COFFEE STICKERS FOR PACKAGING & PROMOTIONS.">
        <p>Use <strong>custom coffee stickers</strong> to showcase your logo across takeaway packaging, sample packs and gift boxes. They can carry a short message, seasonal artwork or a design customers can keep.</p>
        <div className="pdp-coffee-grid">
          <div>
            <h3>Bag and box details</h3>
            <p>Add <strong>coffee bag stickers</strong> for flavour identifiers, promotional messages or finishing touches. Decorative stickers should not replace the packaging’s primary closure.</p>
          </div>
          <div>
            <h3>Takeaway cups</h3>
            <p>Create <strong>coffee cup stickers</strong> for cafe branding, event service or personalised orders. Tell us whether the cups are hot, chilled, coated or likely to collect condensation so we can confirm suitability before printing.</p>
          </div>
          <div>
            <h3>Gifts and events</h3>
            <p>Order <strong>personalized coffee labels</strong> with names, dates or messages for weddings, corporate gifts and tasting events. Share the quantity required for each version so we can confirm pricing.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="tea-labels-title" title="CUSTOM TEA LABELS FOR EVERY BLEND">
        <p>Give loose-leaf teas, herbal blends and gift selections a consistent look. Leave room for the blend name, ingredients, brewing temperature and steeping time supplied in your artwork.</p>
        <div className="pdp-coffee-grid">
          <div>
            <h3>Bags and refill pouches</h3>
            <p>Create <strong>tea bag labels</strong> for outer retail bags, refill packs and individual sachet wrappers. These adhesive options are intended for packaging, not string-and-tag components or direct contact with tea.</p>
          </div>
          <div>
            <h3>Tins and jars</h3>
            <p>Size your design for the side, lid or both. Keep blend names visible when containers are displayed on a shelf or stored in a drawer.</p>
          </div>
          <div>
            <h3>Samples and gift sets</h3>
            <p>Use <strong>tea stickers</strong> to identify individual blends and coordinate sample sleeves, presentation boxes and gift packaging.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="coffee-materials-title" title="CHOOSE A MATERIAL THAT SUITS YOUR PACKAGING">
        <p>Consider the surface, storage conditions and appearance you want. <strong>Coffee bag labels</strong> for dry shelves have different needs from stickers applied to chilled takeaway packaging.</p>
        <div className="pdp-coffee-grid">
          <p><strong>White BOPP:</strong> An opaque, waterproof film that provides a solid background for artwork and product details</p>
          <p><strong>Clear BOPP:</strong> A transparent, waterproof film that leaves the packaging visible through unprinted areas</p>
          <p><strong>White paper:</strong> A bright surface for dry bags, boxes and tins; choose uncoated for handwritten information</p>
          <p><strong>Kraft paper:</strong> Natural brown paper for dry packaging, with dark artwork providing clear contrast</p>
          <p><strong>Metallic silver:</strong> A reflective silver background for special releases and gift collections</p>
          <p><strong>Metallic gold:</strong> A warm metallic background for decorative details and speciality ranges</p>
        </div>
        <div className="pdp-coffee-links">
          <CopyLink href="/contact">Get help choosing</CopyLink>
        </div>
      </CopySection>

      <CopySection headingId="coffee-sizes-title" title="GET THE FIT AND FINISH RIGHT">
        <p>Choose die-cut, circle or square shapes, with custom dimensions from 0.75 to 12 inches.</p>
        <p>Measure the usable panel and test a paper cutout on the filled package. Check that it clears folds, seams, zippers and valves. For tins and jars, keep it within a surface where it can sit flat.</p>
        <div className="pdp-coffee-grid">
          <div>
            <h3>Gloss</h3>
            <p>A shiny finish that complements colourful artwork, illustrations and photography.</p>
          </div>
          <div>
            <h3>Matte</h3>
            <p>A lower-shine finish for softer reflections and restrained layouts.</p>
          </div>
          <div>
            <h3>Uncoated</h3>
            <p>Available on white paper and kraft for a paper surface without a gloss or matte coating. Uncoated white paper is useful for handwritten roast dates or batch details.</p>
          </div>
        </div>
        <p>A clear <strong>coffee label design</strong> gives the product name priority and leaves enough room for smaller information to remain readable at the final size.</p>
      </CopySection>

      <CopySection headingId="coffee-formats-title" title="CHOOSE ROLLS OR SHEETS FOR YOUR PACKING ROUTINE">
        <div className="pdp-coffee-grid">
          <div>
            <h3>Roll labels</h3>
            <p>Useful for repeated packing runs, hand dispensers and compatible applicators. If you use a machine, share its core size, maximum roll diameter and unwind requirements before ordering.</p>
            <CopyLink href="/shop/roll-labels">Choose rolls</CopyLink>
          </div>
          <div>
            <h3>Sheet labels</h3>
            <p>Convenient for smaller batches, samples and products labelled by hand. Store sheets flat and peel off individual labels as you pack.</p>
            <CopyLink href="/shop/sheet-labels">Choose sheets</CopyLink>
          </div>
        </div>
      </CopySection>
    </div>
  );
}

export function CoffeeBulkCopy() {
  return (
    <>
      <p className="bs-lede">Prepare for cafe restocks, subscription orders, market season or wholesale deliveries. Business orders over $500 can be paid by invoice.</p>
      <p className="bs-lede">If you need several roast or blend designs, send the quantity required for each. We’ll confirm pricing for the separate versions.</p>
      <div className="pdp-coffee-links">
        <CopyLink href={"#" + COFFEE_BULK_PANEL}>Check bulk pricing</CopyLink>
        <CopyLink href="/business#quote">Request a quote</CopyLink>
      </div>
    </>
  );
}

export const COFFEE_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. CHOOSE YOUR OPTIONS",
    body: "Select your shape, material, finish and format. Enter the width, height and quantity to see your price.",
    facts: ["Sizes from 0.75 to 12 inches", "Six materials available", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. SHARE YOUR ARTWORK",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording and preferred look, including the details that change between roasts or blends.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. REVIEW YOUR FREE PROOF",
    body: "We check your artwork and send a digital proof within 12-24 hours. Review blend names, origins, tasting notes, instructions, dimensions and the cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. WE PRINT AND SHIP",
    body: "After proof approval and payment, we print, pack and ship your order within 2–4 business days. Shipping transit time is additional.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const COFFEE_FAQ: FaqItem[] = [
  {
    q: "1. What material is best for coffee bags?",
    a: "The best choice depends on the bag surface and how it will be handled. Paper and kraft suit dry packaging, while BOPP offers a waterproof film surface. Share any textured, coated or flexible bag materials before ordering so we can check suitability.",
  },
  {
    q: "2. Can I choose different sizes for my packaging?",
    a: "Yes. Custom dimensions range from 0.75 to 12 inches. Measure each package and test a paper cutout before ordering, particularly if the same design will be used across different pack sizes.",
  },
  {
    q: "3. Can I apply stickers to resealable pouches?",
    a: "Yes, provided the selected material and adhesive suit the surface. Keep the label within the usable panel and away from folds, zippers and valves. Check the fit on a filled pouch before confirming your dimensions.",
  },
  {
    q: "4. Which finish should I choose?",
    a: "Gloss provides a shiny appearance, while matte reduces surface shine. Uncoated paper offers a paper feel and can be useful for handwritten information. The available finishes depend on your material selection.",
  },
  {
    q: "5. Can you print labels for individual tea bags?",
    a: "We can prepare adhesive designs for suitable outer bags and sachet wrappers. This is not a string-and-tag printing service. Contact us before ordering if your application involves direct contact with tea.",
  },
  {
    q: "6. Are roll and sheet formats available?",
    a: "Yes. Rolls suit repeated production runs, dispensers and compatible machinery. Sheets are convenient for hand application and smaller batches. Share machine specifications before selecting rolls for automated application.",
  },
  {
    q: "7. Can I order different roasts or blends together?",
    a: "Yes. Send each artwork version and the quantity needed for it. We’ll confirm pricing and how to place the order. Combined quantities do not automatically give every design the same bulk rate.",
  },
  {
    q: "8. Can I order in bulk?",
    a: "Bulk pricing starts at 500, with quantities up to 100,000 available online. Contact us for larger orders, several artwork versions or requirements outside the standard options.",
  },
  {
    q: "9. Can I add roast dates, tasting notes and brewing instructions?",
    a: "Yes. Include fixed information in your artwork and leave a clear area for details that change between batches. Choose uncoated white paper for handwritten dates. If you use a date-coding machine, share its requirements before choosing a material.",
  },
  {
    q: "10. Will I receive a proof before printing?",
    a: "Yes. We send a free digital proof within 12-24 hours for you to review. Check spelling, product details, layout and dimensions carefully. Printing begins after approval and payment, with orders typically shipping within 2-4 business days.",
  },
];

export function CoffeeFaq() {
  return <Faq title="Frequently asked questions" items={COFFEE_FAQ} lede={null} />;
}
