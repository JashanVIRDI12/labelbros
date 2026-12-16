import type { ReactNode } from "react";
import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

/*
 * The bottle labels page in the words of the client's SEO content document ("Bottle Labels
 * Page.docx", with its PDF, 2026-12-16). The doc's order: products, materials, waterproof options,
 * sizes, finishes, rolls or sheets, then the bulk slider, the four steps, the questions, the rest of
 * the range (BottleRelated, after the questions) and the closing call (`cta` in products.ts).
 */

const DRINKS: [string, ReactNode][] = [
  ["Water bottle labels:", <>Create <strong>custom water bottle labels</strong> for branded drinks, venues and events.</>],
  ["Wine labels:", <>Design <strong>custom wine labels</strong> for individual varieties, collections and special releases.</>],
  ["Beer labels:", <>Order <strong>custom beer labels</strong> for core brews and seasonal batches.</>],
  ["Juice bottle labels:", <>Give each blend a recognisable design across your range.</>],
  ["Soda bottle labels:", <>Distinguish flavours with colour, illustration and clear product names.</>],
  ["Energy drink labels:", <>Make room for branding, variant names and the product information you supply.</>],
];

function BottleDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Custom labels for the products you bottle">
        <p>Give each product a clear identity while keeping your range consistent. Size your artwork for the container and leave space for directions, ingredients and other product details.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Olive oils &amp; infused oils</h3>
            <p>Create labels for individual oils, blends and gift sets. Consider where drips may reach the label and share your handling requirements before choosing a material.</p>
          </div>
          <div>
            <h3>Sauces, dressings &amp; condiments</h3>
            <p>Make flavours easy to identify across bottles of hot sauce, salad dressing and marinades. Choose a layout that separates branding from ingredients and storage information.</p>
          </div>
          <div>
            <h3>Syrups, honey &amp; concentrates</h3>
            <p>Fit your design to tall bottles, smaller containers or gift sizes. Leave room for serving directions, flavour names and product information.</p>
          </div>
          <div>
            <h3>Spirits &amp; speciality products</h3>
            <p>Choose paper, clear or metallic materials to suit the bottle and your artwork. Use a front panel for branding and a separate back panel when you need more room for details.</p>
          </div>
          <div>
            <h3>Cleaning &amp; household products</h3>
            <p>Create labels for spray bottles, refill containers and household products. Share any exposure to cleaning chemicals, repeated wiping or flexible packaging so we can confirm material suitability.</p>
          </div>
        </div>
        <div className="pdp-label-note">
          <h3>Drinks &amp; bottled beverages</h3>
          <p>Explore <strong>custom beverage labels</strong> for water, juice, soda, wine and beer. Our <strong>beverage label printing</strong> options let you coordinate designs across flavours and container sizes.</p>
          <ul className="pdp-label-list">
            {DRINKS.map(([name, text]) => (
              <li key={name}>
                <strong>{name}</strong> {text}
              </li>
            ))}
          </ul>
          <div className="pdp-label-links">
            <CopyLink href="/shop/beverage-labels">Explore beverage labels</CopyLink>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="bottle-materials-title" title="Choose the right material for your bottle labels">
        <p>Start with your container and its everyday use. Consider moisture, handling and storage alongside the appearance you want.</p>
        <div className="pdp-label-grid">
          <p><strong>White BOPP</strong>: Opaque, waterproof film for a solid print background on moisture-exposed packaging</p>
          <p><strong>Clear BOPP</strong>: Transparent, waterproof film that lets the bottle show through unprinted areas</p>
          <p><strong>White paper</strong>: A bright surface for dry packaging and detailed artwork</p>
          <p><strong>Kraft paper</strong>: Natural brown paper for a simple, textured appearance on dry packaging</p>
          <p><strong>Metallic silver</strong>: A reflective silver background for distinctive branding and gift products</p>
          <p><strong>Metallic gold</strong>: A warm metallic background for speciality ranges and decorative details</p>
        </div>
        <div className="pdp-label-links">
          <CopyLink href="/contact">Get help choosing</CopyLink>
        </div>
      </CopySection>

      <CopySection headingId="bottle-waterproof-title" title="Waterproof bottle labels for everyday splashes">
        <p>White and clear BOPP are the waterproof film options in our range. Choose white for an opaque background or clear when you want the container visible around your artwork.</p>
        <p>Suitability depends on more than the label’s surface. The adhesive, container material, application conditions and storage environment all matter.</p>
        <p>For refrigeration, ice buckets, hot filling, or exposure to oils and cleaning chemicals, tell us about your application before ordering. These conditions need to be checked rather than assumed from the word “waterproof.”</p>
      </CopySection>

      <CopySection headingId="bottle-sizes-title" title="Size your label to fit the bottle">
        <p>Choose die-cut, circle or square shapes, with custom dimensions from 0.75 to 12 inches.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Front and back labels</h3>
            <p>Measure each usable panel separately. Leave clearance around shoulders, seams, ridges and curves so the label can sit flat.</p>
          </div>
          <div>
            <h3>Wraparound designs</h3>
            <p>Measure the bottle around the area you want to cover. Decide whether your design needs a gap or overlap, and check that the height stays within the straight-sided section.</p>
          </div>
          <div>
            <h3>Curved or tapered bottles</h3>
            <p>Test a paper cutout on the actual container. If it wrinkles or lifts, contact us before ordering. A tapered surface may need a different shape or smaller label.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="bottle-finishes-title" title="Gloss, matte or uncoated?">
        <div className="pdp-label-grid">
          <div>
            <h3>Gloss</h3>
            <p>A shiny finish that reflects light and gives artwork a bright appearance. Works well with colourful graphics and photography.</p>
          </div>
          <div>
            <h3>Matte</h3>
            <p>A lower-shine finish for softer reflections and a more subdued appearance. A good match for simple layouts, illustration and restrained colour palettes.</p>
          </div>
          <div>
            <h3>Uncoated</h3>
            <p>A paper surface without a gloss or matte coating. Choose uncoated white paper for handwritten information, or kraft for its natural brown appearance. Test your pen before marking a full batch.</p>
          </div>
        </div>
      </CopySection>

      <LabelFormats
        headingId="bottle-formats-title"
        title="Choose rolls or sheets"
        rollCopy="Useful for repeated bottling runs, hand dispensers and compatible applicators. If you use a machine, share the core size, maximum roll diameter and unwind requirements before ordering."
        sheetCopy="Convenient for smaller batches, samples and bottles you label by hand. Sheets store flat and let you peel off individual labels as you work."
      />
    </div>
  );
}

/** The rest of the range: the doc puts it after the questions, before the closing call. */
function BottleRelated() {
  return (
    <div className="pdp-story pdp-label-details">
      <CopySection headingId="bottle-related-title" title="Labels for the rest of your range">
        <p>Packaging more than bottles? Explore options for jars, pouches, boxes and other containers.</p>
        <div className="pdp-label-links">
          <CopyLink href="/shop/food-labels">Food labels</CopyLink>
          <CopyLink href="/shop/beverage-labels">Beverage range</CopyLink>
          <CopyLink href="/labels">All labels</CopyLink>
        </div>
      </CopySection>
    </div>
  );
}

const BOTTLE_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. Choose your options",
    body: "Select your shape, material, finish and format. Enter the width, height and quantity to see your price.",
    facts: ["Sizes from 0.75 to 12 inches", "Six materials available", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. Share your artwork",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording and preferred look so we can prepare the artwork.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. Review your free proof",
    body: "We check your artwork and send a digital proof within 12–24 hours. Review the wording, dimensions, layout and cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. We print and ship",
    body: "After proof approval and payment, we print, pack and ship your order within 2–4 business days. Delivery time depends on your location.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const BOTTLE_FAQ: FaqItem[] = [
  {
    q: "1. Can these labels be used on glass and plastic bottles?",
    a: "The right option depends on the surface. Tell us whether your bottle is glass, rigid plastic or squeezable plastic, and share any unusual texture or coating so we can check suitability.",
  },
  {
    q: "2. How do I measure the correct size?",
    a: "Measure the usable width and height where the label will sit. Test a paper cutout on the bottle, checking that it clears shoulders, seams and curves. For a wraparound design, account for your preferred gap or overlap.",
  },
  {
    q: "3. Can I order separate front and back designs?",
    a: "Yes. Prepare each design at its intended dimensions and tell us the quantity needed for each. We’ll confirm how to place the order and review both layouts before printing.",
  },
  {
    q: "4. Which material suits bottles exposed to oil or sauce?",
    a: "White or clear BOPP is a starting point for packaging exposed to occasional splashes. Tell us how frequently the label will contact oil or sauce and how it will be cleaned so we can confirm suitability.",
  },
  {
    q: "5. Can I use the labels on cleaning products?",
    a: "Share the product type, bottle material and likely chemical exposure before ordering. A waterproof film should not automatically be treated as resistant to cleaning chemicals or repeated wiping.",
  },
  {
    q: "6. Can I apply them after the bottles are refrigerated?",
    a: "Contact us first. Cold or wet surfaces can require a different adhesive setup. We’ll need to know the temperature and surface condition when the label is applied.",
  },
  {
    q: "7. Can I use the same design across different bottle sizes?",
    a: "Yes, but each size needs artwork adjusted to its dimensions. We can help resize the layout while keeping text and essential details readable. Each version should be reviewed in its proof.",
  },
  {
    q: "8. Can you print matching drink labels for several flavours?",
    a: "Yes. Send each design and the quantity required. We can help prepare consistent custom drink labels across the range and confirm pricing for the separate versions.",
  },
  {
    q: "9. Do you provide design help and a proof?",
    a: "Yes. Choose “Design it for me” if you need artwork created. We send a free digital proof for you to check before printing. You remain responsible for approving the wording and product information.",
  },
  {
    q: "10. When will my order ship?",
    a: "Orders typically ship within 2–4 business days after proof approval and payment. Shipping transit time is additional. Contact us before ordering if you have a fixed production or launch deadline.",
  },
];

export const BOTTLE_COPY: LabelPageCopy = {
  Details: BottleDetails,
  AfterFaq: BottleRelated,
  // The doc says business orders over $500 “can be paid by invoice”; checkout has no invoice option
  // (INVOICE_ON is off in lib/site.ts), so this page invites them to ask instead (2026-12-16).
  bulkParagraphs: [
    "Customers with business orders over $500 can contact us to ask about invoice payment. Need different designs for several products? Send the quantity required for each so we can confirm pricing.",
  ],
  stepsTitle: "Order in four steps",
  steps: BOTTLE_STEPS,
  faq: BOTTLE_FAQ,
  orderLabel: "Start your order",
};
