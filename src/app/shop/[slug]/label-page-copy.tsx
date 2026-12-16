import Link from "next/link";
import type { ReactNode } from "react";
import type { FaqItem } from "@/components/home/FaqBoard";
import type { Step } from "@/components/home/Steps";
import { Arrow } from "@/components/site/Arrow";

export type LabelPageCopy = {
  Details: () => ReactNode;
  /** Sections the page's copy places after the bulk price slider. */
  AfterBulk?: () => ReactNode;
  /** Sections the page's copy places after the questions, before the closing call. */
  AfterFaq?: () => ReactNode;
  /** The three ticks under the intro, when the page's copy names its own. */
  introFacts?: string[];
  bulkParagraphs: string[];
  stepsTitle: string;
  steps: Step[];
  faq: FaqItem[];
  orderLabel: string;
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

export function LabelIntro({ paragraphs, facts = INTRO_FACTS }: { paragraphs: string[]; facts?: string[] }) {
  return (
    <div className="pdp-label-intro">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <ul>
        {facts.map((fact) => <li key={fact}>{fact}</li>)}
      </ul>
      <div className="pdp-label-links">
        <CopyLink href="#customize-order">Start your order</CopyLink>
        <CopyLink href="/contact">Get design help</CopyLink>
      </div>
    </div>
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
