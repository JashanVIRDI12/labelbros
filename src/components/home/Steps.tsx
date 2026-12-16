import Link from "next/link";
import { Arrow } from "@/components/site/Arrow";
import { Motion } from "@/components/site/Motion";

/*
 * How ordering works, in four moves, joined by a strip of label tape that runs across as you
 * scroll (steps-motion.ts). Same promise everywhere: we check every file and proof it.
 *
 * The words for each page's four steps are below, as the client wrote them (content document,
 * 2026-11-23): the homepage, the label pages, the sticker pages, How it works and Business.
 */

export const ICONS = {
  size: "M4 8h16v8H4zM7 8v3M10 8v2M13 8v3M16 8v2",
  upload: "M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v4h16v-4",
  proof: "M5 3.5h9l4 4V20.5H5zM14 3.5v4h4M8.5 13.5l2.2 2.2 4.6-4.7",
  ship: "M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9",
} as const;

export type Step = { icon: keyof typeof ICONS; title: string; body: string; facts?: string[] };

/** The homepage's order track. */
export const HOME_STEPS: Step[] = [
  {
    icon: "size",
    title: "1. CHOOSE YOUR LABEL",
    body: "Select your shape, material and finish, then enter your width, height and quantity. Order custom labels online with pricing that updates as you choose.",
    facts: ["Custom sizes from 0.75 to 12 inches", "Six label materials", "See your price before ordering"],
  },
  {
    icon: "upload",
    title: "2. ADD YOUR ARTWORK",
    body: "Upload your design or choose “Design it for me” and share your logo, wording and ideas. You can also place your order and send the file later.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Upload now or send after ordering"],
  },
  {
    icon: "proof",
    title: "3. REVIEW YOUR FREE PROOF",
    body: "We check your artwork and send a digital proof within 12-24 hours. Review the wording, dimensions, layout, and cut line, then approve it or request changes.",
    facts: ["Free digital proof", "Request changes before approval", "Nothing prints without your approval"],
  },
  {
    icon: "ship",
    title: "4. WE PRINT AND SHIP",
    body: "Once your proof is approved and payment is received, we print, pack and ship your order within 2-4 business days. Delivery time depends on your location.",
    facts: ["Printed in Bolton, Canada", "Free Canadian shipping on orders over $100", "Ask about next-day production"],
  },
];

/** A label page's ordering guide (pages with their own copy in shop/[slug] bring their own steps). */
export const labelSteps = (what = "label"): Step[] => [
  {
    icon: "size",
    title: `Choose your ${what}`,
    body: "Pick a shape and material that suit your packaging. Enter the label’s width and height in inches, then choose how many you need.",
    facts: ["Custom sizes from 0.75 to 12 inches", "Six label materials to choose from", "Your price updates as you enter your options"],
  },
  {
    icon: "upload",
    title: "Share your artwork or a design brief",
    body: "Upload your label design if it’s ready. If you’d like us to create it, choose “Design it for me” and share your logo, the wording for your label, and the look you have in mind.",
    facts: ["Accepted files: PDF, AI, EPS, SVG, PNG, JPG, TIF, or PSD", "Label design help available", "Send your artwork now or after you order"],
  },
  {
    icon: "proof",
    title: "Check your label before we print",
    body: "We review your artwork by hand and give you a call if anything needs adjusting. Use your proof to check the layout and make sure details like flavours, ingredients, and dates are right.",
    facts: ["Free proof within 12 to 24 hours", "Request changes until it looks right", "We print only after you approve"],
  },
  {
    icon: "ship",
    title: "We print and ship",
    body: `Approve your proof, and we’ll print, pack, and ship your ${what}s within 2 to 4 business days.`,
    facts: ["Printed in Bolton, Ontario", "Free shipping within Canada on orders over $100", "Next-day production available"],
  },
];

/** A sticker page's ordering guide (the sample pack's too). */
export const STICKER_STEPS: Step[] = [
  {
    icon: "size",
    title: "Choose your size and style",
    body: "Select your shape, material, and finish, then enter your dimensions and quantity. Your price updates as you choose, so you can find the right fit for your project and budget.",
    facts: ["Custom sizes to suit your design", "Material and finish options for your product", "Upfront pricing based on your choices"],
  },
  {
    icon: "upload",
    title: "Share your design or your idea",
    body: "Upload your artwork, or choose “Design it for me” and share your logo, wording, and the look you have in mind. Still working on your file? You can send it after placing your order.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF, or PSD", "Design help available", "Upload now or send your artwork later"],
  },
  {
    icon: "proof",
    title: "Review your free proof",
    body: "Our team checks your artwork and prepares a digital proof showing the size, layout, and cut line. Review the text, border, and placement, then request changes or approve it for printing.",
    facts: ["Check your design before production", "Request adjustments before approval", "Printing starts after you approve"],
  },
  {
    icon: "ship",
    title: "Printed, packed and on the way",
    body: "Once you approve your proof, we print, cut, and pack your order for shipping within 2 to 4 business days. Delivery time depends on your location and shipping service.",
    facts: ["Printed in Bolton, Canada", "Free shipping within Canada on orders over $100", "Need it sooner? Ask about next-day production"],
  },
];

/** How it works: labels and stickers together. */
export const HOW_STEPS: Step[] = [
  {
    icon: "size",
    title: "Pick your choice of label/sticker and size",
    body: "Select your shape, material, and finish, then enter your width, height, and quantity. Your price updates as you choose, so you know the cost before ordering.",
    facts: ["Custom sizes to suit your design", "A choice of materials and finishes", "See your price upfront"],
  },
  {
    icon: "upload",
    title: "Upload your design or let our team help.",
    body: "Have artwork ready? Upload your file with your order. Need a design? Choose “Design it for me” and share your logo, wording and ideas. You can also order now and send your file later.",
    facts: ["PDF, AI, EPS, SVG, PNG, JPG, TIF or PSD", "Design help available", "Upload now or send after ordering"],
  },
  {
    icon: "proof",
    title: "Review your free proof.",
    body: "Our team checks your artwork and emails a digital proof within 12–24 hours. Check the wording, size, layout, and cut line, then approve it or request changes before printing.",
    facts: ["Free digital proof before production", "Request changes before approval", "Printing starts only when you approve"],
  },
  {
    icon: "ship",
    title: "We print, pack and ship.",
    body: "Once your proof is approved and payment is received, we print and prepare your order for shipping within 2–4 business days. Delivery time depends on your location.",
    facts: ["Printed in Bolton, Canada", "Free shipping within Canada on orders over $100", "In a hurry? Ask about next-day production"],
  },
];

/** Business: a bulk order, step by step. */
export const BULK_STEPS: Step[] = [
  { icon: "size", title: "Choose your labels", body: "Select your shape, size, material and quantity. Your price updates as you choose." },
  { icon: "upload", title: "Send your artwork", body: "Upload your design or choose “Design it for me” and share your idea. You can also send your file after ordering." },
  { icon: "proof", title: "Review your free proof", body: "We check your artwork and send a digital proof within 12–24 hours. Review the details and request any changes before approving." },
  { icon: "ship", title: "We print and ship", body: "Your order ships within 2–4 business days of proof approval and payment. Shipping is free within Canada on orders over $100." },
];

export function Steps({ title = "Ordering is four steps.", more = true, steps = BULK_STEPS }: { title?: string; more?: boolean; steps?: Step[] }) {
  return (
    <section className="steps" aria-labelledby="steps-title" data-motion-root>
      <Motion name="steps" />
      <div className="sec-head">
        <h2 id="steps-title" className="display sec-title" data-reveal>
          {title}
        </h2>
        {more && (
          <Link href="/how-it-works" className="text-link">
            How it works
            <Arrow />
          </Link>
        )}
      </div>
      <ol className="steps-list">
        <span className="steps-tape" aria-hidden="true" data-tape />
        {steps.map((s) => (
          <li key={s.title} className="step">
            <span className="step-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={ICONS[s.icon]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3 className="step-title">{s.title}</h3>
            <p className="step-body">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
