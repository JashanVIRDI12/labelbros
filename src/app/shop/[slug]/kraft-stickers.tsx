import { CopyLink, CopySection, type LabelPageCopy } from "./label-page-copy";

function Details() {
  return (
    <div id="product-details" className="pdp-story pdp-label-details">
      <CopySection headingId="kraft-customize" title="Customize your kraft stickers">
        <dl className="pdp-specs">
          <div><dt>Shapes</dt><dd>Die-cut, circle or square</dd></div>
          <div><dt>Size</dt><dd>1 to 24 inches along the longest side. Your die-cut artwork keeps its proportions.</dd></div>
          <div><dt>Quantity</dt><dd>Presets from 50 to 2,500 or a custom quantity starting at 10</dd></div>
          <div><dt>Material and finish</dt><dd>Natural brown kraft paper with an uncoated finish</dd></div>
          <div><dt>Artwork</dt><dd>Upload a file, choose “Design it for me” or send the file later</dd></div>
        </dl>
        <CopyLink href="#customize-order">Customize your stickers</CopyLink>
      </CopySection>
      <CopySection headingId="about-title" title="Kraft paper stickers for the finishing touch">
        <h3>Why choose kraft paper?</h3>
        <p>The brown paper becomes part of your design. A dark wordmark or simple illustration can stand on its own, with the unprinted paper visible around it. The uncoated finish pairs well with paper bags, cardboard boxes and wrapping paper.</p>
        <p>Brown kraft stickers are best suited to dry, indoor applications, such as retail boxes, gift wrap and thank-you inserts.</p>
      </CopySection>
      <CopySection headingId="kraft-packaging" title="Kraft paper stickers for product packaging and branding">
        <div className="pdp-label-grid">
          <p><strong>Bags and boxes:</strong> Use kraft logo stickers on bakery bags, mailers or cartons to carry the same branding across different packages.</p>
          <p><strong>Jars and bottles:</strong> Add a product name or small logo to the outside of a dry jar, bottle or tin. Check that the sticker fits without crossing a seam or sharp curve.</p>
          <p><strong>Gifts and handmade goods:</strong> Use brown kraft paper stickers to seal wrapping paper, finish tissue around a gift or add a thank-you to an order.</p>
        </div>
      </CopySection>
      <CopySection headingId="kraft-industries" title="Custom kraft labels for different businesses">
        <div className="pdp-label-grid">
          <p><strong>Bakeries and confectioners:</strong> Use kraft labels on dry outer cookie bags, pastry boxes and gift cartons to distinguish flavours. <CopyLink href="/shop/food-labels">Food labels</CopyLink></p>
          <p><strong>Coffee brands:</strong> Create custom kraft paper labels for dry coffee bags and sampler boxes, with space for the roast name, origin or tasting notes. <CopyLink href="/shop/coffee-labels">Coffee labels</CopyLink></p>
          <p><strong>Candle makers:</strong> Use custom printed kraft labels on dry outer boxes or packaging sleeves to distinguish scents. <CopyLink href="/shop/candle-labels">Candle labels</CopyLink></p>
          <p><strong>Cosmetics and soap:</strong> Add branding to dry soap sleeves, skincare cartons and gift sets. <CopyLink href="/shop/cosmetic-labels">Cosmetic labels</CopyLink></p>
          <p><strong>Handmade-product sellers:</strong> Print a collection name or short care message for jewellery cards, stationery packs or craft packaging.</p>
        </div>
      </CopySection>
      <CopySection headingId="kraft-shapes" title="Available shapes and sizes">
        <ul>
          <li><strong>Die-cut:</strong> Follows the outline of your logo, illustration or lettering.</li>
          <li><strong>Circle:</strong> Works well for badges, round logos and seals for tissue or wrapping paper.</li>
          <li><strong>Square:</strong> Gives short messages and compact artwork a straight edge.</li>
        </ul>
        <p>Choose a size from 1 to 24 inches. A die-cut design twice as wide as it is tall measures 4 × 2 inches at a 4-inch size. Test the fit with a paper cutout on your actual packaging before ordering.</p>
      </CopySection>
      <CopySection headingId="kraft-writable" title="Space for product details and personal notes">
        <p>Print fixed details such as a scent name, roast or short thank-you message as part of the artwork. If you want to add a batch number, customer name or date by hand, leave an unprinted area and test your chosen pen, marker or stamp on the material before using it across the batch.</p>
        <p>For a folded bag or tissue seal, keep the logo clear of the fold so it remains visible once the package is closed.</p>
      </CopySection>
      <CopySection headingId="kraft-design" title="How to design custom kraft stickers">
        <ul>
          <li><strong>Design against brown:</strong> Preview artwork on a brown background to see how the paper might affect light colours and subtle details.</li>
          <li><strong>Give small type enough contrast:</strong> Dark lettering and simple shapes are easier to see against kraft. Print the artwork at actual size.</li>
          <li><strong>Keep important details inside the cut line:</strong> Leave space between the edge and lettering, fine lines or logo elements.</li>
          <li><strong>Send original artwork:</strong> A vector file is a good choice for logos and lettering. Use sharp images at the intended print size.</li>
        </ul>
        <p>Our kraft paper sticker printing team checks your file and sends a digital proof showing the size, layout and cut line. Review placement and wording. If a specific colour matters to your brand, flag it when submitting artwork.</p>
      </CopySection>
    </div>
  );
}

function RelatedLinks() {
  return (
    <div className="pdp-label-section">
      <ul>
        <li><CopyLink href="/shop/custom-labels">Custom labels</CopyLink> for kraft paper or other materials on rolls and sheets.</li>
        <li><CopyLink href="/shop/circle-labels">Circle labels</CopyLink> for round packaging designs.</li>
        <li><CopyLink href="/shop/vinyl-stickers">Vinyl stickers</CopyLink> for applications that require a more moisture-resistant surface.</li>
      </ul>
    </div>
  );
}

export const KRAFT_COPY: LabelPageCopy = {
  Details,
  AfterFaq: RelatedLinks,
  introFacts: ["Natural brown uncoated paper", "Die-cut, circle or square", "Free digital proof"],
  bulkParagraphs: [],
  stepsTitle: "How to order kraft paper stickers.",
  orderLabel: "Customize your stickers",
  steps: [
    { icon: "size", title: "Choose your size and style", body: "Select your shape, size and quantity. This product comes on uncoated kraft paper. Review both dimensions and the price per sticker before adding it to your cart." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload a PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD file. Choose “Design it for me” for help, or “Send it later” if your artwork is still in progress or is too large to upload." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Check the size, wording, placement and cut line. Request adjustments or approve the proof when ready." },
    { icon: "ship", title: "Printed, packed and on the way", body: "We print in Bolton, Ontario, and typically ship within 2–4 business days after proof approval and payment. Delivery time is additional. Shipping is free within Canada on orders over $100. On a deadline? Ask about next-day production." },
  ],
  faq: [
    { q: "Is the brown background part of the paper?", a: "Yes. The material is natural brown kraft paper, and its colour shows through in unprinted areas." },
    { q: "Can I order a rectangular shape?", a: "Choose die-cut and submit the rectangular outline you want. Check the shape on your proof. The standard choices are die-cut, circle and square." },
    { q: "How do I size a sticker for the top of a jar?", a: "Measure the flat area inside the rim. Cut a paper circle at the intended diameter and place it on the lid to check the fit." },
    { q: "Can I use them on bakery or coffee packaging?", a: "They suit the exterior of dry bags, boxes and sleeves. For direct food contact, grease or condensation, share the details so we can check suitability before ordering." },
    { q: "Can I write on the surface?", a: "The paper is uncoated. Test your chosen pen, marker or stamp on the material before marking the full batch." },
    { q: "Can I use them on chilled drink bottles or outdoors?", a: "Kraft is best suited to dry, indoor use. Tell us about condensation or outdoor exposure so we can help choose a suitable material." },
    { q: "Will pale colours look the same as they do on my screen?", a: "The brown background can change how light colours appear. Flag pale lettering or exact brand colours when you upload the artwork." },
    { q: "Can I place a small order for an event or product test?", a: "Yes. Enter a custom quantity starting at 10. A small order can help check the design on your actual packaging before a larger run." },
    { q: "Can I order several messages or designs together?", a: "Send each design with the size and quantity you need. We’ll confirm how to place the order and price the versions." },
    { q: "Can I get help designing the sticker?", a: "Yes. Choose “Design it for me” and share your logo, wording and a photo or description of your packaging. Review the design on your digital proof." },
  ],
};
