import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow } from "@/components/site/Arrow";
import { StickerControls } from "./StickerControls";
import { StickerTable } from "./StickerTable";

/*
 * The first screen, as the client liked it (restored 2026-11-11): a table of real-feeling labels
 * and stickers you can peel, drag and throw (StickerTable, WebGL, loaded after first paint), the
 * headline along the bottom, and both ways into the shop. Every word and button is a keep-out:
 * the labels never land on them.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero-table relative isolate overflow-clip">
      <div className="relative z-0 px-[var(--gutter)] pb-[clamp(20px,4.2svh,44px)]">
        <h1 id="hero-title" className="hero-title">
          <span className="title-line">
            <span data-keepout style={{ "--i": 0 } as CSSProperties}>
              CUSTOM LABELS FOR YOUR
            </span>
          </span>{" "}
          <span className="title-line">
            <span data-keepout style={{ "--i": 1 } as CSSProperties}>
              PRODUCTS &amp; PACKAGING
            </span>
          </span>
        </h1>

        <div data-qc-avoid className="mt-[clamp(18px,3.2svh,36px)] flex flex-col gap-5 lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-[clamp(24px,3vw,56px)] xl:flex-nowrap">
          <div data-keepout="hard" className="grid max-w-[52ch] gap-3 lg:flex-[1_1_44ch]">
            <p className="text-16 leading-[1.45] md:text-18">
              Label Bros provides <strong>custom label printing</strong> for businesses in Canada and the USA. Create <strong>custom labels</strong> for bottles, jars, boxes and bags, with your choice of size, shape and material. Upload your artwork or get help with the design, then approve a free digital proof before printing.
            </p>
            <ul className="hero-trust">
              <li>Free digital proof within 12-24 hours</li>
              <li>Printed in Canada</li>
              <li>Small batches and bulk orders</li>
            </ul>
          </div>
          <div data-keepout="hard" className="hero-fade flex flex-col gap-3 sm:flex-row" style={{ "--i": 1 } as CSSProperties}>
            <Link href="/labels" className="btn btn-primary">
              Shop labels
              <Arrow />
            </Link>
            <Link href="/business#quote" className="btn btn-ghost">
              Get a quote
              <Arrow />
            </Link>
          </div>
          <StickerControls />
        </div>
      </div>

      <StickerTable />
    </section>
  );
}
