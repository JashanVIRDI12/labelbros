import { Motion } from "@/components/site/Motion";

export type SeamKind = "roll" | "cut";

/*
 * A seam between two homepage sections: something the shop does to label stock. A roll unrolls
 * before "how your labels come", and a row of stickers is die-cut before the stickers. (A peel and a
 * printed run were tried on 2026-12-27 and taken out: the client kept these two.) Drawn on scroll
 * (motion/seam-motion.ts); decoration only, so it is hidden from screen readers. Its height is set in
 * home.css, so nothing moves when it loads.
 */
export function Seam({ kind }: { kind: SeamKind }) {
  return (
    <div className={`seam seam-${kind}`} data-seam={kind} data-motion-root aria-hidden="true">
      <Motion name="seam" />
      <canvas />
    </div>
  );
}
