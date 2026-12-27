"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/site/Arrow";
import { FINISHES, MATERIALS, type MaterialId } from "@/lib/options";
import type { MaterialStage } from "./material-stage";
import type { Substrate } from "./material-sticker";
import { whenReady } from "./when-ready";

/*
 * "Printed on the right stuff": pick a material and a sticker on its backing paper shows it in 3D,
 * close up (material-sticker.ts): the foil, film or fibre, lit by a studio that turns with the
 * pointer, its corner peeled up. Drag the corner to peel it. The list is the way in for keyboards
 * and screen readers, and without WebGL a flat swatch stands in.
 */

// `note`: what each material is for, in the homepage copy.
const LAB: { id: MaterialId; substrate: Substrate; line: string; href: string; note: string }[] = [
  { id: "white-bopp", substrate: "white", line: "White gloss film", href: "/shop/custom-labels?material=white-bopp", note: "A waterproof white film for bottles, jars and packaging exposed to moisture or splashes. Choose gloss for shine or matte for a softer finish." },
  { id: "clear-bopp", substrate: "clear", line: "Clear film", href: "/shop/custom-labels?material=clear-bopp", note: "A transparent, waterproof film that lets glass, clear plastic and the product inside show through unprinted areas." },
  { id: "paper", substrate: "paper", line: "White paper", href: "/shop/custom-labels?material=paper", note: "A bright white surface for dry packaging, including boxes, bags and jars. Available uncoated, gloss or matte. Choose uncoated when you need to write dates or notes by hand." },
  { id: "kraft", substrate: "kraft", line: "Kraft paper", href: "/shop/custom-labels?material=kraft", note: "Natural brown paper with an uncoated finish for dry packaging. Dark artwork works well against its brown background, making it a popular choice for coffee bags, candle packaging and gifts." },
  { id: "silver", substrate: "silver", line: "Brushed silver", href: "/shop/custom-labels?material=silver", note: "A reflective silver film that adds shine to cosmetic packaging, spirits bottles and gift boxes. Available with gloss or matte finishes." },
  { id: "gold", substrate: "gold", line: "Brushed gold", href: "/shop/custom-labels?material=gold", note: "A warm metallic surface for candle jars, bottles and gift packaging. Choose gloss for extra shine or matte for a more subdued finish." },
  { id: "holographic", substrate: "holo", line: "Holographic foil", href: "/shop/holographic-stickers", note: "A rainbow effect that shifts as it catches the light. Use it for logo stickers, promotional designs and packaging details you want people to notice." },
  { id: "glitter", substrate: "glitter", line: "Glitter film", href: "/shop/glitter-stickers", note: "A sparkling backdrop for logo stickers, party favours and special packaging. The effect catches the light as the sticker moves." },
];

export function MaterialLab({ title = "THE MATERIAL MAKES THE LABEL.", headingId = "lab-title" }: { title?: string; headingId?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<MaterialStage | null>(null);
  const [pick, setPick] = useState(0);
  const pickRef = useRef(0);
  const [live, setLive] = useState(false);
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setTouch(!window.matchMedia("(pointer: fine)").matches); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  const m = LAB[pick];
  const mat = MATERIALS[m.id];

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let gone = false;
    const cancel = whenReady(el, async () => {
      const { MaterialStage } = await import("./material-stage");
      if (gone) return;
      const of = (x: (typeof LAB)[number]) => ({ k: x.substrate, line: x.line });
      const first = pickRef.current;
      const c = await MaterialStage.create(el, of(LAB[first]));
      if (!c) return; // no WebGL: the flat swatch stays
      if (gone) return c.destroy();
      card.current = c;
      // picked another while this one was being made
      if (pickRef.current !== first) void c.show(of(LAB[pickRef.current]));
      setLive(true);
      void c.warm(LAB.map(of));
      // early: the first quiet moment, not the moment it is needed. None of it runs on the page
    }, "700% 0px");
    return () => {
      gone = true;
      cancel();
      card.current?.destroy();
      card.current = null;
    };
  }, []);

  const choose = (i: number) => {
    setPick(i);
    pickRef.current = i;
    void card.current?.show({ k: LAB[i].substrate, line: LAB[i].line });
  };

  return (
    <section className="lab" aria-labelledby={headingId}>
      <div className="lab-copy">
        <h2 id={headingId} className="display sec-title" data-reveal>
          {title}
        </h2>
        <p className="sec-lede">Choose a material that suits your packaging and how it will be handled. Compare paper, waterproof films and decorative finishes for your <strong>custom business labels</strong>.</p>
        <div className="lab-list" role="radiogroup" aria-label="Materials">
          {LAB.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={i === pick}
              className="lab-item"
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const n = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + LAB.length) % LAB.length;
                choose(n);
                (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
              }}
              tabIndex={i === pick ? 0 : -1}
            >
              <span className="swatch" data-look={MATERIALS[x.id].look} aria-hidden="true" />
              <span className="lab-name">{MATERIALS[x.id].label}</span>
            </button>
          ))}
        </div>
        <Link href="/labels#mats-title" className="text-link mt-3">
          Explore materials
          <Arrow />
        </Link>
      </div>

      <div className="lab-stage-wrap">
        <div ref={stage} className="lab-stage" data-live={live || undefined}>
          <span className="lab-still swatch" data-look={mat.look} aria-hidden="true">
            <b>YOUR BRAND</b>
          </span>
        </div>
        <div className="lab-detail" aria-live="polite">
          <p className="lab-detail-name">{mat.label}</p>
          <p className="lab-detail-note">{m.note}</p>
          <p className="lab-detail-fin">{mat.finishes.map((f) => FINISHES[f].label).join(" · ")}</p>
          <Link href={m.href} className="text-link">
            {mat.ranges.includes("labels") ? `Shop labels on ${mat.label.toLowerCase()}` : `Shop ${mat.label.toLowerCase()} stickers`}
            <Arrow />
          </Link>
        </div>
        {live && <p className="lab-hint">{touch ? "Tap the sticker to peel it" : "Drag the corner to peel it"}</p>}
      </div>
    </section>
  );
}
