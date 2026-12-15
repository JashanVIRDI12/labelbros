import type { Metadata } from "next";
import Link from "next/link";
import { Ph } from "@/components/site/Ph";
import { PageHero } from "@/components/site/PageHero";
import { Arrow } from "@/components/site/Arrow";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MapleLeaf, TrustStrip } from "@/components/site/Trust";
import { CALL, PROOF, REPRINT_WINDOW, SHIPPING, SHIPS } from "@/lib/facts";
import { pageMeta } from "@/lib/meta";
import { BRAND, CONTACT, contactOr } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: `About us: a custom label printer in Caledon, ON · ${BRAND}`,
  description:
    "Label Bros prints custom product labels, and stickers, in Canada for businesses and brands. Free proof before every print, and a reprint if we get it wrong.",
  path: "/about",
});

// every promise here is one the shop already makes elsewhere (facts.ts)
const PROMISES = [
  { title: "A proof before anything prints", body: `${PROOF}. Nothing prints until you say yes.` },
  { title: "A person on the phone", body: `${CALL}. No ticket queues.` },
  { title: "Fast out the door", body: `${SHIPS} after you approve.` },
  { title: "We fix our mistakes", body: `Wrong or damaged? Tell us within ${REPRINT_WINDOW} and we reprint it free.` },
  { title: "Canadian prices", body: `Prices in Canadian dollars. ${SHIPPING}.` },
  { title: "Your art, or ours", body: "Send your artwork, or an idea and our designers draw it." },
];

// the studio's core values (as on deegeegraphics.com, the same team), said for labels
const VALUES = [
  { title: "Innovation", body: "We keep exploring new materials and finishes, so your product stands out on a crowded shelf." },
  { title: "Passion", body: "We love a good label, and it shows in every roll and sheet we ship." },
  { title: "Excellence", body: "We check every file by hand, down to the cut line, before it prints." },
  { title: "Collaboration", body: "We work closely with you, proof by proof, until your label is right." },
  { title: "Quality", body: "We never compromise on the print, the material or the cut." },
  { title: "Growth", body: "We help brands grow, from a first run of 50 labels to repeat orders of 100,000." },
];

export default function AboutPage() {
  return (
    <>
      <Header current="/about" />
      <main id="main" className="zone-field pol-page">
        <PageHero
          id="about-title"
          lines={["Labels for", "your business."]}
          lede="Label Bros is a label print studio in Caledon, Ontario. We print custom product labels, and stickers, for businesses and brands across Canada, from a first run of 50 to orders of 100,000, and ship them everywhere else too."
          priceHref="/labels"
          facts={["Printed in Canada", "Free proof before print", "Reprint guarantee"]}
        />
        <div className="ab">
          <section className="ab-split" aria-labelledby="ab-story">
            <div>
              <h2 id="ab-story" className="ab-title">
                Who we are
              </h2>
              <p className="ab-sub">A Caledon print team, built for businesses.</p>
            </div>
            <div className="pol-doc pol-sec">
              <p>
                We are a Caledon-based label and print team built for businesses that need their products to look sharp everywhere customers meet them: on the shelf, at the market and in the box.
              </p>
              <p>
                We print custom product labels for food, drinks, bottles, coffee, candles and cosmetics, on rolls or on sheets, and stickers in vinyl, clear, holographic, glitter, kraft, silver and gold. Design, proofing and printing all happen in-house, at our studio in {CONTACT.city}.
              </p>
              <p>
                Every file is checked by hand before it prints, and every order starts with a free proof. No artwork yet? Our designers draw it for you. Ordering in bulk? Your price per label drops as the run grows, all the way to 100,000.
              </p>
              <p className="ab-quote">We partner with brands to make labels that sell what&apos;s inside: clear, durable and right the first time.</p>
            </div>
          </section>

          <section aria-labelledby="ab-promises" className="grid gap-8">
            <h2 id="ab-promises" className="ab-title">
              What you can count on
            </h2>
            <ul className="ab-promises">
              {PROMISES.map((p) => (
                <li key={p.title} className="ab-promise">
                  <b>{p.title}</b>
                  <span>{p.body}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="ab-split" aria-labelledby="ab-values">
            <div>
              <h2 id="ab-values" className="ab-title">
                What we stand for
              </h2>
              <p className="ab-sub">The values behind every label we print.</p>
            </div>
            <dl className="ab-values">
              {VALUES.map((v) => (
                <div key={v.title}>
                  <dt>{v.title}</dt>
                  <dd>{v.body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="ab-made" className="ab-made">
            <span className="ab-leaf" aria-hidden="true">
              <MapleLeaf />
            </span>
            <div>
              <h2 id="ab-made" className="ab-title">
                Printed in Canada
              </h2>
              <dl>
                <div>
                  <dt>Where we print</dt>
                  <dd>
                    <Ph text={contactOr("city")} />
                  </dd>
                </div>
                <div>
                  <dt>Mailing address</dt>
                  <dd>
                    <Ph text={contactOr("address")} />
                  </dd>
                </div>
              </dl>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/labels" className="btn btn-primary">
                  Shop labels
                  <Arrow />
                </Link>
                <Link href="/contact" className="btn btn-secondary">
                  Contact us
                </Link>
              </div>
            </div>
          </section>

          <TrustStrip />
        </div>
      </main>
      <Footer />
    </>
  );
}
