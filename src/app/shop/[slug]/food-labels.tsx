import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

/*
 * The food labels page in the words of the client's SEO content document ("FoodLabels.pdf",
 * 2026-12-16). The doc's order: what you make, materials, sizes, rolls or sheets, then the bulk
 * slider, then what a food label may need to show (FoodInfo, after the slider), the four steps,
 * the questions and the closing call (`cta` in products.ts).
 */

// material, what it suits, its finishes (the same six and finishes as options.ts)
const FOOD_MATERIALS: [string, string, string][] = [
  ["White BOPP", "Bottles and jars exposed to moisture, condensation, or occasional oily splashes.", "Gloss or matte"],
  ["Clear BOPP", "Glass and clear plastic where you want the packaging to show through unprinted areas.", "Gloss or matte"],
  ["White paper", "Dry boxes, bags, jars and pouches; choose uncoated for handwritten dates or notes.", "Uncoated, gloss or matte"],
  ["Kraft paper", "Dry packaging with a natural brown appearance.", "Uncoated"],
  ["Metallic silver", "Reflective details for gift foods, jars and speciality packaging.", "Gloss or matte"],
  ["Metallic gold", "A warm metallic finish for gift boxes, tins and speciality products.", "Gloss or matte"],
];

function FoodDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Labels for what you make">
        <p>Choose <strong>food packaging labels</strong> that suit your container and leave room for the details customers need. Keep your branding consistent across individual products, flavours and pack sizes.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Jams, preserves & spreads</h3>
            <p>Create <strong>food jar labels</strong> for glass jars and lids, with space for your branding, flavour and product information.</p>
          </div>
          <div>
            <h3>Sauces, dressings & condiments</h3>
            <p>Choose <strong>food product labels</strong> for bottles and jars handled during cooking, serving and storage.</p>
          </div>
          <div>
            <h3>Bakery products & sweets</h3>
            <p>Use <strong>custom food stickers</strong> on cake boxes, cookie bags and confectionery packaging for branding and finishing touches.</p>
          </div>
          <div>
            <h3>Snacks, coffee & dry goods</h3>
            <p>Add <strong>custom food packaging labels</strong> to pouches, bags and boxes for granola, nuts, coffee, tea and other dry products.</p>
          </div>
          <div>
            <h3>Herbs, spices & seasonings</h3>
            <p>Size your artwork for spice jars, tins and refill pouches, keeping product names and essential details easy to find.</p>
          </div>
          <div>
            <h3>Tubs & takeaway containers</h3>
            <p>Create <strong>food container labels</strong> for lids, tubs and takeaway packaging. Share the container material and storage conditions so we can help you choose.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="food-materials-title" title="Choose a material that suits your packaging">
        <p>Your label needs to suit both the container and the conditions it will face. Compare the available materials before choosing your <strong>custom labels for food packaging</strong>.</p>
        <dl className="pdp-label-grid pdp-label-materials">
          {FOOD_MATERIALS.map(([name, use, finish]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{use}</dd>
              <dd className="pdp-label-finish">{finish}</dd>
            </div>
          ))}
        </dl>
        <div className="pdp-label-note">
          <h3>Need waterproof food labels?</h3>
          <p>Choose white or clear BOPP for packaging exposed to moisture and splashes. Paper and kraft are better suited to dry applications.</p>
          <p>A waterproof surface does not confirm suitability for every temperature or application. For refrigerated, frozen, hot-filled or frequently oil-exposed packaging, tell us how the product is filled, labelled and stored before ordering.</p>
          <div className="pdp-label-links">
            <CopyLink href="/contact">Ask about materials</CopyLink>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="food-sizes-title" title="Get the size right before you print">
        <p>Choose die-cut, circle or square shapes, with custom dimensions from 0.75 to 12 inches.</p>
        <p>Measure the usable area of your packaging, then test a paper cutout before ordering. Check that it sits flat and clears curves, seams, and lids. Leave enough space in your design for ingredients, dates and other product details.</p>
        <p>Your proof will show the dimensions and cut line of your <strong>printed food labels</strong> for you to review.</p>
      </CopySection>

      <LabelFormats
        headingId="food-formats-title"
        title="Rolls or sheets? Choose how you apply them."
        rollCopy="A practical choice for repeated packing runs, hand dispensers and compatible applicators. If you use a machine, share its core size, maximum roll diameter and unwind requirements before ordering."
        sheetCopy="Convenient for small batches and applying by hand. Store sheets flat and peel off labels as you pack jars, bags or boxes."
      />
    </div>
  );
}

/** What a food label may need to show: the doc puts it after the bulk slider. */
function FoodInfo() {
  return (
    <div className="pdp-story pdp-label-details">
      <CopySection headingId="food-info-title" title="Make room for the details that matter">
        <p>Good packaging gives customers more than a product name. Depending on your product and where it is sold, <strong>food labels</strong> may need to display:</p>
        <ul className="pdp-label-list">
          <li>Product name and net quantity</li>
          <li>Ingredients and allergen declarations</li>
          <li>Nutrition Facts information</li>
          <li>Business name and address</li>
          <li>Date markings and storage instructions</li>
          <li>Bilingual information</li>
          <li>A front-of-package nutrition symbol, where required</li>
        </ul>
      </CopySection>
    </div>
  );
}

const FOOD_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. Choose your options",
    body: "Select your shape, material, finish and format. Enter the width, height and quantity to see your price.",
    facts: ["Sizes from 0.75 to 12 inches", "Six materials available", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. Share your artwork",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording, and preferred look so we can prepare the artwork.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. Review your free proof",
    body: "We check your artwork and send a digital proof within 12–24 hours. Review the layout, spelling, product information, dimensions, and cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. We print and ship",
    body: "After proof approval and payment, we print, pack, and ship your order within 2-4 business days. Delivery time depends on your location.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const FOOD_FAQ: FaqItem[] = [
  {
    q: "1. What packaging can I use these labels on?",
    a: "You can order labels for jars, bottles, tins, boxes, bags, pouches and tubs. The right material depends on the packaging surface and how it will be handled. Contact us about textured, flexible, or unusually shaped containers before ordering.",
  },
  {
    q: "2. Are the labels waterproof?",
    a: "White and clear BOPP are waterproof film options for moisture-exposed packaging. Paper and kraft are intended for dry applications. Tell us if the labels will face prolonged moisture, frequent washing, or other demanding conditions.",
  },
  {
    q: "3. Can I use them on refrigerated or frozen products?",
    a: "Contact us before ordering for refrigerated or frozen packaging. We’ll need to know the container material, storage temperature, and whether labels are applied before or after chilling. Waterproof film alone does not confirm freezer suitability.",
  },
  {
    q: "4. Can the labels touch food directly?",
    a: "These options are described for application to packaging. Do not assume they are suitable for direct contact with food. Tell us about any direct-contact use before ordering so the material and adhesive suitability can be confirmed.",
  },
  {
    q: "5. Can I write dates or batch numbers on them?",
    a: "Choose uncoated white paper for handwritten information on dry packaging. Test your pen or marker before labelling the full batch. If you use a date-coding machine, share its printing requirements before selecting a material.",
  },
  {
    q: "6. Can I choose my own size and shape?",
    a: "Yes. Choose die-cut, circle or square shapes and enter your dimensions from 0.75 to 12 inches. Test a paper cutout on your container first, particularly around curves, seams and lids.",
  },
  {
    q: "7. Can I order different flavours or product versions together?",
    a: "Send us each design and the quantity needed for it. We’ll confirm pricing and how to place the order. Do not assume the combined quantity automatically qualifies every design for the same bulk rate.",
  },
  {
    q: "8. Can you help design my label?",
    a: "Yes. Choose “Design it for me” and provide your logo, brand colours, wording and any examples you like. Supply accurate ingredients, allergen statements, nutrition information and other required content for the design.",
  },
  {
    q: "9. Will you check that my label meets food labelling requirements?",
    a: "We check the artwork for print preparation, including layout, image quality and cut-line spacing. We do not certify regulatory compliance. You must confirm that the information, claims and formatting meet the requirements of your selling market.",
  },
  {
    q: "10. How soon will my order ship?",
    a: "Orders typically ship within 2–4 business days after proof approval and payment. Transit time is additional. If you have a launch or production deadline, contact us for food label printing services before ordering to check availability.",
  },
];

export const FOOD_COPY: LabelPageCopy = {
  Details: FoodDetails,
  AfterBulk: FoodInfo,
  introFacts: ["Custom sizes from 0.75 to 12 inches", "Six material options", "Free digital proof before printing"],
  bulkParagraphs: [
    "There are no setup fees or plate charges. Business orders over $500 can be paid by invoice. Need several flavours or designs? Send the quantity required for each so we can confirm pricing.",
  ],
  stepsTitle: "Order your custom food labels in four steps",
  steps: FOOD_STEPS,
  faq: FOOD_FAQ,
  orderLabel: "Order food labels",
};
