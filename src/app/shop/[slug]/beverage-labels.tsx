import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

/*
 * The beverage labels page in the words of the client's SEO content document ("Beverage
 * Labels.docx", with its PDF, 2026-12-16). The doc's order: drinks, materials (and the waterproof
 * note), sizes, gloss or matte, rolls or sheets, then the bulk slider, the four steps, the questions
 * and the closing call (`cta` in products.ts).
 */

function BeverageDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Labels for every drink in your range">
        <p>Keep your branding consistent across flavours, bottle sizes and seasonal releases. Our <strong>drink labels</strong> can be sized for individual bottles and cans, with room for the product information your customers need.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Bottled water</h3>
            <p>Create <strong>custom water bottle labels</strong> for your brand, venue or event. Size your <strong>water bottle labels</strong> to fit the usable surface without covering moulded ridges or curves.</p>
          </div>
          <div>
            <h3>Juice &amp; smoothies</h3>
            <p>Design <strong>juice bottle labels</strong> that make flavours easy to identify. Use <strong>custom juice labels</strong> to give each recipe its own colour or artwork while keeping the range recognisable.</p>
          </div>
          <div>
            <h3>Soda &amp; sparkling drinks</h3>
            <p>Create <strong>soda bottle labels</strong> for individual flavours, seasonal batches and full product ranges, with space for branding and product details.</p>
          </div>
          <div>
            <h3>Kombucha &amp; cold brew</h3>
            <p>Choose <strong>beverage bottle labels</strong> for glass or plastic containers. Tell us about refrigeration, condensation and your application process before selecting a material.</p>
          </div>
          <div>
            <h3>Beer &amp; craft beverages</h3>
            <p>Create <strong>custom beer labels</strong> for core brews and limited releases. Size your <strong>beer labels</strong> for the bottle or can, with room for the details that distinguish each batch.</p>
          </div>
          <div>
            <h3>Wine &amp; spirits</h3>
            <p>Design <strong>custom wine labels</strong> for individual bottles, collections or special releases. Paper and metallic finishes offer different looks for <strong>wine labels</strong>, depending on the packaging and storage conditions.</p>
          </div>
          <div>
            <h3>Energy drinks</h3>
            <p>Use <strong>energy drink labels</strong> to distinguish flavours and product variants, with space for the wording and information supplied in your artwork.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="beverage-materials-title" title="Choose the right material for your beverage labels">
        <p>Consider how your bottles or cans will be filled, stored and handled. A label for a dry gift bottle faces different conditions from one kept in a fridge.</p>
        <div className="pdp-label-grid">
          <p><strong>White BOPP</strong>: An opaque, waterproof film for bold artwork and packaging exposed to moisture or splashes. Available in gloss or matte.</p>
          <p><strong>Clear BOPP</strong>: A transparent, waterproof film that keeps the container visible through unprinted areas. Available in gloss or matte.</p>
          <p><strong>White paper</strong>: A bright surface for dry packaging. Choose uncoated, gloss or matte to suit your design.</p>
          <p><strong>Kraft paper</strong>: Natural brown, uncoated paper for a textured appearance on dry packaging. Dark artwork provides clear contrast.</p>
          <p><strong>Metallic silver</strong>: A reflective silver background for distinctive branding and special releases. Available in gloss or matte.</p>
          <p><strong>Metallic gold</strong>: A warm metallic background for gift bottles and speciality ranges. Available in gloss or matte.</p>
        </div>
        <div className="pdp-label-note">
          <h3>Need waterproof bottle labels?</h3>
          <p>White and clear BOPP are the waterproof film options described in our range. They are the starting point for bottles exposed to splashes or condensation.</p>
          <p>Adhesive performance also depends on the container, application temperature and storage conditions. Contact us before ordering for ice buckets, prolonged immersion, freezing or hot filling so we can confirm suitability.</p>
          <div className="pdp-label-links">
            <CopyLink href="/contact">Ask about materials</CopyLink>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="beverage-sizes-title" title="Size your label to fit your bottle">
        <p>Choose <strong>custom beverage labels</strong> in die-cut, circle or square shapes, with dimensions from 0.75 to 12 inches.</p>
        <p>For straight-sided bottles, measure the available height and the distance around the section you want to label. Decide whether your wraparound design needs a gap or overlap, then test the size with a paper cutout.</p>
        <p>For separate front and back <strong>bottle labels</strong>, measure each panel individually. Keep both away from shoulders, seams and sharply curved areas. If your container tapers, send us its measurements or a photo before ordering.</p>
        <p>Your digital proof will show the dimensions and cut line of your <strong>custom bottle labels</strong>. Confirm the physical fit on your container before approving.</p>
      </CopySection>

      <CopySection headingId="beverage-finishes-title" title="Gloss or matte? Choose your finish.">
        <p>The finish changes how light reflects from your design. Both options are available on selected materials in our <strong>beverage label printing</strong> range.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Gloss</h3>
            <p>A shiny surface that catches the light. A good choice when you want a bright, reflective appearance for colourful graphics or product photography.</p>
          </div>
          <div>
            <h3>Matte</h3>
            <p>A lower-shine surface with a softer appearance. Works well with restrained colour palettes, illustration and simple typography.</p>
          </div>
        </div>
        <p>Choose the material for the conditions your packaging will face, then select the finish for the look you want.</p>
      </CopySection>

      <LabelFormats
        headingId="beverage-formats-title"
        title="Rolls for your packing line. Sheets for hand application."
        rollCopy="Choose rolls for repeated production runs, hand dispensers or compatible applicators. For machine application, share the required core size, maximum roll diameter and unwind direction before ordering."
        sheetCopy="Choose sheets for small batches, sample runs or bottles you label by hand. They store flat and let you peel off individual labels as you pack."
      />
    </div>
  );
}

const BEVERAGE_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. Choose your options",
    body: "Select the shape, material, finish and format for your custom drink labels. Enter your width, height and quantity to see your price.",
    facts: ["Custom sizes from 0.75 to 12 inches", "Six material options", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. Share your artwork",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording and preferred look, including the details needed for each flavour or product.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. Review your free proof",
    body: "We check your artwork and send a digital proof within 12-24 hours. Review the wording, dimensions, layout and cut line, then approve it or request changes.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. We print and ship",
    body: "Once your proof is approved and payment is received, we print, pack and ship your order within 2–4 business days. Transit time depends on your location.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const BEVERAGE_FAQ: FaqItem[] = [
  {
    q: "1. Can I order labels for both bottles and cans?",
    a: "Yes. Choose dimensions that fit the usable area of your container. For cans, allow clearance around the top and bottom rims. For bottles, avoid shoulders, ridges and curves that prevent the label from sitting flat.",
  },
  {
    q: "2. Which material should I choose for refrigerated drinks?",
    a: "White or clear BOPP is the starting point for moisture-exposed packaging. Tell us your storage temperature, container material and whether labels are applied before or after chilling so we can confirm the available option suits your process.",
  },
  {
    q: "3. Will the labels stay on in an ice bucket?",
    a: "Contact us before ordering for ice-bucket use or prolonged immersion. Waterproof film alone does not establish how the complete label and adhesive will perform under those conditions.",
  },
  {
    q: "4. Can I apply labels to wet or cold bottles?",
    a: "Do not assume a standard adhesive will bond properly to a wet or chilled surface. Share the temperature and condition of your bottles at application so we can check suitability before you order.",
  },
  {
    q: "5. Should I use a wraparound label or separate front and back labels?",
    a: "A wraparound design gives you one continuous area for branding and product details. Separate front and back labels let you divide those elements between two panels. The best choice depends on the container shape, available space and application method.",
  },
  {
    q: "6. Can I order different flavours in one purchase?",
    a: "Send us the artwork and quantity required for each flavour. We’ll confirm pricing and how to place the order. Combined quantities do not automatically mean every design receives the same bulk rate.",
  },
  {
    q: "7. Can you help design my label?",
    a: "Yes. Select “Design it for me” and provide your logo, wording, brand colours and any examples you like. You are responsible for supplying and approving accurate product information and any required labelling content.",
  },
  {
    q: "8. Will my digital proof show the exact printed colour?",
    a: "A digital proof lets you review layout, dimensions, wording and the cut line. Screen colours can differ from printed colours, and clear or metallic materials may look different in person. Tell us before ordering if colour matching is critical.",
  },
  {
    q: "9. Can the rolls work with my labelling machine?",
    a: "Compatibility depends on your machine’s specifications. Send the core size, maximum roll diameter, label orientation, and unwind requirements before ordering so we can confirm the setup.",
  },
  {
    q: "10. How soon will my order ship?",
    a: "Orders typically ship within 2–4 business days after proof approval and payment. Delivery time is additional. Contact us before ordering if you have a bottling date, launch or event deadline.",
  },
];

export const BEVERAGE_COPY: LabelPageCopy = {
  Details: BeverageDetails,
  introFacts: ["Custom sizes from 0.75 to 12 inches", "Roll and sheet options", "Free digital proof before printing"],
  // The doc says business orders over $500 “can be paid by invoice”; checkout has no invoice option
  // (INVOICE_ON is off in lib/site.ts), so this page invites them to ask instead (2026-12-16).
  bulkParagraphs: [
    "There are no setup fees or plate charges. Customers with business orders over $500 can contact us to ask about invoice payment. For several flavours or designs, send us the quantity needed for each so we can confirm pricing.",
  ],
  stepsTitle: "Order your labels in four steps",
  steps: BEVERAGE_STEPS,
  faq: BEVERAGE_FAQ,
  orderLabel: "Order beverage labels",
};
