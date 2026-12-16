import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

/*
 * The circle labels & seals page in the words of the client's SEO content document ("Circle Labels
 * page.docx", with its PDF, 2026-12-16). The doc's order: branding and packaging, packaging uses,
 * materials, diameters, finishes, rolls or sheets, logo stickers, then the bulk slider, the four
 * steps, the questions and the closing call (`cta` in products.ts).
 */

function CircleDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Custom circle stickers for your brand.">
        <p>Carry your branding across plain packaging without printing directly onto every bag or box. Use <strong>custom packaging stickers</strong> for logos, short messages, product names and seasonal artwork.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Product branding</h3>
            <p>Place <strong>circle stickers</strong> on suitable jars, tins, pouches and cartons. Keep the design simple enough for the product name and logo to remain clear at your chosen size.</p>
          </div>
          <div>
            <h3>Customer orders</h3>
            <p>Add <strong>custom round stickers</strong> to tissue paper, mailers and thank-you cards to bring the same visual identity through the finished order.</p>
          </div>
          <div>
            <h3>Gifts and events</h3>
            <p>Create <strong>personalized circle labels</strong> with names, dates or messages for wedding favours, corporate gifts and event packaging.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="circle-packaging-title" title="Round labels for jars, bags & boxes">
        <div className="pdp-label-grid">
          <div>
            <h3>Jar lids</h3>
            <p>Create <strong>honey jar labels</strong> for the flat area of your lids, with your brand and variety easy to identify. Matching <strong>jam jar labels</strong> can distinguish flavours across a collection.</p>
          </div>
          <div>
            <h3>Paper bags</h3>
            <p>Use <strong>round label stickers</strong> to finish folded bags or add branding to the front panel. Check the label size against the fold and packaging surface before ordering.</p>
          </div>
          <div>
            <h3>Gift boxes</h3>
            <p>Place <strong>circular stickers</strong> on lids, sleeves or wrapping for a coordinated finish across gift sets and individual products.</p>
          </div>
          <div>
            <h3>Tins and containers</h3>
            <p>Size <strong>circular labels</strong> for flat lids or suitable side panels, keeping them clear of raised rims and sharply curved surfaces.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="circle-materials-title" title="Choose the right material for your circle labels">
        <p>Consider the surface, handling conditions and appearance you want before choosing your material.</p>
        <div className="pdp-label-grid">
          <p><strong>White BOPP</strong>: An opaque, waterproof film that provides a solid background for artwork</p>
          <p><strong>Clear BOPP</strong>: A transparent, waterproof film that leaves packaging visible through unprinted areas</p>
          <p><strong>White paper</strong>: A bright surface for dry bags, boxes, jars and gift packaging</p>
          <p><strong>Kraft paper</strong>: Natural brown paper for dry packaging and designs with dark artwork</p>
          <p><strong>Metallic silver</strong>: A reflective silver background for logos, gift packaging and decorative details</p>
          <p><strong>Metallic gold</strong>: A warm metallic background for special collections and gift packaging</p>
        </div>
        <div className="pdp-label-note">
          <h3>White, clear or kraft?</h3>
          <p>Choose <strong>white circle labels</strong> when you want an opaque background that separates your artwork from the packaging colour.</p>
          <p>For <strong>clear circle labels</strong>, consider how the container beneath will affect the appearance of text and graphics.</p>
          <p>Choose <strong>kraft circle labels</strong> for a natural brown background on dry packaging. Dark ink provides clear contrast.</p>
          <div className="pdp-label-links">
            <CopyLink href="/contact">Get help choosing</CopyLink>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="circle-sizes-title" title="Custom round labels in the diameter you need">
        <p>Choose a diameter from 0.75 to 12 inches. For a circle, the width and height are equal, so enter the same measurement in both fields if the order form asks for each.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Smaller designs</h3>
            <p>Use <strong>small circle labels</strong> for compact logos, flavour identifiers and small lids. Keep wording brief and avoid squeezing detailed information into a space where it becomes difficult to read.</p>
          </div>
          <div>
            <h3>Larger designs</h3>
            <p>Choose <strong>large circle labels</strong> for wider lids, presentation boxes and prominent branding. Check that the full circle sits within the usable surface.</p>
          </div>
          <div>
            <h3>Check the fit first</h3>
            <p>Cut a paper circle to your intended diameter and place it on the actual packaging. Leave clearance around lid rims, seams and curves.</p>
          </div>
        </div>
        <p>Need a shape other than a circle? Explore the die-cut and square options in our wider label range.</p>
      </CopySection>

      <CopySection headingId="circle-finishes-title" title="Choose your finish: gloss, matte or uncoated">
        <div className="pdp-label-grid">
          <div>
            <h3>Gloss</h3>
            <p>A shiny finish that catches the light and complements colourful artwork, illustrations and photography.</p>
          </div>
          <div>
            <h3>Matte</h3>
            <p>A lower-shine finish for softer reflections, simple logos and understated designs.</p>
          </div>
          <div>
            <h3>Uncoated</h3>
            <p>A paper surface without a gloss or matte coating. Available on white paper and kraft for dry applications. Choose uncoated white paper when you need handwritten details.</p>
          </div>
        </div>
      </CopySection>

      <LabelFormats
        headingId="circle-formats-title"
        title="Choose rolls or sheets"
        rollCopy="Useful for repeated packing runs, hand dispensers and compatible applicators. Share any machine requirements before ordering so we can confirm the roll setup."
        sheetCopy="Convenient for smaller batches, personalised gifts and applying by hand. Sheets store flat and let you peel off individual designs as you pack."
      />

      <CopySection headingId="circle-logo-title" title="Put your logo on every order">
        <p>Use <strong>round logo stickers</strong> to connect your products, packaging and customer experience. A consistent design helps plain bags, boxes and wrapping look like part of the same brand.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Keep your logo recognisable</h3>
            <p>For <strong>circle logo stickers</strong>, choose a size that preserves the detail in your artwork. Fine lines and small lettering may need adjustment at smaller diameters.</p>
          </div>
          <div>
            <h3>Coordinate your packaging</h3>
            <p>Use <strong>logo circle labels</strong> across suitable lids, boxes and mailers, adjusting the diameter to fit each surface.</p>
          </div>
          <div>
            <h3>Add a personal message</h3>
            <p>Create <strong>personalized round labels</strong> with a thank-you, event date or collection name. Send the quantity required for each version so we can confirm pricing.</p>
          </div>
        </div>
      </CopySection>
    </div>
  );
}

const CIRCLE_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. Choose your options",
    body: "Enter your circle diameter, then select the material, finish, format and quantity. Your price updates as you choose.",
    facts: ["Diameters from 0.75 to 12 inches", "Six materials available", "See your price before ordering"],
  },
  {
    icon: "upload",
    title: "2. Share your artwork",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, wording and preferred look, including any versions you need.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your file now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. Review your free proof",
    body: "We check your artwork and send a digital proof within 12–24 hours. Review the diameter, wording, layout and cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. We print and ship",
    body: "After proof approval and payment, we print, pack and ship your order within 2–4 business days. Shipping transit time is additional.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const CIRCLE_FAQ: FaqItem[] = [
  {
    q: "1. How do I choose the correct diameter?",
    a: "Measure the flat area where the label will sit, then test a paper circle at that size. Leave space around lid rims, seams and curves so the label can sit flat.",
  },
  {
    q: "2. Can I use these as packaging seals?",
    a: "Yes, for decorative closures on suitable bags, wrapping and boxes. They are not described as tamper-evident seals, and they should not replace a secure primary closure.",
  },
  {
    q: "3. Which material should I choose for jar lids?",
    a: "Choose based on the lid surface and storage conditions. Paper and kraft suit dry applications, while white and clear BOPP provide waterproof film surfaces. Share any refrigeration, oil exposure, or frequent washing requirements before ordering.",
  },
  {
    q: "4. Will the labels stick to kraft bags and textured boxes?",
    a: "Adhesion depends on the surface texture, coating, and application conditions. Send packaging details before ordering, particularly for rough, coated or heavily textured materials.",
  },
  {
    q: "5. Can I order clear labels with my logo?",
    a: "Yes. Clear BOPP leaves the packaging visible through unprinted areas. Check the artwork against your actual packaging colour, especially when using light colours or small text.",
  },
  {
    q: "6. Are these the same as vinyl circle stickers?",
    a: "Vinyl is a separate sticker material from the six options listed on this page. If you specifically need vinyl, choose it from our sticker range or contact us before ordering. BOPP and vinyl should not be treated as interchangeable specifications.",
  },
  {
    q: "7. Can you help fit my logo inside a circle?",
    a: "Yes. Choose “Design it for me” or send your artwork for review. We can help adjust the layout and spacing, then send a digital proof for your approval.",
  },
  {
    q: "8. Can I order several designs together?",
    a: "Yes. Send each artwork version and the quantity required for it. We’ll confirm pricing and the order setup. Combined quantities do not automatically give every design the same bulk rate.",
  },
  {
    q: "9. Are rolls and sheets both available?",
    a: "Yes. Choose sheets for smaller batches and hand application, or rolls for repeated packing runs, dispensers, and compatible machines. Confirm equipment requirements before ordering for machine application.",
  },
  {
    q: "10. When will my order ship?",
    a: "Orders typically ship within 2-4 business days after proof approval and payment. Delivery time is additional. Contact us before ordering if you have a firm event, launch, or production deadline.",
  },
];

export const CIRCLE_COPY: LabelPageCopy = {
  Details: CircleDetails,
  introFacts: ["Custom diameters from 0.75 to 12 inches", "Six material options", "Rolls or sheets"],
  // The doc says business orders over $500 “can be paid by invoice”; checkout has no invoice option
  // (INVOICE_ON is off in lib/site.ts), so this page invites them to ask instead (2026-12-16).
  bulkParagraphs: [
    "See your price as you choose your quantity, with no setup fees or plate charges. Customers with business orders over $500 can contact us to ask about invoice payment.",
    "For wholesale quantities, multiple designs or more than 100,000 labels, send your requirements for a custom quote.",
  ],
  stepsTitle: "Order in four steps",
  steps: CIRCLE_STEPS,
  faq: CIRCLE_FAQ,
  orderLabel: "Start your order",
};
