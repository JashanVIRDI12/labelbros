import { CopyLink, CopySection, type LabelPageCopy } from "./label-page-copy";

/* The client's words (3in-custom-stickers page, 2026-12-27), used exactly as written. */

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Your design, printed on white vinyl">
        <p>Create custom vinyl stickers with an outline that follows your logo or illustration. The solid white material gives your artwork a consistent background, while the cut shape makes each design its own finished piece.</p>
        <p>Your 3 inch vinyl stickers measure three inches at their widest or tallest point. The other dimension follows your artwork’s proportions. A design twice as wide as it is tall, for example, would measure approximately 3 × 1.5 inches.</p>
        <p>Before ordering custom 3 inch stickers, print a paper version at actual size. Check that lettering remains readable and that the design fits where you plan to use it.</p>
      </CopySection>
      <CopySection headingId="pack-uses" title="Where to use 3 inch stickers">
        <div className="pdp-label-grid">
          <div><h3>Business branding</h3><p>Create custom logo stickers for customer orders, welcome packs and promotional handouts. Use a recognisable logo or a short message that stays clear at this size.</p></div>
          <div><h3>Events and giveaways</h3><p>Prepare personalized stickers for a launch, club event or small celebration. Include your event artwork, a campaign message or a design guests can take home.</p></div>
          <div><h3>Product packaging</h3><p>Add branding to suitable mailers, boxes and gift packaging. A sticker can help plain packaging carry the same identity as your products.</p></div>
          <div><h3>Merchandise and artwork</h3><p>Turn an illustration, character or slogan into 3 inch custom stickers for an artist table, online shop or limited release. A batch of 50 gives you a manageable quantity for trying a design.</p></div>
        </div>
      </CopySection>
      <CopySection headingId="pack-benefits" title="Benefits of custom die cut stickers">
        <div className="pdp-label-grid">
          <div><h3>Let the artwork define the shape</h3><p>The cut line follows your design, giving logos, illustrations and lettering their own outline. Review that outline on your proof before printing.</p></div>
          <div><h3>Keep each piece ready to share</h3><p>Individual die cut stickers are convenient to hand out, pack with an order or display as merchandise.</p></div>
          <div>
            <h3>Start with a small run</h3>
            <p>Use this bundle to introduce a design or prepare for a smaller event. If you later need bulk custom stickers, compare quantities in the main Vinyl Stickers range.</p>
            <CopyLink href="/shop/vinyl-stickers">Explore Vinyl Stickers</CopyLink>
          </div>
        </div>
      </CopySection>
    </div>
  );
}

function Glitter() {
  return (
    <div className="pdp-story pdp-label-details">
      <CopySection headingId="pack-glitter" title="Looking for a glitter finish?">
        <p>Explore custom glitter stickers for party favours, gift packaging and special releases. These sparkle stickers use glitter film to add a sparkling background to your artwork.</p>
        <p>Choose glitter die cut stickers for a shaped illustration or create personalized glitter stickers with an event name or message. For packaging projects, discuss custom glitter labels with our team.</p>
        <p>Our separate glitter sticker printing range also suits artwork intended as decorative glitter decals. Choose the glitter product to view its material, quantity and finish options.</p>
        <CopyLink href="/shop/glitter-stickers">Explore Glitter Stickers</CopyLink>
      </CopySection>
    </div>
  );
}

/** The brief's internal links that its copy doesn't already make. */
function MoreStickers() {
  return (
    <div className="pdp-more-cards pdp-label-links">
      <CopyLink href="/shop/event-stickers">Event &amp; promo stickers</CopyLink>
      <CopyLink href="/shop/sticker-sheets">Sticker sheets</CopyLink>
      <CopyLink href="/shop/custom-labels">Custom labels</CopyLink>
    </div>
  );
}

export const PACK_OF_50_COPY: LabelPageCopy = {
  heading: "50 custom 3 inch stickers",
  Details,
  AfterSteps: Glitter,
  More: MoreStickers,
  introFacts: ["50 stickers per pack, 3 inches along the longest side", "White vinyl, gloss or matte", "Free digital proof"],
  introOrderLabel: "Make this pack yours",
  customizeTitle: "Make these 50 stickers yours",
  customize: ["Your pack size, material and dimensions are already set. Choose your finish, select the number of packs and share your artwork."],
  customizeFacts: [
    ["Quantity", "50 stickers per pack"],
    ["Material", "White vinyl"],
    ["Shape", "Die-cut around your artwork"],
    ["Size", "3 inches along the longest side"],
    ["Finish", "Gloss or matte"],
    ["Artwork", "Upload your design, request design help or send your file later"],
    ["Proof", "Free digital proof for approval before printing"],
  ],
  customizeNote: "Choose gloss for a shiny appearance or matte for softer reflections. Both options use the same white vinyl background.",
  bulkParagraphs: [],
  stepsTitle: "How to order your stickers",
  orderLabel: "Order your pack",
  closingLink: { href: "/contact", label: "Get design help" },
  steps: [
    { icon: "size", title: "Choose your finish and pack quantity", body: "Select gloss or matte and choose how many packs you need. Each pack contains 50 white vinyl stickers at the fixed three-inch size." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload your artwork or choose “Design it for me.” Share your logo, wording and preferred look. For personalized 3 inch stickers, include the exact name or message you want printed. If you need several artwork versions, contact us to confirm the order setup. Accepted files: PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD, up to 4 MB. You can also select “Send it later” if your file is still in progress." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Review the dimensions, spelling, border and cut line, then request changes or approve the design." },
    { icon: "ship", title: "Printed, packed and on the way", body: "We print, cut and ship your order from Bolton, Ontario, within 2–4 business days after proof approval. Delivery time is additional. Canadian orders over $100 qualify for free shipping. Ask about next-day production if you have a deadline." },
  ],
  faq: [
    { q: "1. Does every sticker measure 3 × 3 inches?", a: "The size is three inches along the longest side. The other dimension depends on your artwork’s proportions, so a wide or tall design may measure less than three inches in one direction. Check the dimensions on your proof before approving." },
    { q: "2. Can I choose 3 inch round stickers or 3 inch square stickers?", a: "This bundle is configured for a die-cut outline around your artwork. If you specifically want to select circle or square as a standard shape, use the main Vinyl Stickers configurator and choose the three-inch size." },
    { q: "3. How many stickers are included?", a: "Each pack contains 50. Increase the pack quantity if you need more copies. For a larger production run, compare the quantity options in the main vinyl range." },
    { q: "4. Can I mix different designs within one pack?", a: "Send us the designs and quantities you need before ordering. The bundle page does not specify a mixed-design option, so we’ll confirm the appropriate order setup and pricing." },
    { q: "5. Which finish should I choose?", a: "Gloss gives the surface more shine. Matte reduces glare for a softer appearance. Choose based on how you want the artwork to look under light." },
    { q: "6. Can you help prepare my artwork?", a: "Yes. Choose “Design it for me” and share your logo, wording and ideas. You’ll receive a digital proof to check before printing." },
    { q: "7. Does this bundle include glitter vinyl stickers?", a: "The bundle contains white vinyl. If you need custom glitter vinyl stickers, contact us with your material requirements. The separate glitter product is described as glitter film, and its suitability should be confirmed for your intended use." },
    { q: "8. Can I order die cut stickers Canada-wide?", a: "Yes. We print in Bolton, Ontario, and ship across Canada. Canadian orders over $100 qualify for free shipping. Your order displays the applicable shipping charge before purchase." },
    { q: "9. Can I order before my design is ready?", a: "Yes. Select “Send it later” and provide your file after ordering. We’ll prepare the proof once we have the artwork or design instructions." },
    { q: "10. When will my order ship?", a: "Orders ship within 2–4 business days after proof approval. Transit time depends on your destination and shipping service. Contact us before ordering if you have a fixed event date." },
  ],
};
