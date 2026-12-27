import { CopyLink, CopySection, type LabelPageCopy } from "./label-page-copy";

/* The client's words (Metallic-stickers page, 2026-12-27), used exactly as written. */

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="about-title" title="Silver & gold stickers. Showcase your brand in metallic.">
        <p>A reflective background gives a familiar logo a different appearance. Leave space around your artwork to reveal more of the brushed material, or pair the surface with bold lettering and clear outlines.</p>
        <p>Choose silver stickers for a cool-toned design, or use gold to complement warmer packaging colours. As metallic labels, both options can coordinate product names, logos and collection details across a range.</p>
        <p>If you’re comparing gold foil stickers, consider whether you want an all-over metallic background or metallic details applied to selected parts of the artwork. Share the appearance you want so we can confirm the right approach.</p>
      </CopySection>
      <CopySection headingId="metallic-benefits" title="Benefits of a metallic finish">
        <div className="pdp-label-grid">
          <div><h3>Give special releases their own identity</h3><p>Keep your existing logo and change the background material for an anniversary, seasonal collection or limited edition.</p></div>
          <div><h3>Add branding to plain packaging</h3><p>Use a compact logo or product name on suitable boxes, sleeves and gift packaging without printing directly onto every package.</p></div>
          <div><h3>Match the design to the surface</h3><p>Choose the shape, size and finish to suit the item. A small circle can finish a gift box, while a larger die-cut design gives an illustration more room.</p></div>
          <div><h3>Coordinate products and promotions</h3><p>Repeat the same visual style across packaging, event giveaways and merchandise so the collection feels connected.</p></div>
        </div>
      </CopySection>
      <CopySection headingId="metallic-compare" title="Gold or silver? Choose your metallic background.">
        <table className="pdp-label-table" aria-labelledby="metallic-compare">
          <thead>
            <tr><th scope="col">Option</th><th scope="col">Appearance</th><th scope="col">Packaging ideas</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Metallic gold</th><td>A warm, brushed metallic background</td><td>Gold labels for candle collections, gift boxes, speciality foods and event packaging</td></tr>
            <tr><th scope="row">Metallic silver</th><td>A cool, brushed metallic background</td><td>Silver labels for cosmetics, spirits packaging, contemporary branding and promotional designs</td></tr>
          </tbody>
        </table>
        <p><strong>Gloss</strong> adds shine and stronger reflections. <strong>Matte</strong> softens the surface shine for a more subdued appearance.</p>
        <p>Choose custom gold stickers or a silver design based on the colours of your packaging and artwork. Check fine lettering against the reflective background at the intended print size.</p>
      </CopySection>
      <CopySection headingId="metallic-uses" title="Where to use metallic stickers">
        <div className="pdp-label-grid">
          <p><strong>Product packaging:</strong> Add logos, product names or collection details to suitable boxes and sleeves.</p>
          <p><strong>Gift boxes:</strong> Finish a presentation box with a branded circle or die-cut design.</p>
          <p><strong>Candle jars:</strong> Coordinate a front logo with outer packaging. Share heat and surface requirements before ordering.</p>
          <p><strong>Cosmetic packaging:</strong> Distinguish collections or product variants on bottles, jars and cartons.</p>
          <p><strong>Bottles:</strong> Fit artwork within the usable panel, clear of shoulders, seams and curves.</p>
          <p><strong>Promotional giveaways:</strong> Print a recognisable logo or illustration for launch kits and event bags.</p>
          <p><strong>Merchandise:</strong> Create collectible artwork for artist releases and branded merchandise.</p>
        </div>
      </CopySection>
      <CopySection headingId="metallic-business" title="Branding that carries through the package">
        <p>Use the metallic background consistently across your logo, collection name and promotional artwork. For example, a candle business could pair a gold logo sticker on its gift box with matching artwork on a customer thank-you card.</p>
        <p>For metallic sticker printing, keep small lettering clear and leave space around important details. Tell us which colours need to remain consistent and where you want the metallic material to show. Printed colours can appear different against gold or silver.</p>
      </CopySection>
      <CopySection headingId="metallic-specs" title="Product specifications">
        <dl className="pdp-specs">
          <div><dt>Materials</dt><dd>Brushed metallic gold or metallic silver</dd></div>
          <div><dt>Finishes</dt><dd>Gloss or matte</dd></div>
          <div><dt>Shapes</dt><dd>Die-cut, circle or square</dd></div>
          <div><dt>Size</dt><dd>1–24 inches along the longest side, with artwork kept in proportion</dd></div>
          <div><dt>Quantity</dt><dd>Custom quantities from 10, with preset options available</dd></div>
          <div><dt>Artwork</dt><dd>Upload a file, request design help or send your file later</dd></div>
          <div><dt>Accepted files</dt><dd>PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD, up to 4 MB</dd></div>
          <div><dt>Proof</dt><dd>Free digital proof for approval before printing</dd></div>
        </dl>
      </CopySection>
    </div>
  );
}

/** The brief's internal links, which its copy doesn't make itself. */
function MoreStickers() {
  return (
    <div className="pdp-more-cards pdp-label-links">
      <CopyLink href="/shop/glitter-stickers">Glitter stickers</CopyLink>
      <CopyLink href="/shop/holographic-stickers">Holographic stickers</CopyLink>
      <CopyLink href="/shop/clear-stickers">Clear stickers</CopyLink>
      <CopyLink href="/shop/kraft-stickers">Kraft paper stickers</CopyLink>
      <CopyLink href="/shop/vinyl-stickers">Vinyl stickers</CopyLink>
      <CopyLink href="/shop/roll-labels">Roll labels</CopyLink>
    </div>
  );
}

export const METALLIC_COPY: LabelPageCopy = {
  heading: "Metallic stickers",
  Details,
  More: MoreStickers,
  introFacts: ["Brushed gold or silver, gloss or matte", "Die-cut, circle or square", "Free digital proof"],
  introOrderLabel: "Customize your stickers",
  customize: [
    "Choose die-cut to follow your artwork, or select a circle or square. Pick metallic gold or metallic silver, choose your finish and enter your size and quantity.",
    "Sizes range from 1 to 24 inches along the longest side, with your artwork kept in proportion. The configurator offers preset quantities and custom orders starting at 10. Your total and price per sticker update as you choose.",
  ],
  bulkParagraphs: [],
  stepsTitle: "How to order metallic stickers.",
  orderLabel: "Customize your stickers",
  steps: [
    { icon: "size", title: "Choose your size and style", body: "Select your shape, metallic material and finish, then choose your size and quantity. Check both dimensions in the preview and use the actual-size paper test to confirm the fit on your packaging." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload your artwork or choose “Design it for me.” Share your logo, wording, packaging colour and preferred look. Still finishing the file? Choose “Send it later” when placing your order." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Review the wording, dimensions, layout and cut line, then request adjustments or approve it. The proof shows your design placement. The reflective gold or silver material will look different as lighting and viewing angles change." },
    { icon: "ship", title: "Printed, packed and on the way", body: "We print, cut and ship your order from Bolton, Ontario, within 2–4 business days after proof approval. Delivery time is additional. Shipping is free within Canada on orders over $100. Ask about next-day production if you have a deadline." },
  ],
  faq: [
    { q: "1. Are these foil stickers?", a: "This product prints your artwork onto brushed metallic gold or silver film. If you’re looking for metallic foil stickers with a particular finish or production method, send a reference so we can confirm whether this product achieves the appearance you want." },
    { q: "2. Can I order custom gold foil stickers or silver foil stickers?", a: "Gold and silver metallic materials are available in the configurator. For custom foil stickers that require selective foil details, embossing or a specific foil-stamping process, share those requirements before ordering so availability can be confirmed." },
    { q: "3. Can I use these as gold foil labels or silver foil labels on packaging?", a: "You can use the metallic materials for suitable packaging applications. If your brief specifies custom foil labels, tell us about the container, desired appearance and any required production specifications so we can check the match." },
    { q: "4. Which shapes and sizes are available?", a: "Choose die-cut, circle or square, with sizes from 1 to 24 inches along the longest side. Your artwork keeps its proportions. Check the final width and height in the preview before ordering." },
    { q: "5. What artwork should I send, and will I receive a proof?", a: "Send the original vector file for logos and lettering where possible, or a sharp image at the intended print size. We accept PDF, AI, EPS, SVG, PNG, JPG, TIF and PSD files up to 4 MB. Your free digital proof is prepared within 12–24 hours. Check the layout, wording, dimensions and cut line before approving." },
    { q: "6. Can I use them on candle jars, bottles or outdoor items?", a: "Share the surface and expected conditions before ordering, including heat, moisture, oil contact, cleaning or outdoor exposure. We’ll check suitability for the application. A decorative packaging seal also needs to be assessed separately if you require tamper-evident performance." },
  ],
};
