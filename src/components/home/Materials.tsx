import Link from "next/link";
import { FINISHES, MATERIALS, MATERIALS_FOR, type MaterialId } from "@/lib/options";
import { productBySlug, productHref } from "@/lib/products";

/*
 * What labels are printed on: a swatch of each material, what it's for, and a link that opens
 * custom labels already set to it. The words are the client's for the labels page (2026-11-23).
 */
const NOTES: Partial<Record<MaterialId, string>> = {
  "white-bopp": "Waterproof white film that wipes clean after spills and splashes. A practical choice for food jars, drink bottles, and bath products.",
  "clear-bopp": "Transparent, waterproof film that lets your packaging show through. Gives artwork a printed-on look on glass and clear plastic.",
  paper: "Bright white paper for dry goods, boxes, bags, and jars. Choose uncoated for labels you write dates or batch details on by hand.",
  kraft: "Natural brown paper that gives packaging a handmade feel. Pairs well with simple designs on coffee bags, gift boxes, and artisan products.",
  silver: "Brushed silver film that catches the light. Add a reflective finish to cosmetics, spirits, and gift packaging.",
  gold: "Brushed gold film with a warm metallic sheen. A finishing touch for candle jars, speciality bottles, and gift boxes.",
};

export function Materials() {
  const custom = productBySlug("custom-labels");
  return (
    <section className="mats" aria-labelledby="mats-title">
      <div className="sec-head">
        <h2 id="mats-title" className="display sec-title" data-reveal>
          Label materials to match your product.
        </h2>
        <p className="sec-lede">Choose the look and finish that suit your packaging. All six materials are available in custom shapes and sizes, on rolls or sheets.</p>
      </div>
      <ul className="mats-list">
        {MATERIALS_FOR("labels").map((m) => {
          const mat = MATERIALS[m];
          return (
            <li key={m}>
              <Link href={custom ? productHref(custom, { material: m }) : "/labels"} className="mat">
                <span className="mat-swatch swatch" data-look={mat.look} aria-hidden="true" />
                <span className="mat-name">{mat.label}</span>
                <span className="mat-note">{NOTES[m] ?? mat.note}</span>
                <span className="mat-fin">{mat.finishes.map((f) => FINISHES[f].label).join(" · ")}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
