import Link from "next/link";
import type { ReactNode } from "react";
import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { Arrow } from "@/components/site/Arrow";

export type LabelPageCopy = {
  /** The page's H1, when it isn't the product's name in the shop. */
  heading?: string;
  Details: () => ReactNode;
  /** Sections the page's copy places after the bulk price slider. */
  AfterBulk?: () => ReactNode;
  /** Sections the page's copy places after the ordering steps, before the questions. */
  AfterSteps?: () => ReactNode;
  /** Sections the page's copy places after the questions, before the closing call. */
  AfterFaq?: () => ReactNode;
  /** What the page's copy says under "More custom stickers"; that section then comes before the questions. */
  More?: () => ReactNode;
  /** The three ticks under the intro, when the page's copy names its own. */
  introFacts?: string[];
  /** The intro's link to the order sheet, when the page's copy names it. */
  introOrderLabel?: string;
  /** The words under the order sheet's heading ("Customize your stickers"). */
  customize?: string[];
  /** The order sheet's own heading, what is already set in a fixed pack, and a line under that. */
  customizeTitle?: string;
  customizeFacts?: [string, string][];
  customizeNote?: string;
  bulkParagraphs: string[];
  stepsTitle: string;
  steps: Step[];
  faq: FaqItem[];
  orderLabel: string;
  /** The closing call's second link ("Get a quote" unless the page's copy says otherwise). */
  closingLink?: { href: string; label: string };
};

export const LABEL_BULK_PANEL = "bulk-calculator";

export function CopyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children}
      <Arrow />
    </Link>
  );
}

const INTRO_FACTS = ["Custom sizes from 0.75 to 12 inches", "Six material options", "Rolls or sheets"];

export function LabelIntro({ paragraphs, facts = INTRO_FACTS, orderLabel = "Start your order" }: { paragraphs: string[]; facts?: string[]; orderLabel?: string }) {
  return (
    <div className="pdp-label-intro">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <ul>
        {facts.map((fact) => <li key={fact}>{fact}</li>)}
      </ul>
      <div className="pdp-label-links">
        <CopyLink href="#customize-order">{orderLabel}</CopyLink>
        <CopyLink href="/contact">Get design help</CopyLink>
      </div>
    </div>
  );
}

/** The words at the top of the order sheet. */
export function OrderIntro({ copy: { customize = [], customizeFacts, customizeNote } }: { copy: LabelPageCopy }) {
  return (
    <>
      {customize.map((t) => <p key={t}>{t}</p>)}
      {customizeFacts && (
        <dl className="cfg-facts">
          {customizeFacts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      {customizeNote && <p>{customizeNote}</p>}
    </>
  );
}

export function CopySection({ headingId, title, children }: { headingId: string; title: string; children: ReactNode }) {
  return (
    <section className="pdp-label-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="display sec-title" data-reveal>{title}</h2>
      <div className="pdp-story-copy">{children}</div>
    </section>
  );
}

/** Other products in the page's own words, under the shelf. */
export function MoreCards({ items, children }: { items: { name: string; text: string; href: string }[]; children?: ReactNode }) {
  return (
    <div className="pdp-more-cards pdp-story-copy">
      <div className="pdp-label-grid">
        {items.map((item) => (
          <div key={item.href}>
            <h3>{item.name}</h3>
            <p>{item.text}</p>
            <CopyLink href={item.href}>Shop {item.name}</CopyLink>
          </div>
        ))}
      </div>
      {children && <div className="pdp-label-links">{children}</div>}
    </div>
  );
}

export function LabelFormats({ headingId, title, rollCopy, sheetCopy }: { headingId: string; title: string; rollCopy: string; sheetCopy: string }) {
  return (
    <CopySection headingId={headingId} title={title}>
      <div className="pdp-label-grid">
        <div>
          <h3>Roll labels</h3>
          <p>{rollCopy}</p>
          <CopyLink href="/shop/roll-labels">Choose rolls</CopyLink>
        </div>
        <div>
          <h3>Sheet labels</h3>
          <p>{sheetCopy}</p>
          <CopyLink href="/shop/sheet-labels">Choose sheets</CopyLink>
        </div>
      </div>
    </CopySection>
  );
}

export function LabelBulkCopy({ paragraphs }: { paragraphs: string[] }) {
  return (
    <>
      {paragraphs.map((paragraph) => <p key={paragraph} className="bs-lede">{paragraph}</p>)}
      <div className="pdp-label-links">
        <CopyLink href={"#" + LABEL_BULK_PANEL}>Check bulk pricing</CopyLink>
        <CopyLink href="/business#quote">Request a quote</CopyLink>
      </div>
    </>
  );
}
