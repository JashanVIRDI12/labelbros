import type { Metadata } from "next";
import Link from "next/link";
import "../../order-process.css";
import { notFound } from "next/navigation";
import { BulkSlider } from "@/components/fx/BulkSlider";
import { LabelGallery } from "@/components/fx/LabelGallery";
import { Faq } from "@/components/home/Faq";
import { STICKER_STEPS, labelSteps } from "@/components/home/Steps";
import { StepStack } from "@/components/home/StepStack";
import { TapeMarquee } from "@/components/home/TapeMarquee";
import { Arrow } from "@/components/site/Arrow";
import { Crumbs } from "@/components/site/Crumbs";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { JsonLd } from "@/components/site/JsonLd";
import { Motion } from "@/components/site/Motion";
import { RatingLine } from "@/components/site/Reviews";
import { TrustStrip } from "@/components/site/Trust";
import { Configurator } from "@/components/store/Configurator";
import { ProductPhoto } from "@/components/store/ProductMedia";
import { artworkSize } from "@/lib/artwork-outline";
import { pageMeta } from "@/lib/meta";
import { STAGE_PHOTO } from "@/lib/page-film";
import { FINISHES, FORMATS, MATERIALS, SHAPES, SIZE_LIMITS, inch } from "@/lib/options";
import { priceIn } from "@/lib/pricing";
import { PRODUCTS, type Product, formatsOf, materialsOf, productBySlug, shapesOf, unitPriceUsd } from "@/lib/products";
import { BASE_URL, BRAND } from "@/lib/site";
import { BEVERAGE_COPY } from "./beverage-labels";
import { BOTTLE_COPY } from "./bottle-labels";
import { CANDLE_COPY } from "./candle-labels";
import { CIRCLE_COPY } from "./circle-labels";
import { CLEAR_COPY } from "./clear-stickers";
import { COFFEE_COPY } from "./coffee-labels";
import { COSMETIC_COPY } from "./cosmetic-labels";
import { FOOD_COPY } from "./food-labels";
import { GLITTER_COPY } from "./glitter-stickers";
import { CUSTOM_LABEL_COPY } from "./custom-labels";
import { KRAFT_COPY } from "./kraft-stickers";
import { HOLOGRAPHIC_COPY } from "./holographic-stickers";
import { LABEL_BULK_PANEL, LabelBulkCopy, LabelIntro, OrderIntro, type LabelPageCopy } from "./label-page-copy";
import { METALLIC_COPY } from "./metallic-stickers";
import { PACK_OF_50_COPY } from "./50-3in-custom-stickers";

/*
 * A product page, rebuilt 2026-11-12. The stage fits the photograph's proportions and stays
 * there while you choose: the photograph, or your label in 3D on an inch-grid liner, built from
 * every choice. The name, price and choices sit on the right, on a cream order sheet, and a buy
 * bar follows once they scroll away. Below: what it's for on running tape, what it is and its
 * specs, the bulk price slider (it sets the quantity above), how ordering works, and the rest of
 * the range on the curved shelf.
 */

type Params = Promise<{ slug: string }>;

const LABEL_COPY: Partial<Record<string, LabelPageCopy>> = {
  "custom-labels": CUSTOM_LABEL_COPY,
  "kraft-stickers": KRAFT_COPY,
  "coffee-labels": COFFEE_COPY,
  "candle-labels": CANDLE_COPY,
  "cosmetic-labels": COSMETIC_COPY,
  "food-labels": FOOD_COPY,
  "beverage-labels": BEVERAGE_COPY,
  "bottle-labels": BOTTLE_COPY,
  "circle-labels": CIRCLE_COPY,
  "holographic-stickers": HOLOGRAPHIC_COPY,
  "clear-stickers": CLEAR_COPY,
  "glitter-stickers": GLITTER_COPY,
  "metallic-stickers": METALLIC_COPY,
  "50-3in-custom-stickers": PACK_OF_50_COPY,
};

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}
// every product page is built whole ahead of time (no loading placeholder that would shift the
// page), so a navigation waits for that page rather than streaming into a shell
export const instant = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const title = LABEL_COPY[p.slug] ? p.seo.title : `${p.seo.title} · ${BRAND}`;
  return pageMeta({ title, description: p.seo.description, path: `/shop/${p.slug}`, image: p.image.src, noindex: p.group === "test" });
}

/**
 * The choice the order sheet opens on, so the price search engines read is the one on the page: a
 * die-cut label takes its longest side from the defaults and its proportions from the sample
 * artwork's measured cut line, as the Configurator does.
 */
function shownChoice(p: Product) {
  const d = p.defaults;
  if (d.shape === "die-cut") return { ...d, ...artworkSize(Math.max(d.w, d.h), p.image.label.aspect) };
  return SHAPES[d.shape].equal ? { ...d, h: d.w } : d;
}

// The whole page is prerendered for every product (no loading placeholder, so nothing shifts).
export default async function ProductPage({ params }: { params: Params }) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const copy = LABEL_COPY[p.slug];
  const cta = copy ? {
    ...p.cta,
    links: [
      { href: "#customize-order", label: copy.orderLabel },
      copy.closingLink ?? { href: "/business#quote", label: "Get a quote" },
    ],
  } : p.cta;
  return (
    <>
      <Header />
      <Product p={p} copy={copy} />
      <Footer cta={cta} />
    </>
  );
}

function Product({ p, copy }: { p: Product; copy?: LabelPageCopy }) {
  // the label pages' copy opens on its own headline and leaves out the shelf; the stickers' and the
  // general label page's open on the product's name and keep it
  const named = !copy || p.range === "stickers" || copy === CUSTOM_LABEL_COPY;
  const title = copy?.heading ?? (named ? p.name : p.aboutTitle);
  const Details = copy?.Details;
  const AfterBulk = copy?.AfterBulk;
  const AfterSteps = copy?.AfterSteps;
  const AfterFaq = copy?.AfterFaq;
  const More = copy?.More;
  const section = p.range === "labels" ? { name: "Labels", href: "/labels" } : { name: "Stickers", href: "/stickers" };
  const more = PRODUCTS.filter((x) => x.slug !== p.slug && x.range === p.range && x.kind === "custom");
  const lim = SIZE_LIMITS[p.range];
  const isDeal = p.kind === "deal";
  const finishes = [...new Set(materialsOf(p).flatMap((m) => MATERIALS[m].finishes))];
  const specs: [string, string][] = p.specs
    ? p.specs
    : isDeal
    ? [
        ["Quantity", p.noArtwork ? "One pack" : `${p.defaults.qty} per pack`],
        ["Size", p.noArtwork ? "Assorted" : `${inch(p.defaults.w)} in`],
        ["Material", MATERIALS[p.defaults.material].label],
      ]
    : [
        ["Shapes", shapesOf(p).map((s) => SHAPES[s].label).join(", ")],
        ["Sizes", `Any width and height from ${inch(lim.min)} to ${inch(lim.max)} in`],
        ["Materials", materialsOf(p).map((m) => MATERIALS[m].label).join(", ")],
        ["Finishes", finishes.map((f) => FINISHES[f].label).join(", ")],
        ...(p.range === "labels" || p.formats ? ([["Comes", formatsOf(p).map((f) => FORMATS[f].label).join(" or ")]] as [string, string][]) : []),
        ["Artwork", "Your file, our design, or send it after ordering"],
        ["Proof", "Free, checked by hand before every print"],
      ];
  // the running tape: what it's for, and what it comes on
  const on = isDeal
    ? []
    : [...materialsOf(p).map((m) => MATERIALS[m].label), ...finishes.map((f) => FINISHES[f].label), ...(p.range === "labels" ? formatsOf(p).map((f) => FORMATS[f].label) : []), "Any size"];
  const [lead, ...rest] = p.about;
  // the ordering guide in the client's words: sticker pages (and the sample pack) have their own
  const steps = p.range === "stickers" || p.noArtwork ? STICKER_STEPS : labelSteps();
  const moreSection = named && more.length > 0 && (
    <section className="lg-sec pdp-more" aria-labelledby="more-title">
      <div className="lg-head">
        <h2 id="more-title" className="display lg-title" data-reveal>
          {p.moreTitle ?? `More custom ${p.range}.`}
        </h2>
        <div className="lg-head-side">
          <p className="sec-lede">Drag the shelf, or pick one.</p>
          <Link href={section.href} className="text-link">
            All {p.range}
            <Arrow />
          </Link>
        </div>
      </div>
      <LabelGallery products={more} />
      {More && <More />}
    </section>
  );

  return (
    <>
      <main id="main" className="store pdp" data-motion-root>
        <Motion name="reveal" />
        <Motion name="magnet" />
        <section className="pdp-top" aria-labelledby="pdp-title">
          <Configurator
            p={p}
            title={copy?.customizeTitle}
            words={copy?.customize && <OrderIntro copy={copy} />}
            media={<ProductPhoto p={p} priority sizes={STAGE_PHOTO.sizes} />}
            head={
              <div className="pdp-head">
                <Crumbs baseUrl={BASE_URL} trail={[section, { name: p.name, href: `/shop/${p.slug}` }]} />
                {p.badge && <p className="pdp-badge">{p.badge}</p>}
                <h1 id="pdp-title" className="pdp-title">
                  <span className="title-line">
                    <span>{title}</span>
                  </span>
                </h1>
                <RatingLine />
                {copy ? <LabelIntro paragraphs={p.about} facts={copy.introFacts} orderLabel={copy.introOrderLabel} /> : <p className="pdp-tagline">{p.tagline}</p>}
              </div>
            }
          />
        </section>

        {Details ? <Details /> : (
          <>
            {on.length > 0 && <TapeMarquee a={p.uses} b={on} label={`${p.name} for ${p.uses.join(", ")}. ${on.join(", ")}.`} />}
            <section id="product-details" className="pdp-story" aria-labelledby="about-title">
              <h2 id="about-title" className="display sec-title" data-reveal>
                {p.aboutTitle}
              </h2>
              <div className="pdp-story-grid">
                <div className="pdp-story-copy">
                  {lead && <p className="pdp-lead">{lead}</p>}
                  {rest.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {!on.length && (
                    <ul className="pdp-made" aria-label="Made for">
                      {p.uses.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <dl className="pdp-specs">
                  {specs.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          </>
        )}

        {p.range === "labels" && p.kind === "custom" && (
          <BulkSlider slug={p.slug} title={p.bulk?.title} lede={p.bulk?.text} headingId="pdp-bulk-title" panelId={copy ? LABEL_BULK_PANEL : undefined}>
            {copy && <LabelBulkCopy paragraphs={copy.bulkParagraphs} />}
          </BulkSlider>
        )}
        {AfterBulk && <AfterBulk />}
        <StepStack
          title={copy?.stepsTitle ?? (p.noArtwork ? "Next, make it yours." : p.kind === "deal" ? `How to order your ${p.range}.` : `How to order ${p.name.toLowerCase()}.`)}
          steps={copy?.steps ?? steps}
          more={!copy}
          orderHref={p.noArtwork ? "/shop/custom-labels" : "#customize-order"}
          orderLabel={p.noArtwork ? "Start a custom order" : "Back to your order"}
        />
        {AfterSteps && <AfterSteps />}
        {More && moreSection}
        {copy ? <Faq title="Frequently asked questions" items={copy.faq} lede={null} /> : <TrustStrip compact className="pdp-trust" />}
        {AfterFaq && <AfterFaq />}

        {!More && moreSection}
      </main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: title,
          "@id": `${BASE_URL}/shop/${p.slug}#product`,
          url: `${BASE_URL}/shop/${p.slug}`,
          image: [new URL(p.image.src, BASE_URL).href, new URL(p.image.thumb, BASE_URL).href],
          sku: p.slug,
          category: section.name,
          description: p.seo.description,
          brand: { "@type": "Brand", name: BRAND },
          offers: {
            "@type": "Offer",
            priceCurrency: "CAD",
            price: priceIn(unitPriceUsd(p, shownChoice(p)), "cad"),
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            url: `${BASE_URL}/shop/${p.slug}`,
          },
        }}
      />
    </>
  );
}
