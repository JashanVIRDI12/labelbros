import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

function CosmeticDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="LABEL YOUR WHOLE BEAUTY RANGE">
        <p>Keep your brand recognisable across different products, sizes and formulations. Coordinate your <strong>skincare labels</strong> with shared typography, colours and layouts while making each product easy to identify.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Serums &amp; facial oils</h3>
            <p>Size your design for dropper bottles and smaller containers. Leave room for product names, directions and ingredients without crowding the artwork.</p>
          </div>
          <div>
            <h3>Creams &amp; lotions</h3>
            <p>Create <strong>lotion labels</strong> for bottles, pumps and jars. Use a front panel for branding and a separate back panel when you need more space for product information.</p>
          </div>
          <div>
            <h3>Body butters &amp; balms</h3>
            <p>Coordinate <strong>body butter labels</strong> across jar sizes and scents. Matching lid and side designs can help customers identify products when they are displayed or stacked.</p>
          </div>
          <div>
            <h3>Essential oils</h3>
            <p>Prepare <strong>essential oil labels</strong> for small bottles, keeping names and essential details readable. Tell us about possible oil contact and the bottle surface before choosing a material.</p>
          </div>
          <div>
            <h3>Lip products</h3>
            <p>Create <strong>lip balm labels</strong>, <strong>lip gloss labels</strong> and <strong>lipstick labels</strong> sized for the available packaging area. Check that the design clears caps, moving parts and sharply curved surfaces.</p>
          </div>
          <div>
            <h3>Makeup collections</h3>
            <p>Use consistent <strong>makeup labels</strong> across individual shades and product types, with clear variant names and space for the information supplied in your artwork.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="cosmetic-soap-title" title="CUSTOM SOAP LABELS FOR YOUR BATH & BODY RANGE">
        <p>Bring your bars, bottles and gift sets together with coordinated <strong>personal care labels</strong>.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Wrapped soap &amp; soap boxes</h3>
            <p>Apply <strong>soap labels</strong> to suitable wrappers, sleeves and boxes. Choose paper or kraft for dry outer packaging, or ask about film options where moisture is expected.</p>
          </div>
          <div>
            <h3>Shampoo &amp; conditioner</h3>
            <p>Create <strong>shampoo labels</strong> that distinguish formulas, scents and product sizes. Measure <strong>shampoo bottle labels</strong> within the usable panel and share any shower exposure or bottle flexibility before ordering.</p>
          </div>
          <div>
            <h3>Bath salts, scrubs &amp; gift sets</h3>
            <p>Coordinate jars, tubs, pouches and presentation boxes with matching designs. Tell us if the label may come into contact with water, oils or the product itself.</p>
          </div>
        </div>
        <div className="pdp-label-links">
          <CopyLink href="#customize-order">Choose your options</CopyLink>
        </div>
      </CopySection>

      <CopySection headingId="cosmetic-materials-title" title="CHOOSE THE RIGHT MATERIAL FOR YOUR COSMETIC LABELS">
        <p>Consider the packaging surface, handling and storage conditions alongside the appearance you want.</p>
        <div className="pdp-label-grid">
          <p><strong>White BOPP:</strong> An opaque, waterproof film that provides a solid background for artwork on moisture-exposed packaging</p>
          <p><strong>Clear BOPP:</strong> A transparent, waterproof film that leaves the container visible through unprinted areas</p>
          <p><strong>White paper:</strong> A bright surface for dry boxes, jars and outer packaging</p>
          <p><strong>Kraft paper:</strong> Natural brown paper for dry packaging, with dark artwork providing clear contrast</p>
          <p><strong>Metallic silver:</strong> A reflective silver background for distinctive branding and collection details</p>
          <p><strong>Metallic gold:</strong> A warm metallic background for gift ranges and decorative packaging</p>
        </div>
      </CopySection>

      <CopySection headingId="cosmetic-exposure-title" title="CHOOSE FOR SPLASHES, SPILLS & EVERYDAY HANDLING">
        <p>White BOPP offers a waterproof film surface that can be wiped clean after water or occasional oily splashes. Clear BOPP is another waterproof film option when you want the packaging to remain visible.</p>
        <p>For repeated oil contact, alcohol-based products, frequent washing or prolonged shower exposure, share the conditions before ordering. Film, printing and adhesive suitability need to be considered together.</p>
        <div className="pdp-label-links">
          <CopyLink href="/contact">Ask about material suitability</CopyLink>
        </div>
      </CopySection>

      <CopySection headingId="cosmetic-sizing-title" title="GET THE FIT RIGHT ON BOTTLES, JARS & CONTAINERS">
        <p>Choose die-cut, circle or square shapes, with dimensions from 0.75 to 12 inches.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Bottles</h3>
            <p>Measure the straight, usable panel between the shoulder and base. For wraparound designs, check the circumference and allow for your preferred gap or overlap.</p>
          </div>
          <div>
            <h3>Jars and lids</h3>
            <p>Measure the side panel and lid separately. Keep lid designs within the flat area and clear of raised rims.</p>
          </div>
          <div>
            <h3>Tubes and small containers</h3>
            <p>Check the space available without covering closures or moving parts. Small containers may need a simpler front design, with additional information on suitable outer packaging.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="cosmetic-finishes-title" title="FINISHES THAT COMPLEMENT YOUR BEAUTY PRODUCT LABELS">
        <div className="pdp-label-grid">
          <div>
            <h3>Gloss</h3>
            <p>A shiny finish that reflects light and suits colourful graphics, photography and bold designs.</p>
          </div>
          <div>
            <h3>Matte</h3>
            <p>A lower-shine surface for softer reflections, simple typography and understated colour palettes.</p>
          </div>
          <div>
            <h3>Metallic silver and gold</h3>
            <p>Reflective backgrounds that add visual interest to logos, illustrations and collection details. Metallic material is different from foil stamping.</p>
          </div>
          <div>
            <h3>Uncoated paper</h3>
            <p>A paper surface without a gloss or matte coating, available on white paper and kraft for dry packaging.</p>
          </div>
        </div>
      </CopySection>

      <LabelFormats
        headingId="cosmetic-formats-title"
        title="CHOOSE THE FORMAT THAT FITS YOUR PRODUCTION"
        rollCopy="Useful for repeated production runs, hand dispensers and compatible applicators. For machine application, share your core size, maximum roll diameter and unwind requirements before ordering."
        sheetCopy="Convenient for smaller batches, samples and products labelled by hand. Sheets store flat and let you peel off individual labels as you pack."
      />
    </div>
  );
}

const COSMETIC_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. CHOOSE YOUR OPTIONS",
    body: "Select your shape, material, finish and format. Enter the width, height and quantity to see your price.",
    facts: ["Sizes from 0.75 to 12 inches", "Six materials available", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. SHARE YOUR ARTWORK",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording and preferred look, including any separate front, back or lid designs.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. REVIEW YOUR FREE PROOF",
    body: "We check your artwork and send a digital proof within 12-24 hours. Review product names, variants, ingredients, directions, dimensions and the cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. WE PRINT AND SHIP",
    body: "After proof approval and payment, we print, pack and ship your order within 2-4 business days. Shipping transit time is additional.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const COSMETIC_FAQ: FaqItem[] = [
  {
    q: "1. What are custom cosmetic labels?",
    a: "They are adhesive labels printed with your branding and product information for cosmetic packaging. You choose the size, shape, material, and finish to suit your bottles, jars, boxes, or other supported containers.",
  },
  {
    q: "2. Which material is best for skincare packaging?",
    a: "It depends on the container and how the product will be used. BOPP is a starting point for moisture-exposed packaging, while paper and kraft suit dry applications. Share any oil contact, frequent wiping or flexible surfaces before ordering.",
  },
  {
    q: "3. Are all the materials waterproof?",
    a: "No. White and clear BOPP are the waterproof film options described in our range. Paper and kraft are intended for dry applications. Contact us about prolonged moisture exposure or frequent washing.",
  },
  {
    q: "4. Can I order labels for soap packaging?",
    a: "Yes. We can print designs for suitable soap wrappers, sleeves and boxes. These options are described for packaging application; contact us before ordering if you intend to apply a label directly to an unwrapped product.",
  },
  {
    q: "5. Can I get clear labels for cosmetic bottles?",
    a: "Yes. Clear BOPP lets the bottle show through unprinted areas. Check how your artwork will appear against the actual container colour, especially if the bottle is dark or the design uses light colours.",
  },
  {
    q: "6. Are roll and sheet formats available?",
    a: "Yes. Rolls suit repeated production runs, dispensers and compatible machinery. Sheets are convenient for hand application and smaller batches. Confirm machine specifications before ordering rolls for automated use.",
  },
  {
    q: "7. Can I customise the size and shape?",
    a: "Yes. Choose die-cut, circle or square shapes, with dimensions from 0.75 to 12 inches. Test the size on your packaging before ordering, particularly around curves, seams and closures.",
  },
  {
    q: "8. Which options suit lotion and essential oil bottles?",
    a: "White or clear BOPP may suit packaging exposed to occasional moisture or oily splashes. Suitability depends on the formulation, frequency of contact and bottle surface. Share those details so we can check the available options.",
  },
  {
    q: "9. Can I order in bulk?",
    a: "Yes. Bulk pricing starts at 500, with quantities up to 100,000 available online. Contact us for larger quantities, multiple artwork versions or requirements outside the standard options.",
  },
  {
    q: "10. What information should I include on my packaging?",
    a: "For cosmetics sold in Canada, plan space for the product identity, metric net quantity, ingredients using INCI names, business and consumer contact details, and applicable warnings and safe-use directions. Language and presentation requirements also apply.",
  },
];

export const COSMETIC_COPY: LabelPageCopy = {
  Details: CosmeticDetails,
  bulkParagraphs: [
    "Stock up for restocks, wholesale orders or a new collection. Business orders over $500 can be paid by invoice.",
    "For several scents, shades or formulations, send the quantity required for each design so we can confirm pricing.",
  ],
  stepsTitle: "ORDER IN FOUR SIMPLE STEPS",
  steps: COSMETIC_STEPS,
  faq: COSMETIC_FAQ,
  orderLabel: "Start your order",
};
