import Link from "next/link";
import { CartDrawer } from "@/components/store/CartDrawer";
import { ProductThumb } from "@/components/store/ProductMedia";
import { PROOF, SHIPPING } from "@/lib/facts";
import { BULK_FROM } from "@/lib/options";
import { DEALS, LABEL_PRODUCTS, SAMPLE_PACK, STICKER_MATERIALS, STICKER_PRODUCTS, STICKER_USES, type Product } from "@/lib/products";
import { CHAT_ORDERS, ORDERING, PAY_ONLINE } from "@/lib/site";
import { Arrow } from "./Arrow";
import { HeaderScroll } from "./HeaderScroll";
import { Logo } from "./Logo";
import { MegaMenu } from "./MegaMenu";
import { MobileMenu } from "./MobileMenu";
import { Search } from "./Search";
import { QuickContact } from "./QuickContact";

/*
 * The shop's header: a line of promises, then the logo, Labels and Stickers (each a menu of
 * every product), Bulk & business, How it works, and on the right Track order, the cart and
 * "Shop labels". It sticks to the top, tucks away as you scroll down and returns as you scroll
 * up. Phones get the same menus in a full-screen panel. It also brings the "Get a quote" and
 * WhatsApp buttons that sit bottom right on every page (QuickContact).
 */

const PROMISES = [
  PROOF,
  `Bulk pricing from ${BULK_FROM.toLocaleString("en-CA")} labels`,
  SHIPPING,
  PAY_ONLINE ? (CHAT_ORDERS ? "Pay online or order on WhatsApp" : "Pay online: card, Apple Pay or Google Pay") : ORDERING.bar,
];

function MenuLink({ p }: { p: Product }) {
  return (
    <li>
      <Link href={`/shop/${p.slug}`} className="mm-item">
        <ProductThumb p={p} />
        <span>
          <b>{p.name}</b>
          <small>{p.tagline}</small>
        </span>
      </Link>
    </li>
  );
}

const byProduct = LABEL_PRODUCTS.filter((p) => p.group === "product");
const byFormat = LABEL_PRODUCTS.filter((p) => p.group === "format");

function LabelsPanel() {
  return (
    <div className="mm-grid">
      <div>
        <p className="mm-title">Labels for your product</p>
        <ul className="mm-list">
          {byProduct.map((p) => (
            <MenuLink key={p.slug} p={p} />
          ))}
        </ul>
      </div>
      <div>
        <p className="mm-title">By format</p>
        <ul className="mm-list">
          {byFormat.map((p) => (
            <MenuLink key={p.slug} p={p} />
          ))}
        </ul>
        <Link href="/labels" className="text-link mm-all">
          All labels
          <Arrow />
        </Link>
      </div>
      <Link href="/business" className="mm-feature">
        <b>Bulk labels, {BULK_FROM.toLocaleString("en-CA")} to 50,000+</b>
        <span>Order straight from the shop at bulk prices, pay by card or invoice.</span>
        <span className="mm-feature-go">
          Bulk pricing
          <Arrow />
        </span>
      </Link>
    </div>
  );
}

function StickersPanel() {
  return (
    <div className="mm-grid">
      <div>
        <p className="mm-title">Stickers by material</p>
        <ul className="mm-list">
          {STICKER_MATERIALS.map((p) => (
            <MenuLink key={p.slug} p={p} />
          ))}
        </ul>
      </div>
      <div>
        <p className="mm-title">Stickers by use</p>
        <ul className="mm-list">
          {STICKER_USES.map((p) => (
            <MenuLink key={p.slug} p={p} />
          ))}
        </ul>
        <p className="mm-title">Sticker deals</p>
        <ul className="mm-list">
          {DEALS.map((p) => (
            <MenuLink key={p.slug} p={p} />
          ))}
          {SAMPLE_PACK && <MenuLink p={SAMPLE_PACK} />}
        </ul>
        <Link href="/stickers" className="text-link mm-all">
          All stickers
          <Arrow />
        </Link>
      </div>
      <Link href="/labels" className="mm-feature mm-feature-alt">
        <b>Product labels</b>
        <span>For food, drinks, candles and cosmetics, on rolls or sheets.</span>
        <span className="mm-feature-go">
          Shop labels
          <Arrow />
        </span>
      </Link>
    </div>
  );
}

/** `current`: the path of the page being shown, so its nav link is marked. */
export function Header({ current }: { current?: string }) {
  return (
    <>
      <div className="announce" role="region" aria-label="Store promises">
        <ul className="announce-track">
          {[...PROMISES, ...PROMISES].map((t, i) => (
            <li key={i} aria-hidden={i >= PROMISES.length || undefined}>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <header className="hdr" data-header>
        <div className="hdr-in">
          <Link href="/" aria-label="Label Bros, home" className="logo-link">
            <Logo decorative />
          </Link>

          <nav aria-label="Main" className="hdr-nav">
            <MegaMenu label="Labels" href="/labels" current={current === "/labels"}>
              <LabelsPanel />
            </MegaMenu>
            <MegaMenu label="Stickers" href="/stickers" current={current === "/stickers"}>
              <StickersPanel />
            </MegaMenu>
            <Link href="/business" className="hdr-link" aria-current={current === "/business" ? "page" : undefined}>
              Bulk &amp; business
            </Link>
            <Link href="/how-it-works" className="hdr-link" aria-current={current === "/how-it-works" ? "page" : undefined}>
              How it works
            </Link>
          </nav>

          <div className="hdr-tools">
            <Search />
            <Link href="/track" className="hdr-icon" aria-label="Track order" aria-current={current === "/track" ? "page" : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z M3.5 7.5 12 12l8.5-4.5M12 12v9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
              <span className="hdr-icon-text">Track order</span>
            </Link>
            <CartDrawer />
            <Link href="/labels" className="btn btn-primary btn-sm hdr-cta">
              Shop labels
            </Link>
            <MobileMenu>
              <nav aria-label="Main" className="mob-nav">
                <details className="mob-group" open>
                  <summary>
                    <Link href="/labels">Labels</Link>
                  </summary>
                  <ul className="mm-list">
                    {[...byProduct, ...byFormat].map((p) => (
                      <MenuLink key={p.slug} p={p} />
                    ))}
                  </ul>
                </details>
                <details className="mob-group">
                  <summary>
                    <Link href="/stickers">Stickers</Link>
                  </summary>
                  <ul className="mm-list">
                    {[...STICKER_PRODUCTS, ...DEALS, ...(SAMPLE_PACK ? [SAMPLE_PACK] : [])].map((p) => (
                      <MenuLink key={p.slug} p={p} />
                    ))}
                  </ul>
                </details>
                <ul className="mob-links">
                  <li>
                    <Link href="/business">Bulk &amp; business</Link>
                  </li>
                  <li>
                    <Link href="/how-it-works">How it works</Link>
                  </li>
                  <li>
                    <Link href="/track">Track my order</Link>
                  </li>
                  <li>
                    <Link href="/contact">Contact us</Link>
                  </li>
                </ul>
                <Link href="/labels" className="btn btn-primary mob-cta">
                  Shop labels
                  <Arrow />
                </Link>
              </nav>
            </MobileMenu>
          </div>
        </div>
      </header>
      <HeaderScroll />
      <QuickContact />
    </>
  );
}
