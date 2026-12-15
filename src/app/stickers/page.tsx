import Link from "next/link";
import { Faq, STICKERS_FAQ } from "@/components/home/Faq";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Motion } from "@/components/site/Motion";
import { CategoryHero } from "@/components/store/CategoryHero";
import { ProductGrid } from "@/components/store/ProductGrid";
import { pageMeta } from "@/lib/meta";
import { DEALS, SAMPLE_PACK, STICKER_MATERIALS, STICKER_USES } from "@/lib/products";
import { BRAND } from "@/lib/site";

export const metadata = pageMeta({
  title: `Custom stickers: vinyl, clear and holographic · ${BRAND}`,
  description: "Custom stickers by material: waterproof vinyl, clear, holographic, glitter, kraft paper, silver and gold. Any shape and size. Free proof before we print.",
  path: "/stickers",
});

export default function StickersPage() {
  return (
    <>
      <Header current="/stickers" />
      <main id="main" className="store" data-motion-root>
        <Motion name="reveal" />
        <CategoryHero
          trail={[{ name: "Stickers", href: "/stickers" }]}
          title="Custom stickers. What’s your style?"
          lede="Go bold with vinyl, catch the light with holographic, or keep it understated with kraft. Explore seven materials for merch, packaging, events, and whatever you’re putting your name on. Choose your shape and a custom size between 1 and 24 inches."
          facts={["Free proof within 12 to 24 hours", "Ships within 2 to 4 business days after proof approval", "Order as few as 10 stickers"]}
        />
        <ProductGrid id="stk-all" title="Pick your material." lede="Clear, colourful, sparkly, or metallic. Find the backdrop for your artwork, then choose a classic shape or have your stickers cut around your design." products={STICKER_MATERIALS} />
        <ProductGrid id="stk-uses" title="Stickers by use." lede="Sheets to hand out, thank-yous for every parcel, and giveaways for your next event." products={STICKER_USES} />
        <ProductGrid id="stk-deals" title="Sticker deals." lede="Fixed packs at one price. Pick the finish and add your artwork." products={[...DEALS, ...(SAMPLE_PACK ? [SAMPLE_PACK] : [])]} />
        <Faq
          title="You got questions? We’ve got answers."
          items={STICKERS_FAQ}
          lede={
            <>
              Need help choosing the perfect sticker for you? <Link href="/contact">Talk to our team.</Link>
            </>
          }
        />
      </main>
      <Footer
        cta={{
          title: "Your next sticker drop starts here.",
          text: "A logo for their laptop. An illustration for their bottle. A keepsake from your next event. Pick a sticker material that suits your idea and give people a piece of your brand to take with them.",
        }}
      />
    </>
  );
}
