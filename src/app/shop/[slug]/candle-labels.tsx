import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

function CandleDetails() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="LABEL YOUR WHOLE CANDLE COLLECTION">
        <p>Keep your <strong>clear candle labels</strong> branding consistent across containers, scents and packaging. Create <strong>labels for candles</strong> that make each product easy to recognise while giving the collection a shared look.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Candle jars</h3>
            <p>Size your <strong>candle jar labels</strong> for the usable area of the glass, leaving clearance around curves and the base. Use the front panel for your brand, scent name and collection details.</p>
          </div>
          <div>
            <h3>Candle tins</h3>
            <p>Coordinate the lid and side designs so customers can identify the scent whether the tin is displayed upright or stacked.</p>
          </div>
          <div>
            <h3>Lids and gift packaging</h3>
            <p>Add a matching sticker to lids, boxes, tissue paper or bags to carry your branding through the finished package.</p>
          </div>
          <div>
            <h3>Wax melts</h3>
            <p>Create labels for clamshells, sleeves and boxes, with space for scent names, product details and the care information you supply.</p>
          </div>
          <div>
            <h3>Diffusers</h3>
            <p>Extend the same design style to diffuser bottles and boxes. Tell us about possible contact with fragrance oils before choosing a material.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="candle-materials-title" title="CHOOSE THE RIGHT MATERIAL FOR YOUR CANDLE LABELS">
        <p>Start with the container surface and the appearance you want. Consider handling, moisture and possible contact with wax or fragrance oils before selecting a material.</p>
        <div className="pdp-label-grid">
          <p><strong>White BOPP:</strong> An opaque, waterproof film that provides a solid background for text and artwork</p>
          <p><strong>Clear BOPP:</strong> A transparent, waterproof film that leaves the container visible through unprinted areas</p>
          <p><strong>White paper:</strong> A bright white surface for dry jars, tins and outer packaging</p>
          <p><strong>Kraft paper:</strong> A natural brown surface for dry packaging and simple designs with dark artwork</p>
          <p><strong>Metallic silver:</strong> A reflective silver background for decorative details and special collections</p>
          <p><strong>Metallic gold:</strong> A warm metallic background for gift ranges and distinctive branding</p>
        </div>
        <div className="pdp-label-links">
          <CopyLink href="/contact">Ask about materials</CopyLink>
        </div>
      </CopySection>

      <CopySection headingId="candle-finishes-title" title="CREATE LUXURY CANDLE LABELS THAT FIT YOUR BRAND">
        <p>The material, finish and artwork should work with the vessel. A simple design can look distinctive when its proportions, spacing and colours suit the container.</p>
        <div className="pdp-label-grid">
          <div>
            <h3>Matte</h3>
            <p>A lower-shine finish that complements restrained colours, fine illustration and simple typography.</p>
          </div>
          <div>
            <h3>Gloss</h3>
            <p>A reflective finish for colourful artwork, photography and designs that benefit from extra shine.</p>
          </div>
          <div>
            <h3>Metallic</h3>
            <p>Silver and gold backgrounds add reflective details to gift collections, seasonal releases and statement packaging.</p>
          </div>
          <div>
            <h3>Clear</h3>
            <p>Keep more of the vessel visible around your artwork. A useful option when the glass colour or container is part of the design.</p>
          </div>
          <div>
            <h3>Uncoated paper</h3>
            <p>White paper and kraft offer a paper feel for dry packaging. Use them to complement understated or handmade branding.</p>
          </div>
        </div>
      </CopySection>

      <CopySection headingId="candle-sizing-title" title="GET THE FIT RIGHT BEFORE PRINTING">
        <p>Choose die-cut, circle or square shapes, with dimensions from 0.75 to 12 inches.</p>
        <div className="pdp-label-grid">
          <p><strong>For the front:</strong> Measure the straight, usable area of the jar or tin. Keep the label clear of shoulders, seams and strongly curved surfaces.</p>
          <p><strong>For the lid:</strong> Measure the flat section inside any raised rim. A circle can work well on a round lid, provided it fits within that area.</p>
          <p><strong>For the base:</strong> Measure the available flat surface and allow enough room for readable care and safety information.</p>
        </div>
      </CopySection>

      <CopySection headingId="candle-stickers-title" title="CANDLE STICKERS FOR THE FINISHING TOUCHES">
        <p>Use <strong>custom candle stickers</strong> to connect your jar, lid and outer packaging. Repeat a logo, scent illustration or collection detail without putting the full front design on every surface.</p>
        <p>For weddings, events and gifts, create <strong>personalized candle labels</strong> with names, dates or a short message. If you need several versions, share the artwork and quantity required for each so we can confirm pricing.</p>
        <div className="pdp-label-links">
          <CopyLink href="#customize-order">Create your design</CopyLink>
        </div>
      </CopySection>

      <LabelFormats
        headingId="candle-formats-title"
        title="CHOOSE ROLLS OR SHEETS FOR YOUR WORKSPACE"
        rollCopy="Useful for repeated production runs, hand dispensers and compatible applicators. If you use a machine, share its core size, maximum roll diameter and unwind requirements before ordering."
        sheetCopy="Convenient for small collections, samples and products labelled by hand. Sheets store flat and let you peel individual labels as you finish each candle."
      />

      <CopySection headingId="candle-care-title" title="KEEP CARE INFORMATION SEPARATE AND READABLE">
        <p>Use <strong>candle warning labels</strong> on a suitable base area or another clearly accessible part of the packaging. This gives your care and safety information its own space while keeping the front design focused on your brand.</p>
        <p>Supply the wording and symbols appropriate to your product, along with any usage instructions you want printed. Check that the text remains readable at the final label size.</p>
        <p><strong>You are responsible for confirming the accuracy and suitability of your safety information and any applicable requirements. Our artwork check and digital proof do not certify safety or legal compliance.</strong></p>
      </CopySection>
    </div>
  );
}

const CANDLE_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. CHOOSE YOUR OPTIONS",
    body: "Select your shape, material, finish and format. Enter the width, height and quantity to see your price.",
    facts: ["Sizes from 0.75 to 12 inches", "Six materials available", "Pricing updates as you choose"],
  },
  {
    icon: "upload",
    title: "2. SHARE YOUR ARTWORK",
    body: "Upload your finished design or choose “Design it for me.” Share your logo, scent names, wording and preferred look, including any separate lid or base designs.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Send your artwork now or after ordering"],
  },
  {
    icon: "proof",
    title: "3. REVIEW YOUR FREE PROOF",
    body: "We check your artwork and send a digital proof within 12–24 hours. Review the scent names, spelling, dimensions, layout and cut line before approving.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. WE PRINT AND SHIP",
    body: "After proof approval and payment, we print, pack and ship your order within 2–4 business days. Shipping transit time is additional.",
    facts: ["Printed in Bolton, Ontario", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

const CANDLE_FAQ: FaqItem[] = [
  {
    q: "1. Which material should I choose for my candle packaging?",
    a: "Choose based on the container, handling conditions and appearance you want. Paper and kraft suit dry applications, BOPP offers a waterproof film surface, and metallic options provide a reflective background. Share any heat or fragrance-oil exposure before ordering.",
  },
  {
    q: "2. Are the labels heat-resistant?",
    a: "We have not specified a verified heat rating for these materials. Contact us with your container and temperature requirements before ordering. Suitability should be tested on your finished product rather than assumed.",
  },
  {
    q: "3. Can I order matching front, lid and base designs?",
    a: "Yes. Prepare each design at its required dimensions and tell us the quantity needed for each. We’ll confirm the order setup and provide proofs for review.",
  },
  {
    q: "4. How do I measure a curved candle jar?",
    a: "Measure the area where the label will sit, then test a paper cutout on the jar. If it wrinkles, lifts or overlaps a curve, reduce the size or contact us about a different shape.",
  },
  {
    q: "5. Can you print small quantities for a new collection?",
    a: "Enter your dimensions and quantity on the product page to see the available options and price. For several scents, tell us how many labels you need for each design.",
  },
  {
    q: "6. Can I include different scent names in one order?",
    a: "Yes. Send each version and its quantity so we can confirm pricing. A combined order total does not automatically give every design the same bulk rate.",
  },
  {
    q: "7. Can you help create my artwork?",
    a: "Yes. Our candle label printing service includes the option to request design help. Choose “Design it for me” and share your logo, wording, colours and examples of the look you want.",
  },
  {
    q: "8. Will my proof show the exact printed finish?",
    a: "Your digital proof shows the layout, dimensions and cut line. Screen colours can differ from print, and metallic, clear, gloss and matte effects cannot be represented exactly on screen.",
  },
  {
    q: "9. Do you supply the safety wording for my candle?",
    a: "Supply safety wording and symbols that are appropriate to your product and selling market. We can incorporate them into the artwork, but we do not certify that the content meets safety or legal requirements.",
  },
  {
    q: "10. How long will my order take?",
    a: "Orders typically ship within 2–4 business days after proof approval and payment. Delivery time depends on your location. Contact us before ordering if you have a market, launch or wholesale deadline.",
  },
];

export const CANDLE_COPY: LabelPageCopy = {
  Details: CandleDetails,
  bulkParagraphs: [
    "See your price as you select your quantity, with no setup fees or plate charges. Business orders over $500 can be paid by invoice.",
    "Ordering several scents? Send the quantity needed for each design. We’ll confirm pricing for the separate versions.",
  ],
  stepsTitle: "HOW TO ORDER YOUR CUSTOM CANDLE LABELS",
  steps: CANDLE_STEPS,
  faq: CANDLE_FAQ,
  orderLabel: "Order candle labels",
};
