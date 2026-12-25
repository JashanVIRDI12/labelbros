import { CopyLink, CopySection, MoreCards, type LabelPageCopy } from "./label-page-copy";

/* The client's words (Clear-stickers page, 2026-12-26), used exactly as written. */

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Clear stickers that make the surface part of the design">
        <p>Let the colour of a bottle, the contents of a jar or the texture of packaging show around your artwork. Clear vinyl stickers stay transparent in unprinted areas, helping the design sit naturally on the surface.</p>
        <p>On glass, a compact logo leaves more of the contents visible. On a coloured container, simple lettering can make the packaging itself part of the colour palette. On windows, leave open space around the design so the view through the glass remains visible.</p>
      </CopySection>
      <CopySection headingId="clear-what" title="What are transparent stickers?">
        <p>They are printed adhesive designs on a see-through material. The unprinted areas reveal the surface beneath, allowing your artwork to appear without a white rectangular or circular background.</p>
        <p>Businesses use clear labels when the container’s appearance matters, such as a distinctive glass jar, a coloured cosmetic bottle or a presentation box.</p>
      </CopySection>
      <CopySection headingId="clear-benefits" title="Benefits of custom clear vinyl stickers">
        <div className="pdp-label-grid">
          <div><h3>Keep the packaging visible</h3><p>Show more of the container, its colour or the product inside. This is useful when your packaging already has a distinctive appearance.</p></div>
          <div><h3>Carry your branding across different items</h3><p>Use clear logo stickers on suitable bottles, jars, display surfaces and gift packaging to repeat your branding across the range.</p></div>
          <div><h3>Choose an outline that suits your artwork</h3><p>A die-cut shape can follow an illustration or wordmark, while circles and squares provide a consistent format across several designs.</p></div>
          <div><h3>Create a simple packaging finish</h3><p>Use custom clear labels for a logo, product name or short message where you want the packaging to remain part of the overall look.</p></div>
        </div>
      </CopySection>
      <CopySection headingId="clear-uses" title="Where can you use transparent vinyl stickers?">
        <div className="pdp-label-grid">
          <p><strong>Glass jars:</strong> Keep the artwork within the usable panel and check how it looks against the contents.</p>
          <p><strong>Bottles:</strong> Avoid shoulders, ridges and sharp curves. Test the dimensions on the actual bottle.</p>
          <p><strong>Cosmetic containers:</strong> Check small text against the container colour, especially on dark or tinted packaging.</p>
          <p><strong>Windows:</strong> Consider the background behind the glass and the direction from which customers will view the design.</p>
          <p><strong>Product boxes:</strong> Use suitable smooth surfaces and check adhesion on coated or textured packaging.</p>
          <p><strong>Retail displays:</strong> Add logos, product names or promotional artwork to suitable display panels.</p>
          <p><strong>Promotional materials:</strong> Coordinate event packaging, giveaway containers and presentation items with the same design.</p>
        </div>
      </CopySection>
      <CopySection headingId="clear-specs" title="Product specifications">
        <dl className="pdp-specs">
          <div><dt>Material</dt><dd>Clear vinyl</dd></div>
          <div><dt>Finish</dt><dd>Gloss</dd></div>
          <div><dt>Shapes</dt><dd>Die-cut, circle and square</dd></div>
          <div><dt>Size</dt><dd>1–24 inches along the longest side, with artwork kept in proportion</dd></div>
          <div><dt>Quantity</dt><dd>Custom quantities from 10, with preset options available</dd></div>
          <div><dt>Artwork</dt><dd>Upload your design, request design help or send your file later</dd></div>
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
        { name: "Vinyl Stickers", text: "A solid white background for logos, illustrations and promotional artwork, available in gloss or matte.", href: "/shop/vinyl-stickers" },
        { name: "Holographic Stickers", text: "A reflective rainbow effect for merch, limited releases and giveaways.", href: "/shop/holographic-stickers" },
        { name: "Kraft Paper Stickers", text: "Natural brown, uncoated paper for dry packaging, gift wrap and thank-you messages.", href: "/shop/kraft-stickers" },
      ]}
    >
      {/* the brief's internal links that its copy doesn't already make */}
      <CopyLink href="/shop/custom-labels">Custom product labels</CopyLink>
      <CopyLink href="/">Custom stickers and labels</CopyLink>
    </MoreCards>
  );
}

export const CLEAR_COPY: LabelPageCopy = {
  Details,
  More: MoreStickers,
  introFacts: ["Transparent vinyl with a gloss finish", "Die-cut, circle or square", "Free digital proof"],
  introOrderLabel: "Customize your stickers",
  customize: [
    "Choose clear die cut stickers to follow the outline of your artwork, or select a circle or square for a regular shape. Your price updates as you choose your size and quantity.",
    "For custom transparent stickers, consider the surface as part of the artwork. Share a photo or description of the bottle, window or package when submitting your design so we can review contrast and placement.",
  ],
  bulkParagraphs: [],
  stepsTitle: "How to order clear stickers",
  orderLabel: "Customize your stickers",
  steps: [
    { icon: "size", title: "Choose your size and style", body: "Select die-cut, circle or square, then choose your size and quantity. The size is measured along the longest side, while the other dimension follows your artwork’s proportions. Use an actual-size paper test to check the fit before ordering." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload your artwork or choose “Design it for me.” Share your logo, wording and preferred look, along with the surface colour and intended application. Still finishing the file? Select “Send it later” when ordering." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Review the wording, dimensions, placement and cut line, then request changes or approve it for printing. The proof shows the layout. The surface beneath the finished sticker will also affect how the design looks." },
    { icon: "ship", title: "Printed, packed and on the way", body: "We print, cut and ship your order from Bolton, Ontario, within 2–4 business days after proof approval. Delivery time is additional, and Canadian shipping is free on orders over $100. If you’re on a deadline, ask about next-day production." },
  ],
  faq: [
    { q: "1. Will the whole sticker be transparent?", a: "Unprinted areas remain transparent. Printed areas display your artwork, and their appearance can be influenced by the colour and surface beneath. Include the intended packaging colour when submitting your design." },
    { q: "2. What shapes and sizes can I order?", a: "Choose die-cut, circle or square, with sizes from 1 to 24 inches along the longest side. The artwork keeps its proportions. Check both dimensions in the preview and proof before approving." },
    { q: "3. What artwork should I upload?", a: "Send the original vector file for logos and lettering where possible. For images, use a sharp file at the intended print size. We accept PDF, AI, EPS, SVG, PNG, JPG, TIF and PSD files up to 4 MB. If your design includes white elements or depends on light colours showing clearly against dark packaging, ask us to confirm the printing setup before ordering." },
    { q: "4. Can I use these as clear waterproof stickers?", a: "Tell us about the application before ordering for regular washing, prolonged water exposure or outdoor use. Include the surface, expected temperature and cleaning method so we can confirm suitability for your requirements." },
    { q: "5. How soon will I receive my proof and order?", a: "Your free digital proof is prepared within 12–24 hours. After approval, orders print and ship within 2–4 business days. Transit time depends on your destination and shipping service." },
    { q: "6. Can I order custom stickers Canada-wide?", a: "Yes. We print in Bolton, Ontario, with free shipping within Canada on orders over $100. Choose your specifications online to see your order price before checkout." },
  ],
};
