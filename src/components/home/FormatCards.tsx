import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/site/Arrow";
import { CardPrice } from "@/components/store/Price";
import type { Product } from "@/lib/products";

/*
 * Four cards, one per format: the photograph, the name, the line, the price,
 * and a yellow bar to shop it. The whole card is one link.
 * Cards rise in with the page's reveal; hovering lifts one and leans its photo in.
 */

const FORMAT_COPY = [
  {
    slug: "roll-labels",
    name: "Roll labels",
    line: <>Our <strong>roll label printing</strong> options suit hand application, dispensers and compatible labelling machines. Share your machine’s roll requirements before ordering.</>,
    shop: "Shop roll labels",
  },
  {
    slug: "sheet-labels",
    name: "Sheet labels",
    line: "Easy to store and convenient for products you label by hand in smaller batches.",
    shop: "Shop sheet labels",
  },
  {
    slug: "circle-labels",
    name: "Circle labels & seals",
    line: <>Use round <strong>custom packaging labels</strong> on jar lids, boxes, bags and wrapping.</>,
    shop: "Shop circle labels & seals",
  },
  {
    slug: "custom-labels",
    name: "Custom labels",
    line: "Choose your shape, size and material to create labels that fit your products and packaging.",
    shop: "Shop custom labels",
  },
];

export function FormatCards({ products }: { products: Product[] }) {
  const items = FORMAT_COPY.flatMap((copy) => {
    const product = products.find((p) => p.slug === copy.slug);
    return product ? [{ ...copy, product }] : [];
  });
  return (
    <section className="shelf-sec fc-sec" aria-labelledby="by-format-title">
      <div className="sec-head">
        <h2 id="by-format-title" className="display sec-title" data-reveal>
          CHOOSE HOW YOUR LABELS COME
        </h2>
        <p className="sec-lede">Choose rolls for your packing line, sheets for smaller batches, or circular seals to finish boxes and bags. Our <strong>custom adhesive labels</strong> come in formats that suit how you pack and apply them.</p>
      </div>
      <ul className="grid-cards grid-cards-4 fc-grid">
        {items.map(({ name, line, shop, product: p }) => (
          <li key={p.slug}>
            <Link href={`/shop/${p.slug}`} className="fc-card">
              <span className="fc-photo pcard-media" data-tone={p.tone}>
                <Image src={p.image.src} alt="" fill sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw" />
              </span>
              <span className="fc-body">
                <span className="fc-name">{name}</span>
                <span className="fc-line">{line}</span>
                <CardPrice p={p} />
              </span>
              <span className="fc-go">
                {shop}
                <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
