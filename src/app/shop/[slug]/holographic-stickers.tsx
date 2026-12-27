import { CopyLink, CopySection, type LabelPageCopy } from "./label-page-copy";

function Details() {
  return (
    <>
      <CopySection headingId="holo-artwork" title="Give your artwork the holographic treatment">
        <div className="pdp-story-grid">
          <div className="pdp-story-copy">
            <p className="pdp-lead">The rainbow effect can be a small part of the design or the first thing people see. Leave a band of reflective material around an illustration, give a bold logo room around the edges, or make rainbow holographic stickers the centrepiece of a merch drop.</p>
            <p>For laptops and giveaways, choose a size that makes the design readable at a glance. For packaging, test a paper cutout on the box or mailer to check the scale before ordering.</p>
            <p>Choose die-cut when you want the cut line to follow your artwork. Circles work well for badges and round logos, while squares give illustrations a straight edge. The configurator shows the total and price per sticker as you choose.</p>
          </div>
          <dl className="pdp-specs">
            <div><dt>Shape</dt><dd>Die-cut, circle or square</dd></div>
            <div><dt>Size</dt><dd>1 to 24 inches. For die-cut artwork, choose the longest side and keep the design’s proportions.</dd></div>
            <div><dt>Material and finish</dt><dd>Holographic material with a gloss finish</dd></div>
            <div><dt>Quantity</dt><dd>Presets from 50 to 2,500 or a custom quantity of 25 or more</dd></div>
            <div><dt>Artwork</dt><dd>Upload a file, choose “Design it for me” or send the file later</dd></div>
          </dl>
        </div>
      </CopySection>
      <CopySection headingId="holo-difference" title="What makes holographic stickers different?">
        <p>Standard white vinyl gives artwork a uniform background. Holographic sticker printing uses a reflective surface that shifts colour with the light and viewing angle. Areas where the material shows through can look blue from one angle and gold or pink from another. Give your logo and lettering enough contrast to stay readable as the colours shift.</p>
      </CopySection>
      <CopySection headingId="holo-branding" title="Holographic stickers for branding and packaging">
        <ul>
          <li><strong>Business logos:</strong> Add holographic logo stickers to mailers, thank-you cards or giveaway bags.</li>
          <li><strong>Product packaging:</strong> Use holographic labels to distinguish gift boxes and limited releases from your everyday packaging.</li>
          <li><strong>Merch and events:</strong> Print custom holo stickers for artist merch, market stalls or launch kits.</li>
          <li><strong>Personal projects:</strong> Use holographic decals to personalise a laptop, notebook or hard case with your illustration.</li>
        </ul>
        <CopyLink href="/shop/circle-labels">Explore Circle Labels for round packaging seals</CopyLink>
      </CopySection>
      <CopySection headingId="holo-material" title="Holographic sticker material and finish">
        <p>This product uses glossy, reflective holographic material described as rainbow foil. The shine is most noticeable where the material shows through the design. If a brand colour needs to stay consistent, tell us which area matters so we can review it against the reflective background.</p>
      </CopySection>
      <CopySection headingId="holo-design" title="Artwork and design guidelines for holographic stickers">
        <ul>
          <li><strong>Start with the original:</strong> Use a vector file for logos and lettering where possible. For illustrations, send a sharp image at the intended print size.</li>
          <li><strong>Check it at actual size:</strong> Make sure fine lines and small text stay legible against the reflective finish.</li>
          <li><strong>Show us where you want shine:</strong> Add an artwork note if the effect belongs in a border, background or particular detail.</li>
          <li><strong>Leave room around the cut:</strong> Keep important lettering and artwork away from the edge.</li>
        </ul>
        <p><strong>Accepted files:</strong> PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD. If your artwork is too large to upload, choose “Send it later”.</p>
      </CopySection>
      <CopySection headingId="holo-durability" title="Are holographic stickers waterproof and durable?">
        <p>For drinkware, outdoor use or surfaces that get cleaned often, tell us what the sticker will go on and what it will be exposed to. Ask us to confirm suitability for water, repeated washing or abrasion before ordering.</p>
      </CopySection>
    </>
  );
}

function RelatedLinks() {
  return (
    <div className="pdp-label-section">
      <ul>
        <li><CopyLink href="/shop/vinyl-stickers">Vinyl Stickers</CopyLink> for a solid white background in gloss or matte.</li>
        <li><CopyLink href="/shop/clear-stickers">Clear Stickers</CopyLink> to let the surface show around your artwork.</li>
        <li><CopyLink href="/shop/glitter-stickers">Glitter Stickers</CopyLink> for a sparkled finish.</li>
        <li><CopyLink href="/shop/sticker-sheets">Sticker Sheets</CopyLink> for several peel-off designs on a backing sheet.</li>
      </ul>
    </div>
  );
}

export const HOLOGRAPHIC_COPY: LabelPageCopy = {
  heading: "Custom Holographic Stickers",
  Details,
  AfterFaq: RelatedLinks,
  introFacts: ["Glossy rainbow finish", "Die-cut, circle or square", "Free digital proof"],
  bulkParagraphs: [],
  stepsTitle: "How to order holographic stickers.",
  orderLabel: "Customize your stickers",
  steps: [
    { icon: "size", title: "Choose your size and style", body: "Pick die-cut, circle or square, choose a size and enter your quantity. This product comes in gloss. Check your total and price per sticker before adding it to your cart." },
    { icon: "upload", title: "Share your design or your idea", body: "Upload your artwork, choose “Design it for me” or send your file after ordering. For design help, share your logo, wording and examples." },
    { icon: "proof", title: "Review your free proof", body: "Our team checks your artwork and sends a free digital proof within 12–24 hours. Review the wording, dimensions, placement and cut line. Request adjustments or approve it before printing." },
    { icon: "ship", title: "Printed, packed and on the way", body: "After proof approval and payment, we typically print, cut and ship within 2–4 business days from Bolton, Ontario, to Canada and the United States. Transit time is additional. Canadian shipping is free on orders over $100. On a deadline? Ask about next-day production." },
  ],
  faq: [
    { q: "Are these made from holographic vinyl?", a: "Our stickers use a glossy holographic material described as rainbow foil. If your project specifically requires a vinyl film, ask us to confirm the material before ordering." },
    { q: "Can I order with a specific material or adhesive?", a: "Send us the specification and intended surface. We can check availability before you order." },
    { q: "Which shapes can I order?", a: "Choose die-cut to follow the outline of your artwork, or select circle or square for a regular shape." },
    { q: "How do I measure an irregular design?", a: "Use the longest side. A design twice as wide as it is tall measures 4 × 2 inches at a 4-inch die-cut size. Check both dimensions before approving the proof." },
    { q: "Will the rainbow effect look exactly like the digital proof?", a: "Use the proof to check artwork, size, layout and cut line. The printed rainbow effect changes with light and viewing angle." },
    { q: "Can I get holographic sticker sheets?", a: "Send us the intended sheet size, the number of designs per sheet and your quantity. We can check whether that layout is available." },
    { q: "Can I use these on water bottles or outdoors?", a: "Tell us the surface and expected exposure, such as dishwasher cycles, prolonged moisture or outdoor use. We’ll check suitability before you order." },
    { q: "Can I order a large quantity?", a: "Yes. Use a preset up to 2,500 or enter a custom quantity to see your price per sticker. For multiple designs, send the quantity for each so we can confirm pricing." },
    { q: "Can I order if my artwork isn’t ready?", a: "Yes. Choose “Send it later” if you’re still finishing the file, or choose “Design it for me” if you’d like help creating the artwork." },
    { q: "Can I make changes after seeing the proof?", a: "Yes. Request changes to layout, border or cut line during proof review. Printing starts after you approve the design." },
  ],
};

