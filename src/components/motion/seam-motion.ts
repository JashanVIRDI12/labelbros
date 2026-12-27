"use client";

import { CutSeam } from "@/components/fx/seam-cut";
import { RollSeam } from "@/components/fx/seam-engine";
import type { SeamKind } from "@/components/fx/Seam";
import { gsap, reduced } from "@/lib/scroll";

/*
 * Ties a seam to the scroll (Seam.tsx, drawn by seam-engine.ts or seam-cut.ts). Nothing is pinned
 * and the scroll keeps its own speed: the paper follows it with a little weight (scrub), both ways. Each seam has
 * the stretch of the screen where its move reads best: it starts as the seam comes in at the
 * bottom and is over while the next section's heading arrives. Reduced motion leaves the seams out.
 */
const RANGE: Record<SeamKind, { start: string; end: string }> = {
  roll: { start: "top 88%", end: "bottom 34%" },
  cut: { start: "top 84%", end: "bottom 42%" },
};

export function init(root: HTMLElement) {
  const kind = root.dataset.seam as SeamKind;
  const canvas = root.querySelector("canvas");
  if (reduced() || !canvas || !RANGE[kind]) return () => {};
  let gone = false;
  let off = () => {};

  void (kind === "cut" ? CutSeam.create(canvas) : RollSeam.create(canvas)).then((seam) => {
    if (!seam) return;
    if (gone) return seam.destroy();
    const at = { p: 0 };
    const draw = () => seam.render(at.p);
    const ctx = gsap.context(() => {
      gsap.to(at, { p: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: root, ...RANGE[kind], scrub: 0.5 } });
    });
    seam.size();
    seam.render(at.p);
    root.dataset.live = "";
    let w = root.clientWidth;
    const ro = new ResizeObserver(() => {
      if (root.clientWidth === w) return;
      w = root.clientWidth;
      seam.size();
    });
    ro.observe(root);
    off = () => {
      ro.disconnect();
      ctx.revert();
      seam.destroy();
      delete root.dataset.live;
    };
  });

  return () => {
    gone = true;
    off();
  };
}
