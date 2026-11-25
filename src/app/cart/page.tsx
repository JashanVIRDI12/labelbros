import type { Metadata } from "next";
import { CartCheckout } from "@/components/store/CartCheckout";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: `Your cart · ${BRAND}`,
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <Header current="/cart" />
      {/* the H1 is CartCheckout's: "Your cart.", or "Order placed." once it is */}
      <main id="main" className="store cartpage">
        <CartCheckout />
      </main>
      <Footer />
    </>
  );
}
