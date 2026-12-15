/*
 * The shop: every product, its choices and its price, in one place (read by the shop pages, the
 * cart and the server, so they always agree). Labels come first: Label Bros prints labels for
 * products and packaging, for businesses; stickers come second.
 *
 * Two kinds:
 *   custom  pick the shape, size (any width and height), material, finish, format and quantity;
 *           priced by the formula in pricing.ts.
 *   deal    a fixed pack at one price (Sticker Bros' published sticker deals, and the sample pack);
 *           the customer picks the finish and how many packs.
 */

import {
  FORMATS_FOR,
  MATERIALS,
  MATERIALS_FOR,
  MAX_QTY,
  SHAPES,
  SHAPES_FOR,
  SIZE_LIMITS,
  minQty,
  sizeText,
  type FinishId,
  type FormatId,
  type MaterialId,
  type Range,
  type ShapeId,
} from "./options";
import { priceUsd } from "./pricing";
import { SAMPLE_KIT_ON, TEST_PRODUCT_ON } from "./site";

export type ProductImage = {
  /** The product photograph, cropped to 4:5. */
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Square photograph for menus, cart lines and bulk packs. */
  thumb: string;
  /**
   * Transparent sample artwork shared with the photograph and label preview. `aspect` is the width
   * over height of its traced cut line (`traceArtwork`), which sets a die-cut label's other side and
   * so its price; the server prices the page with it, so re-measure it when the artwork changes
   * (`node scripts/measure-label-art.mjs`).
   */
  label: { src: string; w: number; h: number; aspect: number };
};

export type Choice = {
  shape: ShapeId;
  w: number;
  h: number;
  material: MaterialId;
  finish: FinishId;
  format: FormatId;
  qty: number;
};

export type Product = {
  slug: string;
  /** the day its page last changed in substance (copy, choices, prices, photo), YYYY-MM-DD: the sitemap's lastmod */
  updated: string;
  name: string;
  /** the name in a sentence: "food labels" */
  plural: string;
  range: Range;
  kind: "custom" | "deal";
  /** where it sits in the menus */
  /** stickers: "stickers" are sorted by material, "uses" by what they're for */
  group: "product" | "format" | "stickers" | "uses" | "deals" | "samples" | "test";
  /** one line for cards */
  tagline: string;
  /** the heading over `about` on the product page */
  aboutTitle: string;
  /** a few short paragraphs for the product page */
  about: string[];
  /** the product page's spec list, where the client wrote it out (otherwise built from the choices) */
  specs?: [string, string][];
  /** labels: the bulk price slider's heading and line on the product page */
  bulk?: { title: string; text: string };
  /** the closing call to action above the footer on the product page */
  cta: { title: string; text: string };
  /** the heading over the rest of the range at the foot of the product page */
  moreTitle?: string;
  /** what it's made for */
  uses: string[];
  image: ProductImage;
  /** the card's backdrop */
  tone: "cream" | "sky" | "sand" | "blue" | "ink" | "yellow";
  defaults: Choice;
  /** quick size picks, width × height in inches */
  presets: [number, number][];
  shapes?: ShapeId[];
  materials?: MaterialId[];
  /** how it comes, when not the range's usual (sticker sheets) */
  formats?: FormatId[];
  badge?: string;
  /** deals: the pack's price and the regular price it replaces, in USD */
  priceUsd?: number;
  valueUsd?: number;
  /** nothing to print from the customer (the sample pack) */
  noArtwork?: boolean;
  seo: { title: string; description: string };
};

const LABEL_PRESETS: [number, number][] = [
  [2, 2],
  [3, 2],
  [3, 3],
  [4, 3],
  [4, 6],
];
const STICKER_PRESETS: [number, number][] = [
  [2, 2],
  [3, 3],
  [4, 4],
  [5, 5],
];

const label = (c: Partial<Choice> & Pick<Choice, "shape" | "w" | "h">): Choice => ({
  material: "white-bopp",
  finish: "gloss",
  format: "roll",
  qty: 500,
  ...c,
});
const sticker = (c: Partial<Choice> & Pick<Choice, "shape" | "w" | "h">): Choice => ({
  material: "vinyl",
  finish: "gloss",
  format: "cut",
  qty: 100,
  ...c,
});

const ALL: Product[] = [
  // ---------- labels, by product ----------
  {
    slug: "custom-labels",
    updated: "2026-12-04",
    name: "Custom labels",
    plural: "custom labels",
    range: "labels",
    kind: "custom",
    group: "format",
    tagline: "Any shape, any size, on rolls or sheets.",
    aboutTitle: "Custom labels. Your size. Your style.",
    about: [
      "Make your products and packaging your own with labels cut to your chosen shape and size. Pick a material and finish to suit your brand, then enter your dimensions and quantity to see your price.",
      "Choose waterproof BOPP, white paper, kraft, or a metallic finish for bottles, jars, bags, and boxes. Upload your artwork or share your idea with our designers. We’ll check your file and send a free proof for you to approve before printing.",
    ],
    bulk: { title: "Custom labels. More for your budget.", text: "Get a lower price per label when you order 500 or more. Choose your size, material, and quantity to see your price upfront, with no setup fees or plate charges. Orders over $500 can be paid by invoice." },
    cta: { title: "Your brand. Your way. Your labels.", text: "Choose the size, shape, and finish that suit your packaging. Upload your artwork or let us design it, then approve your free proof before we print." },
    uses: ["Jars and bottles", "Boxes and bags", "Tins and cans", "Candles and soap", "Gift and retail"],
    image: { src: "/products/realistic/custom-labels.webp", w: 1024, h: 1280, alt: "Jar, kraft pouch and carton with wide rectangular Your Brand labels", thumb: "/products/realistic/custom-labels-thumb.webp", label: { src: "/products/labels/jam.webp", w: 720, h: 334, aspect: 2.0886 } },
    tone: "sky",
    defaults: label({ shape: "die-cut", w: 3, h: 2 }),
    presets: LABEL_PRESETS,
    badge: "Start here",
    seo: {
      title: "Custom labels in any size",
      description: "Custom product labels on rolls or sheets, in any shape and size. Waterproof BOPP, paper, kraft and metallic. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "roll-labels",
    updated: "2026-12-04",
    name: "Roll labels",
    plural: "roll labels",
    range: "labels",
    kind: "custom",
    group: "format",
    tagline: "On a roll, for packing lines and label applicators.",
    aboutTitle: "Roll labels for your next production run.",
    about: [
      "Keep your packing line moving with custom labels supplied on rolls. Peel and apply them by hand, use a dispenser, or order to suit your label applicator. A practical choice for labelling bottles, jars, bags, and boxes in larger batches.",
      "Choose your shape, size, and material. If you use a machine, share its roll requirements so we can confirm the core size and unwind direction with your proof.",
    ],
    bulk: { title: "More roll labels. Lower unit cost.", text: "Keep enough labels on hand for your next production run. Bulk pricing starts at 500 labels, with your price shown as you order. There are no setup fees or plate charges. Orders over $500 can be paid by invoice." },
    cta: { title: "Roll labels. Ready for your line.", text: "Order custom roll labels for your next batch. Choose your size and material, upload your artwork, and share any applicator requirements. We’ll confirm the roll details and send a free proof for your approval before printing." },
    uses: ["Packing lines", "Label applicators", "Food and drink", "Cosmetics", "Shipping and fulfilment"],
    image: { src: "/products/realistic/roll-labels.webp", w: 1024, h: 1280, alt: "Roll of 3 by 2 inch rounded Your Brand labels on glassine backing", thumb: "/products/realistic/roll-labels-thumb.webp", label: { src: "/products/labels/jam.webp", w: 720, h: 334, aspect: 2.0886 } },
    tone: "cream",
    defaults: label({ shape: "die-cut", w: 3, h: 2, qty: 1000 }),
    presets: LABEL_PRESETS,
    badge: "For business",
    seo: {
      title: "Custom roll labels",
      description: "Custom roll labels for packing lines and label applicators. Any size, waterproof BOPP or paper, bulk prices from 500 labels. Free proof before we print.",
    },
  },
  {
    slug: "food-labels",
    updated: "2026-12-04",
    name: "Food labels",
    plural: "food labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For jars, tubs, bags and boxes of food.",
    aboutTitle: "About food labels",
    about: [
      "Print food labels for jam jars, sauce bottles, bakery boxes, snack pouches, and spice tins. Choose white BOPP for jars and bottles that need a waterproof, wipe-clean label, or uncoated paper for dry goods you date by hand.",
      "Leave space in your design for ingredients, batch numbers, or best-before dates. Send us your artwork or ask us to design the label for you. We’ll check the file and send a free proof for you to approve before we print.",
    ],
    bulk: { title: "Bigger batch? Pay less per label.", text: "Printing labels for a larger run of jars, bottles, or pouches? Bulk pricing starts at 500 labels. Enter your quantity to see the price upfront, with no setup or plate fees. Orders over $500 can be paid by invoice." },
    cta: { title: "Need labels? Contact us!", text: "Get custom food labels sized for your jars, bottles, or pouches. Upload your artwork or let us design it, then approve a free proof before we print. Bulk pricing starts at 500 labels." },
    uses: ["Jams and preserves", "Sauces and dressings", "Bakery boxes", "Snacks and spices", "Meal prep"],
    image: { src: "/products/realistic/food-labels.webp", w: 1024, h: 1280, alt: "Strawberry jam jar with a round 3 inch Your Brand food label", thumb: "/products/realistic/food-labels-thumb.webp", label: { src: "/products/labels/jam.webp", w: 720, h: 334, aspect: 2.0886 } },
    tone: "sand",
    defaults: label({ shape: "die-cut", w: 3, h: 3 }),
    presets: [
      [2, 2],
      [2.5, 2.5],
      [3, 3],
      [3, 2],
      [4, 3],
    ],
    seo: {
      title: "Custom food labels",
      description: "Custom food labels for jars, tubs, bags and boxes. Waterproof BOPP or paper, any size, on rolls or sheets. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "beverage-labels",
    updated: "2026-12-04",
    name: "Beverage labels",
    plural: "beverage labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "Wrap-around labels for bottles and cans.",
    aboutTitle: "Here’s what you must know",
    about: [
      "Give your kombucha, juice, cold brew, beer, or soda a look people recognise. Choose a wraparound label for more room to tell your story, or separate front and back labels to keep your branding and product details in their own space.",
      "Choose waterproof white BOPP for a solid background or clear BOPP to let your drink’s colour show through. Enter your label dimensions and send us your artwork. We’ll check the file and send a free proof for you to approve before printing.",
    ],
    bulk: { title: "Big on flavour. Less per label.", text: "Preparing for your next beverage run? Bulk pricing starts at 500 labels, so you can stock up at a lower cost per label. See your price as you order, with no setup fees or plate charges. Invoice payment is available for orders over $500." },
    cta: { title: "Get your next batch ready", text: "Finish your bottles and cans with custom beverage labels sized to fit. Upload your artwork or let us design it, then approve your free proof before we print. Bulk pricing starts at 500 labels." },
    uses: ["Kombucha and juice", "Craft beer and cider", "Cold brew", "Water and soda", "Hot sauce"],
    image: { src: "/products/realistic/beverage-labels.webp", w: 1024, h: 1280, alt: "Amber kombucha bottle with a wide teal Your Brand wrap-around label", thumb: "/products/realistic/beverage-labels-thumb.webp", label: { src: "/products/labels/kombucha.webp", w: 720, h: 383, aspect: 1.976 } },
    tone: "sky",
    defaults: label({ shape: "die-cut", w: 6, h: 2.5 }),
    presets: [
      [4, 3],
      [5, 3],
      [6, 2.5],
      [7, 3],
      [8, 4],
    ],
    seo: {
      title: "Custom beverage and bottle labels",
      description: "Custom beverage labels for bottles and cans: wrap-arounds and front labels on waterproof BOPP. Any size, free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "bottle-labels",
    updated: "2026-12-04",
    name: "Bottle labels",
    plural: "bottle labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For oil, wine, spirits and sauce bottles.",
    aboutTitle: "About bottle labels",
    about: [
      "Give your olive oil, wine, spirits, and sauces a look of their own. Choose waterproof BOPP for bottles that get splashed, clear film to let the contents show through, or metallic finishes for a little extra shine.",
      "Measure the area where your label will sit, then choose your size and upload your artwork. Need help with the design? We can create it for you. You’ll receive a free proof to approve before we print.",
    ],
    bulk: { title: "More bottles. Less per label.", text: "Stocking up for your next bottling run? Bulk pricing starts at 500 labels, with your price shown as you order. There are no setup fees or plate charges, and orders over $500 can be paid by invoice." },
    cta: { title: "Put your brand name on every bottle.", text: "Make your next bottling run your own with custom labels sized to fit. Upload your artwork or let us design it, then approve your free proof. Ordering 500 or more? Bulk pricing is built in." },
    moreTitle: "More options for you!",
    uses: ["Olive oil and vinegar", "Wine and spirits", "Sauces and syrups", "Cleaning products"],
    image: { src: "/products/realistic/bottle-labels.webp", w: 1024, h: 1280, alt: "Olive oil bottle with a tall 3 by 4 inch rounded Your Brand label", thumb: "/products/realistic/bottle-labels-thumb.webp", label: { src: "/products/labels/olive-oil.webp", w: 564, h: 720, aspect: 0.7959 } },
    tone: "cream",
    defaults: label({ shape: "die-cut", w: 3, h: 4, finish: "matte" }),
    presets: [
      [2, 3],
      [3, 4],
      [3.5, 4.5],
      [4, 5],
    ],
    seo: {
      title: "Custom bottle labels",
      description: "Custom bottle labels for oil, wine, spirits and sauces. Oil-resistant BOPP, paper or metallic silver, any size. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "coffee-labels",
    updated: "2026-12-15",
    name: "Coffee & tea labels",
    plural: "coffee and tea labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For tins, bags and pouches.",
    aboutTitle: "COFFEE LABELS & TEA LABELS",
    about: [
      "Give every roast and blend a recognisable place in your collection. Create custom coffee labels for bags, tins and pouches, with room for origins, tasting notes, roast dates and brewing instructions.",
      "Choose kraft for a natural brown background, white paper for dry packaging or BOPP for a film finish. Upload your artwork or ask us to design it, then approve a free digital proof before printing.",
    ],
    bulk: { title: "STOCK UP FOR YOUR NEXT ROAST OR BLEND", text: "Order coffee labels at bulk prices from 500. See your price as you choose your quantity, with no setup fees or plate charges." },
    cta: { title: "GIVE YOUR BLEND ITS SIGNATURE LOOK", text: "Create custom coffee labels that bring your bags, tins and pouches together as one recognisable range. Choose your options, upload your artwork and approve a free digital proof before printing." },
    uses: ["Coffee bags", "Tea tins", "Pouches", "Subscription boxes"],
    image: { src: "/products/realistic/coffee-labels.webp", w: 1024, h: 1280, alt: "Kraft coffee pouch with a tall matte black Your Brand die-cut label", thumb: "/products/realistic/coffee-labels-thumb.webp", label: { src: "/products/labels/coffee.webp", w: 579, h: 720, aspect: 1.2041 } },
    tone: "sand",
    defaults: label({ shape: "die-cut", w: 3, h: 4, finish: "matte" }),
    presets: [
      [2, 3],
      [3, 4],
      [3, 3],
      [4, 5],
    ],
    seo: {
      title: "Coffee Labels & Tea Labels | Custom Printing | Label Bros",
      description: "Order custom coffee labels and tea labels for bags, tins and pouches. Choose materials, sizes and finishes, with upfront pricing and a free digital proof.",
    },
  },
  {
    slug: "candle-labels",
    updated: "2026-12-04",
    name: "Candle labels",
    plural: "candle labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For jars, tins and lids.",
    aboutTitle: "Set the mood. Make your mark.",
    about: [
      "Give every scent its own identity with custom labels for candle jars and tins. Match your front label with a lid sticker, and use a separate base label for care instructions and safety information.",
      "Choose matte for a soft finish, kraft paper for a handmade feel, or metallic silver for added shine. Upload your artwork or let us design it, then approve a free proof before we print.",
    ],
    bulk: { title: "Your next pour. A better price.", text: "Getting ready for market season or a bigger candle run? Bulk pricing starts at 500 labels, with your price shown as you order. No setup fees or plate charges. Orders over $500 can be paid by invoice." },
    cta: { title: "You make the candle. We print the label.", text: "Put the finishing touch on your candle collection with custom labels for jars, tins, and lids. Send us your artwork or let us design it, then approve your free proof before printing." },
    uses: ["Candle jars", "Tins and lids", "Wax melts", "Diffusers"],
    image: { src: "/products/realistic/candle-labels.webp", w: 1024, h: 1280, alt: "Soy candle in a glass tumbler with a round 3 inch Your Brand label", thumb: "/products/realistic/candle-labels-thumb.webp", label: { src: "/products/labels/candle.webp", w: 720, h: 384, aspect: 1.8142 } },
    tone: "cream",
    defaults: label({ shape: "die-cut", w: 3, h: 3, finish: "matte" }),
    presets: [
      [2, 2],
      [2.5, 2.5],
      [3, 3],
      [3, 2],
    ],
    seo: {
      title: "Custom candle labels",
      description: "Custom candle labels for jars, tins and lids. Matte BOPP, paper or metallic silver, any shape and size. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "cosmetic-labels",
    updated: "2026-12-04",
    name: "Cosmetic labels",
    plural: "cosmetic labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For skincare, soap and bath products.",
    aboutTitle: "Custom labels for skincare, soap & more",
    about: [
      "Give your serums, creams, soaps, and bath products a consistent look across bottles, jars, and boxes. Choose white BOPP for a solid background, clear film to showcase your packaging, or metallic finishes for added shine.",
      "Make room for ingredients, directions, and product details, even on smaller containers. Send us your artwork or let us design it. We’ll check the layout and small text, then send a free proof for you to approve before printing.",
    ],
    bulk: { title: "Cosmetic labels. Bulk savings.", text: "Getting ready for your next production run? Order 500 or more cosmetic labels for a lower price per label. See your pricing as you order, with no setup fees or plate charges. Orders over $500 can be paid by invoice." },
    cta: { title: "Let’s print your cosmetic labels.", text: "Give your jars, bottles, and boxes a consistent look across your beauty range. Choose your label size and finish, then upload your artwork or let us design it. Approve your free proof and we’ll take care of printing." },
    uses: ["Serums and oils", "Creams and balms", "Soap and bath", "Hair care"],
    image: { src: "/products/realistic/cosmetic-labels.webp", w: 1024, h: 1280, alt: "Amber dropper bottle with a portrait sage Your Brand cosmetic label", thumb: "/products/realistic/cosmetic-labels-thumb.webp", label: { src: "/products/labels/face-oil.webp", w: 720, h: 497, aspect: 1.4177 } },
    tone: "sky",
    defaults: label({ shape: "die-cut", w: 1.5, h: 2, finish: "matte" }),
    presets: [
      [1, 2],
      [1.5, 2],
      [2, 3],
      [2.5, 2.5],
    ],
    seo: {
      title: "Custom cosmetic and skincare labels",
      description: "Custom cosmetic labels for skincare, soap and bath products. Waterproof BOPP, paper or metallic silver, any size. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "wine-beer-labels",
    updated: "2026-12-04",
    name: "Wine & beer labels",
    plural: "wine and beer labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For wine, beer, cider and spirits.",
    aboutTitle: "Wine and beer labels worth raising a glass to",
    about: [
      "Dress your wine, craft beer, cider, and spirits in labels that look as good as what’s inside. Choose waterproof BOPP for bottles that go from the fridge to the ice bucket, or white paper for a classic cellar look.",
      "For a premium finish, choose metallic silver or gold. Enter your label size, upload your artwork or let us design it, and approve your free proof before we print.",
    ],
    bulk: { title: "Bottling day? Stock up for less.", text: "Bulk pricing starts at 500 labels, so every case costs less to label. Your price updates as you order, with no setup fees or plate charges." },
    cta: { title: "Make every bottle look the part.", text: "Choose your size and material, then upload your artwork or let us design it. You’ll approve a free proof before we print." },
    uses: ["Wine and cider", "Craft beer", "Spirits", "Mead and kombucha", "Gift bottles"],
    image: { src: "/products/realistic/wine-beer-labels.webp", w: 1024, h: 1280, alt: "Wine bottle with a gold-lettered Your Brand label on cream paper beside a beer bottle with a navy label", thumb: "/products/realistic/wine-beer-labels-thumb.webp", label: { src: "/products/labels/wine.webp", w: 595, h: 720, aspect: 0.8303 } },
    tone: "ink",
    defaults: label({ shape: "die-cut", w: 3.5, h: 4, finish: "matte" }),
    presets: [
      [3, 3],
      [3.5, 4],
      [4, 5],
      [5, 6],
    ],
    seo: {
      title: "Custom wine and beer labels",
      description: "Custom wine and beer labels on waterproof BOPP, paper or metallic silver and gold. Any size, free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "supplement-labels",
    updated: "2026-12-04",
    name: "Supplement labels",
    plural: "supplement labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For vitamin bottles, tubs and pouches.",
    aboutTitle: "Supplement labels that look as good as your formula",
    about: [
      "Label vitamin bottles, protein tubs, capsule jars, and powder pouches with a clean, professional finish. Waterproof white BOPP wipes clean of oils and powders, and a wraparound label gives you room for directions, ingredients, and your NPN.",
      "Send us your artwork or ask us to design it. We’ll check your file and small text, then send a free proof for you to approve before we print.",
    ],
    bulk: { title: "Bigger batches. Lower cost per label.", text: "Bulk pricing starts at 500 labels, with your price shown as you order. There are no setup fees or plate charges, so every new batch is simple to reorder." },
    cta: { title: "Ready for your next production run.", text: "Choose your size and material, upload your artwork or let us design it, and approve your free proof before we print. Bulk pricing starts at 500 labels." },
    uses: ["Vitamins and capsules", "Protein and powders", "Gummies", "Herbal remedies", "Pet supplements"],
    image: { src: "/products/realistic/supplement-labels.webp", w: 1024, h: 1280, alt: "Two white supplement bottles with green wraparound Your Brand labels", thumb: "/products/realistic/supplement-labels-thumb.webp", label: { src: "/products/labels/supplement.webp", w: 720, h: 412, aspect: 1.7026 } },
    tone: "sky",
    defaults: label({ shape: "die-cut", w: 5, h: 2.5 }),
    presets: [
      [4, 2],
      [5, 2.5],
      [6, 3],
      [7, 3],
    ],
    seo: {
      title: "Custom supplement labels",
      description: "Custom supplement and vitamin labels on waterproof BOPP, as wraparound or front labels, in any size. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "bakery-labels",
    updated: "2026-12-04",
    name: "Bakery & sweets labels",
    plural: "bakery labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "For cake boxes, cookie bags and sweets.",
    aboutTitle: "Labels for everything fresh from your oven",
    about: [
      "Seal cake boxes, cookie bags, macaron boxes, and chocolate bars with labels that match your brand. Kraft paper gives a warm, homemade look, while white BOPP stays bright and wipes clean.",
      "Leave room in your design for flavours, ingredients, or a best-before date you can write by hand on uncoated paper. Upload your artwork or let us design it, and approve your free proof before we print.",
    ],
    bulk: { title: "Busy season? Bake in the savings.", text: "Bulk pricing starts at 500 labels, so you’re ready for holidays and markets for less per label. Your price updates as you order, with no setup fees or plate charges." },
    cta: { title: "Put your name on every treat.", text: "Choose your shape and size for boxes, bags, and jars. Upload your artwork or let us design it, then approve your free proof before we print." },
    uses: ["Cake and pastry boxes", "Cookie bags", "Chocolate and candy", "Macarons", "Market stalls"],
    image: { src: "/products/realistic/bakery-labels.webp", w: 1024, h: 1280, alt: "Bakery box and cookie bag sealed with round 2.5 inch kraft Your Brand labels", thumb: "/products/realistic/bakery-labels-thumb.webp", label: { src: "/products/labels/bakery.webp", w: 720, h: 718, aspect: 1.0029 } },
    tone: "cream",
    defaults: label({ shape: "circle", w: 2.5, h: 2.5, material: "kraft", finish: "uncoated" }),
    presets: [
      [2, 2],
      [2.5, 2.5],
      [3, 3],
      [3, 2],
    ],
    seo: {
      title: "Custom bakery and sweets labels",
      description: "Custom bakery labels for cake boxes, cookie bags and sweets. Kraft, paper or waterproof BOPP, any shape and size. Free proof, bulk pricing from 500.",
    },
  },
  {
    slug: "logo-labels",
    updated: "2026-12-04",
    name: "Logo & thank-you labels",
    plural: "logo labels",
    range: "labels",
    kind: "custom",
    group: "product",
    tagline: "Seal boxes, bags and tissue with your logo.",
    aboutTitle: "Your logo on every box you send",
    about: [
      "Seal mailer boxes, tissue paper, shopping bags, and gift wrap with a label that says it’s from you. Add a thank-you, your website, or your social handle, and turn every delivery into a small moment for your customer.",
      "Rolls make it quick to label at the packing table, and metallic gold or silver makes an unboxing feel special. Upload your logo or let us design it, and approve your free proof before we print.",
    ],
    bulk: { title: "Ship more. Pay less per label.", text: "Bulk pricing starts at 500 labels, enough to seal months of orders. Your price updates as you order, with no setup fees or plate charges." },
    cta: { title: "Make every unboxing yours.", text: "Pick a size for your boxes and bags, choose your material, and upload your logo or let us design it. You’ll approve a free proof before we print." },
    uses: ["Mailer boxes", "Tissue paper", "Shopping bags", "Gift wrap", "Thank-you notes"],
    image: { src: "/products/realistic/logo-labels.webp", w: 1024, h: 1280, alt: "Black mailer box sealed with a round black and gold Your Brand thank-you label beside a roll of matching labels", thumb: "/products/realistic/logo-labels-thumb.webp", label: { src: "/products/labels/seal.webp", w: 720, h: 716, aspect: 1.0059 } },
    tone: "yellow",
    defaults: label({ shape: "circle", w: 2, h: 2 }),
    presets: [
      [1.5, 1.5],
      [2, 2],
      [2.5, 2.5],
      [3, 3],
    ],
    seo: {
      title: "Custom logo and thank-you labels",
      description: "Custom logo labels and thank-you seals for boxes, bags and tissue paper, on rolls or sheets: white, clear, kraft or metallic. Free proof, bulk from 500.",
    },
  },
  {
    slug: "circle-labels",
    updated: "2026-12-04",
    name: "Circle labels & seals",
    plural: "circle labels",
    range: "labels",
    kind: "custom",
    group: "format",
    tagline: "Round labels for lids, boxes and packaging seals.",
    aboutTitle: "Circle labels. The finishing touch.",
    about: [
      "Add your logo to jar lids, close paper bags, or finish gift boxes with custom circle labels and seals. Print your brand name, a thank-you message, or a design that makes each package feel personal.",
      "Choose your diameter, material, and finish, with sizes starting at 0.75 inches. Send us your artwork or let us design it, then approve a free proof before we print.",
    ],
    bulk: { title: "More circle labels. Less per seal.", text: "Stock up on logo labels, packaging seals, and thank-you stickers for every order you pack. Bulk pricing starts at 500 labels, with prices shown upfront and no setup fees or plate charges. Orders over $500 can be paid by invoice." },
    cta: { title: "Finish your packaging with circle labels.", text: "Put your logo on the lid or a thank-you on every order. Choose your size, material, and finish, then send your artwork or let us design it. Approve your free proof, and we’ll get printing." },
    uses: ["Jar lids", "Box and bag seals", "Thank-you labels", "Logo labels"],
    image: { src: "/products/realistic/circle-labels.webp", w: 1024, h: 1280, alt: "Kraft packaging sealed with matching round 2 inch Your Brand labels", thumb: "/products/realistic/circle-labels-thumb.webp", label: { src: "/products/labels/jam.webp", w: 720, h: 334, aspect: 2.0886 } },
    tone: "cream",
    defaults: label({ shape: "die-cut", w: 2, h: 2, qty: 1000 }),
    presets: [
      [1, 1],
      [1.5, 1.5],
      [2, 2],
      [3, 3],
    ],
    seo: {
      title: "Custom circle labels and packaging seals",
      description: "Custom circle labels and seals for lids, boxes and bags. Any size, on rolls or sheets, waterproof BOPP or paper. Bulk pricing from 500.",
    },
  },
  {
    slug: "sheet-labels",
    updated: "2026-12-04",
    name: "Sheet labels",
    plural: "sheet labels",
    range: "labels",
    kind: "custom",
    group: "format",
    tagline: "Several to a sheet, easy to store and peel by hand.",
    aboutTitle: "Sheet labels for hands-on packing.",
    about: [
      "Keep your labels close at hand with printed sheets that are easy to stack, store, and peel. A practical choice for small batches of jars, bags, boxes, and products you label by hand.",
      "Choose your shape, size, and material. We’ll arrange your labels to make the most of each sheet and show you the layout on your free proof before printing.",
    ],
    bulk: { title: "More sheet labels. Less per label.", text: "Keep extra sheets ready for your next packing day. Order 500 or more labels to unlock bulk pricing, with your price shown upfront and no setup fees or plate charges. Invoice payment is available on orders over $500." },
    cta: { title: "Let’s get your order started", text: "Get custom labels ready to peel and apply to your jars, bags, and boxes. Choose your size and material, then upload your artwork or let us design it. We’ll send a free proof for your approval before printing." },
    uses: ["Small batches", "Markets and pop-ups", "Hand labelling", "Office and storage"],
    image: { src: "/products/realistic/sheet-labels.webp", w: 1024, h: 1280, alt: "Letter-size sheet of eight 3 by 2 inch Your Brand labels with one corner lifted", thumb: "/products/realistic/sheet-labels-thumb.webp", label: { src: "/products/labels/candle.webp", w: 720, h: 384, aspect: 1.8142 } },
    tone: "sand",
    defaults: label({ shape: "die-cut", w: 3, h: 2, format: "sheet", qty: 250 }),
    presets: LABEL_PRESETS,
    seo: {
      title: "Custom sheet labels",
      description: "Custom labels printed on sheets, in any shape and size, on waterproof BOPP, paper or kraft. Easy to peel by hand. Free proof, bulk pricing from 500.",
    },
  },

  // ---------- stickers, by material (as Kraftix sorts them; client, 2026-11-12) ----------
  {
    slug: "vinyl-stickers",
    updated: "2026-12-04",
    name: "Vinyl stickers",
    plural: "vinyl stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "Thick, waterproof vinyl in gloss or matte.",
    aboutTitle: "Make your mark with vinyl stickers",
    about: [
      "Put your artwork on laptops, water bottles, merch, and packaging with thick white vinyl stickers. Resistant to water, sunlight, and scratches, they keep your design looking sharp through everyday use.",
      "Cut around your design or choose a circle, square, or rounded rectangle. Pick your size and a gloss or matte finish, then approve your free proof before we print.",
    ],
    specs: [
      ["Shapes", "Custom die-cut, circle, or square"],
      ["Sizes", "Custom widths and heights from 1 to 24 inches"],
      ["Material", "White vinyl"],
      ["Finishes", "Gloss or matte"],
      ["Artwork", "Upload your design, request design help, or send your file after ordering"],
      ["Proof", "Free digital proof, reviewed by our team and approved by you before printing"],
    ],
    cta: { title: "Make your mark with vinyl stickers.", text: "Turn your logo or artwork into stickers for laptops, bottles, packaging, and giveaways. Choose your size, shape, and finish, then approve your free proof before we print." },
    uses: ["Merch and giveaways", "Laptops and bottles", "Packaging", "Events"],
    image: { src: "/products/realistic/vinyl-stickers.webp", w: 1024, h: 1280, alt: "Three 3 inch Your Brand vinyl stickers with gloss and white die-cut borders", thumb: "/products/realistic/vinyl-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "cream",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3 }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["vinyl"],
    badge: "Most popular",
    seo: {
      title: "Custom vinyl stickers",
      description: "Custom waterproof vinyl stickers in gloss or matte, die-cut or any shape, any size from 1 to 24 inches. Free proof before we print.",
    },
  },
  {
    slug: "clear-stickers",
    updated: "2026-12-04",
    name: "Clear stickers",
    plural: "clear stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "Transparent vinyl: only your design shows.",
    aboutTitle: "Clear stickers that make the surface part of the design",
    about: [
      "Let glass, coloured bottles, and packaging become the backdrop to your design. Clear vinyl stays transparent in unprinted areas, giving logos, lettering, and illustrations a clean, integrated look.",
      "Use clear stickers on windows, jars, bottles, or product boxes. Keep the colour of the surface in mind when choosing your artwork, as it will show through the clear areas and influence the finished look.",
    ],
    cta: { title: "Make your brand clear.", text: "Put your logo on glass, your artwork on a bottle, or your name on every package. Custom clear stickers let the surface show through while making the design your own." },
    uses: ["Windows and glass", "Bottles", "Packaging"],
    image: { src: "/products/realistic/clear-stickers.webp", w: 1024, h: 1280, alt: "Clear glass jar with a transparent 3 inch Your Brand vinyl sticker", thumb: "/products/realistic/clear-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "sky",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, material: "clear-vinyl" }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["clear-vinyl"],
    seo: {
      title: "Custom clear stickers",
      description: "Custom clear vinyl stickers for windows, glass and packaging, in any shape and size. Free proof before we print, printed in Canada, free shipping over $100.",
    },
  },
  {
    slug: "holographic-stickers",
    updated: "2026-12-04",
    name: "Holographic stickers",
    plural: "holographic stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "Rainbow foil that shifts as it moves.",
    aboutTitle: "Give your artwork the holographic treatment",
    about: [
      "Give your logo or artwork a rainbow finish that shifts as it catches the light. Holographic stickers add colour and shine to merch, packaging, laptops, and giveaways.",
      "Choose your size and shape, then send us your design or let us create it. You’ll receive a free digital proof to review the artwork and cut line before printing.",
    ],
    cta: { title: "Give your design a holographic twist.", text: "Transform your logo or artwork into custom stickers with a shifting rainbow shine. Choose your size and shape, upload your design, and approve a free proof before we print." },
    uses: ["Merch", "Limited drops", "Packaging", "Events"],
    image: { src: "/products/realistic/holographic-stickers.webp", w: 1024, h: 1280, alt: "Two 3 inch Your Brand holographic stickers with realistic rainbow foil", thumb: "/products/realistic/holographic-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "ink",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, material: "holographic", qty: 100 }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["holographic"],
    seo: {
      title: "Custom holographic stickers",
      description: "Custom holographic stickers in rainbow foil, in any shape and size. Free proof before we print, printed in Canada, free shipping in Canada over $100.",
    },
  },
  {
    slug: "glitter-stickers",
    updated: "2026-12-04",
    name: "Glitter stickers",
    plural: "glitter stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "A glitter film that sparkles in every light.",
    aboutTitle: "Glitter stickers. Give your design some sparkle.",
    about: [
      "Print your logo, lettering, or artwork on glitter film for a finish that sparkles as it catches the light. Add them to party favours, gift packaging, merch, or sticker collections for a playful finishing touch.",
      "Choose a simple design to let the glitter shine, or use bold artwork to make it part of the look.",
    ],
    cta: { title: "Make your next sticker a glitter one.", text: "Planning a merch drop, party, or special release? Give people a little sparkle to take home with custom glitter stickers made with your artwork." },
    uses: ["Merch", "Gifts", "Events"],
    image: { src: "/products/realistic/glitter-stickers.webp", w: 1024, h: 1280, alt: "Pink and gold 3 inch Your Brand stickers showing fine glitter film", thumb: "/products/realistic/glitter-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "ink",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, material: "glitter", qty: 100 }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["glitter"],
    seo: {
      title: "Custom glitter stickers",
      description: "Custom glitter stickers that sparkle in every light, in any shape and size. Free proof before we print, printed in Canada, free shipping over $100.",
    },
  },
  {
    slug: "kraft-stickers",
    updated: "2026-12-04",
    name: "Kraft paper stickers",
    plural: "kraft paper stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "Natural brown paper with a handmade feel.",
    aboutTitle: "Kraft paper stickers for the finishing touch",
    about: [
      "Finish your packaging with natural brown kraft stickers that give boxes, bags, and gifts a handmade feel. Use them for your logo, a thank-you message, or a finishing detail on products you pack by hand.",
      "Choose your size and shape, then upload your artwork or let us design it. Best suited to dry, indoor use. You’ll receive a free proof to approve before printing.",
    ],
    cta: { title: "Packed with care. Finished with kraft.", text: "Add your name to the gift wrap, a thank-you to the bag, or your logo to every box. Custom kraft paper stickers make those small details feel like part of your brand." },
    uses: ["Packaging seals", "Thank-you notes", "Gift wrap", "Bakeries"],
    image: { src: "/products/realistic/kraft-stickers.webp", w: 1024, h: 1280, alt: "Round 2 inch kraft Your Brand thank-you stickers on white tissue wrapping", thumb: "/products/realistic/kraft-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "sand",
    defaults: sticker({ shape: "die-cut", w: 2, h: 2, material: "kraft", finish: "uncoated" }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["kraft"],
    seo: {
      title: "Custom kraft paper stickers",
      description: "Custom kraft paper stickers with a natural, handmade look, in any shape and size. Free proof before we print, printed in Canada, free shipping over $100.",
    },
  },
  {
    slug: "metallic-stickers",
    updated: "2026-12-04",
    name: "Silver & gold stickers",
    plural: "metallic stickers",
    range: "stickers",
    kind: "custom",
    group: "stickers",
    tagline: "Brushed silver or gold for a premium shine.",
    aboutTitle: "Silver & gold stickers. Showcase your brand in metallic.",
    about: [
      "Give your logo or artwork a metallic backdrop with custom silver and gold stickers. Silver adds a cool, reflective sheen, while gold brings a warmer finish to gift boxes, branded seals, and special edition packaging.",
      "Keep the design simple to show more of the metallic material, or pair it with bold lettering for a striking contrast.",
    ],
    cta: { title: "Make it official. Seal it in silver or gold.", text: "Finish your next gift box, product launch, or event package with a metallic sticker bearing your name. Choose silver or gold and make that final detail yours." },
    uses: ["Premium packaging", "Candles and spirits", "Gift boxes"],
    image: { src: "/products/realistic/metallic-stickers.webp", w: 1024, h: 1280, alt: "Matching round 2 inch gold and silver Your Brand metallic stickers", thumb: "/products/realistic/metallic-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "blue",
    defaults: sticker({ shape: "die-cut", w: 2, h: 2, material: "gold" }),
    presets: STICKER_PRESETS,
    shapes: ["die-cut", "circle", "square"],
    materials: ["gold", "silver"],
    badge: "Premium",
    seo: {
      title: "Custom silver and gold stickers",
      description: "Custom metallic silver and gold stickers in any shape and size, gloss or matte. Free proof before we print, printed in Canada, free shipping over $100.",
    },
  },

  // ---------- stickers, by use (2026-11-27) ----------
  {
    slug: "sticker-sheets",
    updated: "2026-12-04",
    name: "Sticker sheets",
    plural: "stickers on sheets",
    range: "stickers",
    kind: "custom",
    group: "uses",
    tagline: "Several stickers to a sheet, ready to hand out.",
    aboutTitle: "Sticker sheets. A whole set in one hand.",
    about: [
      "Put a set of your stickers on one sheet, ready to slip into orders, sell as merch, or hand out at the counter. Each sticker is cut around its design and peels straight off the sheet.",
      "Choose the size of each sticker and how many you need, and we lay them out on sheets for you. Mixing several designs? Upload them together or tell us in your note. You’ll approve a free proof before we print.",
    ],
    cta: { title: "One sheet. A whole set of stickers.", text: "Choose your sticker size and quantity, upload your designs or let us create them, and approve your free proof. We lay them out on sheets, ready to hand out." },
    uses: ["Merch and gift sets", "Order inserts", "Planners and journals", "Kids and classrooms"],
    image: { src: "/products/realistic/sticker-sheets.webp", w: 1024, h: 1280, alt: "Sheet of kiss-cut Your Brand vinyl stickers with one sticker peeling off", thumb: "/products/realistic/sticker-sheets-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "blue",
    defaults: sticker({ shape: "die-cut", w: 2, h: 2, format: "sheet" }),
    presets: [
      [1.5, 1.5],
      [2, 2],
      [3, 3],
      [4, 4],
    ],
    formats: ["sheet"],
    seo: {
      title: "Custom sticker sheets",
      description: "Custom kiss-cut sticker sheets: several die-cut stickers to a sheet, in vinyl, clear, holographic and more. Any size, free proof before we print.",
    },
  },
  {
    slug: "thank-you-stickers",
    updated: "2026-12-04",
    name: "Thank-you stickers",
    plural: "thank-you stickers",
    range: "stickers",
    kind: "custom",
    group: "uses",
    tagline: "Small round stickers that say thanks.",
    aboutTitle: "Say thank you with every order",
    about: [
      "Close the tissue paper, seal the mailer, or tuck one in with the receipt. A thank-you sticker with your name on it turns a parcel into something your customer remembers.",
      "Choose a classic circle or have it cut around your design, then pick vinyl, kraft, or metallic silver or gold for a little extra shine. You’ll approve a free proof before we print.",
    ],
    cta: { title: "Thank them with your name on it.", text: "Pick a size for your packaging, choose your material and finish, and upload your design or let us create it. Approve your free proof and we’ll get printing." },
    uses: ["Mailers and boxes", "Tissue paper", "Shopping bags", "Order inserts"],
    image: { src: "/products/realistic/thank-you-stickers.webp", w: 1024, h: 1280, alt: "Tissue-wrapped parcel sealed with a coral Your Brand thank-you sticker beside a stack of matching stickers", thumb: "/products/realistic/thank-you-stickers-thumb.webp", label: { src: "/products/labels/thank-you.webp", w: 720, h: 716, aspect: 1.0059 } },
    tone: "sand",
    defaults: sticker({ shape: "circle", w: 2, h: 2, finish: "matte" }),
    presets: [
      [1.5, 1.5],
      [2, 2],
      [2.5, 2.5],
      [3, 3],
    ],
    shapes: ["circle", "square", "die-cut"],
    seo: {
      title: "Custom thank-you stickers",
      description: "Custom thank-you stickers for packaging, in vinyl, kraft or metallic silver and gold. Any size, free proof before we print.",
    },
  },
  {
    slug: "event-stickers",
    updated: "2026-12-04",
    name: "Event & promo stickers",
    plural: "promo stickers",
    range: "stickers",
    kind: "custom",
    group: "uses",
    tagline: "Giveaways for markets, shows and launches.",
    aboutTitle: "Stickers people actually take home",
    about: [
      "Fill the bowl at your market stall, hand them out at trade shows, or drop a few in every swag bag. A good sticker ends up on a laptop or water bottle and keeps your name in sight long after the event.",
      "Order a big batch for less per sticker and choose a material that stands out: vinyl, holographic, glitter, or clear. Upload your design or let us create it, and approve your free proof before we print.",
    ],
    cta: { title: "Your next event starts with a sticker.", text: "Choose your size, material, and quantity, then upload your design or let us create it. Approve your free proof and we’ll get printing." },
    uses: ["Markets and pop-ups", "Trade shows", "Swag bags", "Launches and festivals"],
    image: { src: "/products/realistic/event-stickers.webp", w: 1024, h: 1280, alt: "Glass bowl full of die-cut Your Brand vinyl giveaway stickers", thumb: "/products/realistic/event-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "sky",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, qty: 250 }),
    presets: STICKER_PRESETS,
    seo: {
      title: "Custom event and promo stickers",
      description: "Custom event and promotional stickers for markets, trade shows and giveaways. Vinyl, holographic, glitter or clear, any size. Bulk prices, free proof.",
    },
  },

  // ---------- sticker deals (Sticker Bros' published deals, 2026-11-09; to be checked weekly) ----------
  {
    slug: "50-3in-custom-stickers",
    updated: "2026-12-04",
    name: "50 custom stickers, 3 in",
    plural: "custom stickers",
    range: "stickers",
    kind: "deal",
    group: "deals",
    tagline: "Fifty 3 inch die-cut stickers of your design.",
    aboutTitle: "50 custom stickers. Make them yours.",
    about: [
      "Turn your logo, illustration, or favourite design into 50 vinyl stickers to share, sell, or give away. Each sticker follows the shape of your artwork and measures 3 inches at its widest or tallest point.",
      "Bring your own design or let us create it for you. You’ll see a free proof before we print.",
    ],
    cta: { title: "Get your first batch of 50 out there.", text: "Hand them out at your next event, tuck them into orders, or sell them as merch. Get 50 vinyl stickers cut around your design, each measuring 3 inches on its longest side." },
    uses: ["Try a design", "Events", "Merch"],
    image: { src: "/products/realistic/50-3in-custom-stickers.webp", w: 1024, h: 1280, alt: "Stack of matching 3 inch red Your Brand custom vinyl stickers", thumb: "/products/realistic/50-3in-custom-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "ink",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, qty: 50 }),
    presets: [],
    priceUsd: 29,
    valueUsd: 71,
    badge: "Deal",
    seo: { title: "50 custom stickers, 3 inch", description: "Fifty 3 inch die-cut vinyl stickers of your design at one fixed price. Upload your artwork, approve your free proof, and we print them in Canada." },
  },
  {
    slug: "250-3in-vinyl-stickers",
    updated: "2026-12-04",
    name: "250 vinyl stickers, 3 in",
    plural: "vinyl stickers",
    range: "stickers",
    kind: "deal",
    group: "deals",
    tagline: "Two hundred and fifty 3 inch vinyl stickers.",
    aboutTitle: "250 vinyl stickers. Get your brand out there.",
    about: [
      "Keep a stack at your counter, pack one with every order, or take them to your next event. Get 250 vinyl stickers cut around your artwork, each measuring 3 inches on its longest side.",
      "Upload your design or let us create it for you. Review your free proof, approve it, and we’ll get printing.",
    ],
    cta: { title: "250 vinyl stickers. Plenty to pass around.", text: "Fill the giveaway basket, stock your merch table, or add your logo to outgoing orders. Get 250 stickers cut to your design, each measuring 3 inches on its longest side." },
    uses: ["Packaging", "Events", "Giveaways"],
    image: { src: "/products/realistic/250-3in-vinyl-stickers.webp", w: 1024, h: 1280, alt: "Bulk stacks of identical 3 inch Your Brand vinyl stickers beside a kraft envelope", thumb: "/products/realistic/250-3in-vinyl-stickers-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "cream",
    defaults: sticker({ shape: "die-cut", w: 3, h: 3, qty: 250 }),
    presets: [],
    priceUsd: 49,
    valueUsd: 150,
    badge: "Deal",
    seo: { title: "250 vinyl stickers, 3 inch", description: "Two hundred and fifty 3 inch die-cut vinyl stickers at one fixed price. Upload your artwork, approve your free proof, and we print them in Canada." },
  },

  // ---------- samples ----------
  {
    slug: "sample-pack",
    updated: "2026-12-04",
    name: "Sample pack",
    plural: "sample packs",
    range: "labels",
    kind: "deal",
    group: "samples",
    tagline: "Feel our materials before a big order.",
    aboutTitle: "15 samples. Find your finish.",
    about: [
      "See the shine, feel the paper, and compare the options in your hands. Our sample pack brings together 15 printed examples of label materials and sticker finishes to help you choose for your next project.",
      "The samples arrive printed and ready to explore. Just order your pack, and we’ll mail it to you.",
    ],
    cta: { title: "See it. Feel it. Then pick your favourite.", text: "Get 15 printed samples delivered to your door. Compare materials and finishes alongside your packaging, and find the look you want for your next order." },
    uses: ["Before a bulk order", "Choosing a material"],
    image: { src: "/products/realistic/sample-pack.webp", w: 1024, h: 1280, alt: "Sample pack with proportioned white, clear, kraft, metallic, holographic and glitter materials", thumb: "/products/realistic/sample-pack-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "yellow",
    defaults: label({ shape: "rectangle", w: 3, h: 2, qty: 15 }),
    presets: [],
    materials: ["white-bopp"],
    priceUsd: 5,
    noArtwork: true,
    seo: { title: "Label and sticker sample pack", description: "Printed samples of our label materials and sticker finishes, mailed to you." },
  },

  // ---------- payment test (TEST_PRODUCT_ON in site.ts): hidden, $1, nothing shipped ----------
  {
    slug: "test-payment",
    updated: "2026-12-04",
    name: "Test payment",
    plural: "test payments",
    range: "labels",
    kind: "deal",
    group: "test",
    tagline: "A $1 order for testing the checkout. Nothing is printed or shipped.",
    aboutTitle: "Test payment.",
    about: ["A $1 order for testing the checkout and the emails that follow it. Nothing is printed or shipped. Refund it from the Stripe Dashboard afterwards."],
    cta: { title: "Test payment.", text: "A $1 order for testing the checkout. Nothing is printed or shipped." },
    uses: ["Checkout test"],
    image: { src: "/products/realistic/sample-pack.webp", w: 1024, h: 1280, alt: "Sample pack of label materials", thumb: "/products/realistic/sample-pack-thumb.webp", label: { src: "/products/labels/sticker.webp", w: 716, h: 720, aspect: 0.9942 } },
    tone: "yellow",
    defaults: label({ shape: "rectangle", w: 1, h: 1, qty: 1 }),
    presets: [],
    materials: ["white-bopp"],
    // charged as $1 in CAD and USD (prices round to whole dollars)
    priceUsd: 0.75,
    noArtwork: true,
    seo: { title: "Test payment", description: "A $1 order for testing the checkout." },
  },
];

export const PRODUCTS: Product[] = ALL.filter((p) => (SAMPLE_KIT_ON || p.group !== "samples") && (TEST_PRODUCT_ON || p.group !== "test"));
export const LABEL_PRODUCTS = PRODUCTS.filter((p) => p.range === "labels" && p.kind === "custom");
export const STICKER_PRODUCTS = PRODUCTS.filter((p) => p.range === "stickers" && p.kind === "custom");
/** Stickers by material (vinyl, clear, holographic…) and by what they're for (sheets, thank-you…). */
export const STICKER_MATERIALS = STICKER_PRODUCTS.filter((p) => p.group === "stickers");
export const STICKER_USES = STICKER_PRODUCTS.filter((p) => p.group === "uses");
export const DEALS = PRODUCTS.filter((p) => p.group === "deals");
export const SAMPLE_PACK = PRODUCTS.find((p) => p.group === "samples");

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

/** The shapes, materials and formats a product can be made in. */
export const shapesOf = (p: Product) => (p.kind === "deal" ? [p.defaults.shape] : (p.shapes ?? SHAPES_FOR[p.range]));
export const materialsOf = (p: Product) => p.materials ?? (p.kind === "deal" ? [p.defaults.material] : MATERIALS_FOR(p.range));
export const formatsOf = (p: Product) => (p.kind === "deal" ? [p.defaults.format] : (p.formats ?? FORMATS_FOR[p.range]));

/** The most packs of a deal in one order line. */
export const MAX_PACKS = 20;

export type LineChoice = Choice & { packs: number };

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A line's choices, checked against its product: the corrected choice, or null if impossible. */
export function checkLine(p: Product, c: LineChoice): LineChoice | null {
  const m = MATERIALS[c.material];
  if (!m || !materialsOf(p).includes(c.material) || !m.finishes.includes(c.finish)) return null;
  const packs = Math.round(c.packs);
  if (!(packs >= 1 && packs <= MAX_PACKS)) return null;
  if (p.kind === "deal") return { ...p.defaults, material: c.material, finish: c.finish, packs };

  if (!shapesOf(p).includes(c.shape) || !formatsOf(p).includes(c.format)) return null;
  const lim = SIZE_LIMITS[p.range];
  const w = r2(c.w);
  const h = SHAPES[c.shape].equal ? w : r2(c.h);
  const fits = (n: number) => Number.isFinite(n) && n >= lim.min && n <= lim.max;
  if (!fits(w) || !fits(h)) return null;
  const qty = c.qty;
  if (!Number.isInteger(qty) || qty < minQty(p.range, c.material) || qty > MAX_QTY) return null;
  return { shape: c.shape, w, h, material: c.material, finish: c.finish, format: c.format, qty, packs: 1 };
}

/** One pack (deal) or one order (custom), in US dollars. */
export function unitPriceUsd(p: Product, c: Choice) {
  if (p.kind === "deal") return p.priceUsd ?? 0;
  return priceUsd({ range: p.range, shape: c.shape, w: c.w, h: c.h, material: c.material, qty: c.qty });
}

/** "label" or "sticker", for "price each". */
export const unitWord = (p: Product) => (p.range === "labels" ? "label" : "sticker");

/** A material and finish in words: "White BOPP, gloss", "Kraft paper". */
export function materialText(m: MaterialId, f: FinishId) {
  const mat = MATERIALS[m];
  return mat.finishes.length > 1 ? `${mat.label}, ${f}` : mat.label;
}

/** A line in words: "1,000 food labels · 3 × 2 in rectangle · White BOPP, gloss · on a roll". */
export function lineSummary(p: Product, c: LineChoice) {
  if (p.noArtwork) return `${p.name}${c.packs > 1 ? ` × ${c.packs}` : ""}`;
  const parts = [
    `${c.qty.toLocaleString("en-CA")} ${p.plural}`,
    `${sizeText(c.shape, c.w, c.h)} ${SHAPES[c.shape].label.toLowerCase()}`,
    materialText(c.material, c.finish),
  ];
  if (p.range === "labels" || c.format === "sheet") parts.push(c.format === "roll" ? "on a roll" : "on sheets");
  const base = parts.join(" · ");
  return c.packs > 1 ? `${base} (${c.packs} packs)` : base;
}

/** A product's own page, with choices set (from the quick price bar or a bulk link). */
export function productHref(p: Product, c?: Partial<Choice> & { bulk?: boolean }) {
  if (!c) return `/shop/${p.slug}`;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(c)) if (v !== undefined && v !== false) q.set(k, String(v === true ? 1 : v));
  const s = q.toString();
  return `/shop/${p.slug}${s ? `?${s}` : ""}`;
}
