import { CopySection, MoreCards, type LabelPageCopy } from "./label-page-copy";

/* The client's words (Glitter-stickers page, 2026-12-26), used exactly as written. */

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Glitter stickers. Give your design some sparkle.">
        <p>Glitter film catches light across the surface, adding a sparkling background to your artwork. A simple logo can leave more of the material visible, while bold illustrations make the effect part of a larger design.</p>
        <p>Use sparkle stickers for a seasonal release, a party theme or a giveaway people can add to their collection. Keep lettering clear and leave enough space around important details so the design remains easy to read.</p>
      </CopySection>
      <CopySection headingId="glitter-benefits" title="Benefits of a glitter finish">
        <div className="pdp-label-grid">
          <div><h3>Give familiar branding a different look</h3><p>Use the same logo from your everyday packaging with a glitter background for a celebration, collaboration or special edition.</p></div>
          <div><h3>Create merchandise from your artwork</h3><p>Turn a character, illustration or short phrase into a sticker customers can buy, collect or receive with an order.</p></div>
          <div><h3>Customise the shape and scale</h3><p>Choose a compact circle for gift bags or a larger die-cut design for detailed artwork. Test your design at actual size before ordering.</p></div>
          <div><h3>Coordinate a campaign</h3><p>Use the same artwork across giveaways, event packaging, and promotional materials for a consistent look.</p></div>
        </div>
      </CopySection>
      <CopySection headingId="glitter-uses" title="Where to use your stickers">
        <div className="pdp-label-grid">
          <p><strong>Product packaging:</strong> Add a logo or collection name to suitable boxes, sleeves and mailers.</p>
          <p><strong>Party favours:</strong> Create personalized glitter stickers with names, dates or a message for favour bags and gift boxes.</p>
          <p><strong>Merchandise:</strong> Print illustrations, characters or slogans for artist merch and limited drops.</p>
          <p><strong>Promotional giveaways:</strong> Include a branded design in event bags, launch kits or customer orders.</p>
          <p><strong>Retail gifts:</strong> Add a decorative detail to gift packaging or presentation boxes.</p>
          <p><strong>Personal collections:</strong> Create glitter decals featuring your own artwork for suitable notebooks, cases and display surfaces.</p>
        </div>
      </CopySection>
      <CopySection headingId="glitter-business" title="Branding and packaging for your business">
        <p>Use custom glitter labels to distinguish a special release or give gift packaging its own identity. A bakery might add a celebratory logo to a cake box, while an artist could include a matching sticker with each print.</p>
        <p>For glitter sticker printing, send the artwork at its intended size and tell us which details matter most. Dark lettering, clear outlines and well-spaced elements can help the design remain readable against the sparkling background.</p>
      </CopySection>
      <CopySection headingId="glitter-specs" title="Product specifications">
        <dl className="pdp-specs">
          <div><dt>Material</dt><dd>Glitter film</dd></div>
          <div><dt>Finish</dt><dd>Gloss</dd></div>
          <div><dt>Shapes</dt><dd>Die-cut, circle and square</dd></div>
          <div><dt>Size</dt><dd>1–24 inches along the longest side, with artwork kept in proportion</dd></div>
          <div><dt>Quantity</dt><dd>Custom quantities from 25, with preset options available</dd></div>
          <div><dt>Artwork</dt><dd>Upload your file, request design help or send the file later</dd></div>
          <div><dt>Accepted files</dt><dd>PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD, up to 4 MB</dd></div>
          <div><dt>Proof</dt><dd>Free digital proof for approval before printing</dd></div>
        </dl>
      </CopySection>
    </div>
  );
}

function MoreStickers() {
  return (
    <MoreCards
      items={[
        { name: "Vinyl Stickers", text: "A solid white background for logos and illustrations, available in gloss or matte.", href: "/shop/vinyl-stickers" },
        { name: "Clear Stickers", text: "Transparent material that lets the surface show through unprinted areas.", href: "/shop/clear-stickers" },
        { name: "Holographic Stickers", text: "A reflective rainbow effect that shifts with light and viewing angle.", href: "/shop/holographic-stickers" },
        { name: "Kraft Paper Stickers", text: "Natural brown, uncoated paper for dry packaging and gift wrapping.", href: "/shop/kraft-stickers" },
      ]}
    />
  );
}

export const GLITTER_COPY: LabelPageCopy = {
  Details,
  More: MoreStickers,
  introFacts: ["Glitter film with a gloss finish", "Die-cut, circle or square", "Free digital proof"],
  introOrderLabel: "Customize your stickers",
  customize: [
    "Choose glitter die cut stickers to follow the outline of your artwork, or select a circle or square for a regular shape.",
    "Sizes range from 1 to 24 inches along the longest side, with your artwork kept in proportion. Choose a preset quantity or enter a custom quantity of 25 or more. Your order total and price per sticker update as you choose.",
  ],
  bulkParagraphs: [],
  stepsTitle: "How to order glitter stickers.",
  orderLabel: "Customize your stickers",
  steps: [
    { icon: "size", title: "Choose your size and style", body: "Select die-cut, circle or square, then choose your size and quantity. This product comes in glitter material with a gloss finish. Check both dimensions in the preview. Use the actual-size paper test to see how the design fits your packaging or intended surface." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload your artwork or choose “Design it for me.” Share your logo, wording, preferred look and how you plan to use the stickers. Still finishing the design? Select “Send it later” when placing your order." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Review the wording, dimensions, border and cut line, then request adjustments or approve the design. Your proof shows the layout. The printed glitter effect will change as it catches the light." },
    { icon: "ship", title: "Printed, packed and on the way", body: "We print, cut and ship your order from Bolton, Ontario, within 2–4 business days after proof approval. Delivery time is additional. Shipping is free within Canada on orders over $100. If you’re working to a deadline, ask about next-day production." },
  ],
  faq: [
    { q: "1. How does the glitter effect work?", a: "Your artwork is printed on glitter film, which sparkles as it catches the light. The material forms part of the design’s background, with a gloss finish completing the appearance." },
    { q: "2. Are these glitter vinyl stickers?", a: "The product specification identifies the material as glitter film. If you specifically need custom glitter vinyl stickers for a project, send us the required material specification and intended application so we can confirm suitability before ordering." },
    { q: "3. What shapes and sizes can I order?", a: "Choose die-cut, circle or square, with sizes from 1 to 24 inches along the longest side. Your artwork keeps its proportions. For example, a design twice as wide as it is tall measures 4 × 2 inches when you select a 4-inch size." },
    { q: "4. What artwork should I send, and when will I receive my proof?", a: "Send the original vector file for logos and lettering where possible, or a sharp image at the intended print size. We accept PDF, AI, EPS, SVG, PNG, JPG, TIF and PSD files up to 4 MB. Your free digital proof is prepared within 12–24 hours. Check small text, outlines and spacing carefully before approval." },
    { q: "5. Can I use them on bottles or outdoors?", a: "Tell us about the surface and expected conditions before ordering for drinkware, outdoor exposure or repeated washing. We’ll check the available material’s suitability for your application." },
    { q: "6. Can I order die cut stickers Canada-wide?", a: "Yes. We print in Bolton, Ontario, with shipping across Canada. Canadian orders over $100 qualify for free shipping. Select your size, shape and quantity online to see the price before checkout." },
  ],
};
