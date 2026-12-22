import { CopyLink, CopySection, LabelFormats, type LabelPageCopy } from "./label-page-copy";

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="customize-labels" title="Label options: shapes, sizes and materials">
        <dl className="pdp-specs">
          <div><dt>Shape</dt><dd>Die-cut to follow your artwork, circle or square</dd></div>
          <div><dt>Size</dt><dd>0.75 to 12 inches along the longest side. Your die-cut artwork keeps its proportions.</dd></div>
          <div><dt>Material</dt><dd>White BOPP, Clear BOPP, White Paper, Kraft Paper, Metallic Silver or Metallic Gold</dd></div>
          <div><dt>Finish</dt><dd>Gloss for shine, matte for less glare, or uncoated paper where available</dd></div>
          <div><dt>Format</dt><dd>Rolls for repeated application or sheets for flat storage and hand application</dd></div>
          <div><dt>Artwork</dt><dd>Upload your file, request design help or send your file after ordering</dd></div>
        </dl>
        <p>Choose white or clear BOPP for waterproof labels on packaging that sees splashes. For personalised labels, add a name, event date or short message to your artwork. If you need several versions, include the quantity for each when requesting a quote.</p>
        <CopyLink href="#customize-order">Customize your labels</CopyLink>
      </CopySection>
      <CopySection headingId="about-title" title="Custom labels. Your size. Your style.">
        <p>Start with the container. A round design can sit neatly inside a jar lid, while a wide die-cut design gives you room for branding on a sauce bottle or candle tin. For custom packaging labels on bags and boxes, leave space around folds, seams and closures.</p>
        <p>Print a paper test at actual size and hold it against your packaging. Check that the artwork fits comfortably and that smaller details, such as scent names or ingredients, are easy to read.</p>
      </CopySection>
    </div>
  );
}

function AfterBulk() {
  return (
    <div className="pdp-story pdp-label-details">
      <CopySection headingId="custom-label-materials" title="How to choose the right custom label material">
        <div className="pdp-label-grid">
          <p><strong>White BOPP:</strong> An opaque, waterproof film that gives artwork a solid white background. A practical choice for bottles and jars that get splashed or wiped down.</p>
          <p><strong>Clear BOPP:</strong> A transparent, waterproof film that lets the container show through the unprinted areas. Check contrast against the actual packaging colour.</p>
          <p><strong>White Paper:</strong> A bright white surface for dry boxes, sleeves and bags. Choose uncoated for handwritten dates or batch details.</p>
          <p><strong>Kraft Paper:</strong> Natural brown paper for dry packaging. Dark lettering works well on coffee bags, soap sleeves and gift boxes.</p>
          <p><strong>Metallic Silver:</strong> A cool, reflective surface for cosmetic packaging, tins and special editions.</p>
          <p><strong>Metallic Gold:</strong> A warm metallic surface for candle collections, gift packaging and limited releases.</p>
        </div>
        <p>The configurator shows finishes available for your chosen material. If you expect frequent washing, prolonged moisture or repeated oil contact, share your application details so we can help you choose.</p>
      </CopySection>
      <LabelFormats headingId="custom-label-formats" title="Roll labels vs. sheet labels: Which should you choose?" rollCopy="Choose custom roll labels if you regularly apply the same design or use a machine. Send applicator requirements so we can confirm the core size and unwind direction with your proof." sheetCopy="Choose custom sheet labels if you prefer flat storage or work through several small batches by hand. Both formats can be applied by hand." />
      <CopySection headingId="custom-label-industries" title="Custom labels for different industries">
        <p>Give your range a consistent look with custom product labels that leave room for the details customers use to tell one product from another.</p>
        <div className="pdp-label-grid">
          <div><h3>Custom food labels</h3><p>For bakery boxes, snack pouches and condiment jars. Plan space for ingredients, batch details or best-before dates as needed.</p><CopyLink href="/shop/food-labels">Food labels</CopyLink></div>
          <div><h3>Custom bottle labels</h3><p>For oils, drinks and sauces. Measure the usable panel and decide whether you want a wraparound design or separate front and back labels.</p><CopyLink href="/shop/bottle-labels">Bottle labels</CopyLink></div>
          <div><h3>Custom jar labels</h3><p>For jams, honey and preserves. Use the side for product details and the lid for a logo or flavour name.</p><CopyLink href="/shop/circle-labels">Circle labels for jar lids</CopyLink></div>
          <div><h3>Custom candle labels</h3><p>For jars, tins and lids. Pair a front design with a separate base label for the care and safety information you supply.</p><CopyLink href="/shop/candle-labels">Candle labels</CopyLink></div>
          <div><h3>Custom cosmetic labels</h3><p>For tubes, pumps, jars and boxes. Check that small text stays legible and the artwork clears caps and closures.</p><CopyLink href="/shop/cosmetic-labels">Cosmetic labels</CopyLink></div>
        </div>
      </CopySection>
    </div>
  );
}

export const CUSTOM_LABEL_COPY: LabelPageCopy = {
  Details,
  AfterBulk,
  bulkParagraphs: ["Business orders over $500 can contact us to ask about invoice payment. For multiple products or designs, send the quantity for each so we can confirm pricing."],
  stepsTitle: "How ordering works.",
  orderLabel: "Customize your labels",
  steps: [
    { icon: "size", title: "Choose your label", body: "Select the shape, material, finish and format. Enter the size and quantity to see your order total and price per label. Use an actual-size paper test if you’re unsure about the fit." },
    { icon: "upload", title: "Share your artwork or a design brief", body: "Upload a PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD file, or choose “Send it later” if your artwork is still in progress or too large to upload. Select “Design it for me” for help and send your logo, wording and references." },
    { icon: "proof", title: "Check your label before we print", body: "Our team reviews your artwork and sends a free digital proof within 12–24 hours. Check dimensions, cut line, spelling and product details. Request changes or approve the proof when everything is ready." },
    { icon: "ship", title: "We print and ship", body: "We print in Bolton, Ontario, and typically ship within 2–4 business days after proof approval and payment. Delivery time is additional. Canadian shipping is free on orders over $100. Working to a deadline? Ask about next-day production." },
  ],
  faq: [
    { q: "Which option should I choose for packaging that gets wet?", a: "Start with white or clear BOPP for occasional splashes and condensation. Apply to a clean, dry surface. For immersion or regular washing, confirm suitability before ordering." },
    { q: "How do I choose a material for a textured box or flexible pouch?", a: "Tell us what the package is made of and whether it has a coating. For a pouch, check the fit after filling it, since folds and curves can change." },
    { q: "How do I size a rectangular design?", a: "Choose die-cut and use the longest side as your selected size. Check the other dimension in the preview. A design twice as wide as it is tall measures 4 × 2 inches at a 4-inch size." },
    { q: "Can I write dates or batch numbers on my labels?", a: "Choose uncoated white paper for handwritten details on dry packaging. Leave a blank area and test your pen or marker before labelling the full batch." },
    { q: "What should I send if I use a labelling machine?", a: "Send the applicator model or specifications, including core size, maximum roll diameter, unwind direction, spacing and liner width so we can check the setup." },
    { q: "Can I buy several designs at the same bulk price?", a: "Share the quantity needed for each version. We’ll confirm the job price based on the design breakdown and print specifications." },
    { q: "What file works best for a logo or small text?", a: "Use an original vector file such as AI, SVG or vector PDF. For JPG or PNG, use the sharpest version at the intended print size." },
    { q: "Can I order a small batch before committing to a larger run?", a: "Yes. The configurator accepts custom quantities starting at 50 labels. Use a smaller order to check the material and finish on your packaging." },
    { q: "Will the digital proof show exactly how clear or metallic material will look?", a: "Use the proof to check layout, wording and cut line. Clear material takes on the colour of the surface beneath it, and metallic materials reflect light, so both can look different in person." },
    { q: "Can I order custom labels Canada-wide?", a: "Yes. We print in Bolton, Ontario, and offer free shipping within Canada on orders over $100. Allow transit time after the order ships." },
  ],
};
