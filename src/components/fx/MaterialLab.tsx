"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/site/Arrow";
import { FINISHES, MATERIALS, type MaterialId } from "@/lib/options";
import type { MaterialSticker, Substrate } from "./material-sticker";
import { whenReady } from "./when-ready";

/*
 * "Printed on the right stuff": pick a material and a sticker on its backing paper shows it in 3D,
 * close up (material-sticker.ts): the foil, film or fibre, lit by a studio that turns with the
 * pointer, its corner peeled up. Drag the corner to peel it. The list is the way in for keyboards
 * and screen readers, and without WebGL a flat swatch stands in.
 */

// `note`: what each material is for, in the client's words for the homepage (2026-11-23)
const LAB: { id: MaterialId; substrate: Substrate; line: string; href: string; note: string }[] = [
  { id: "white-bopp", substrate: "white", line: "White gloss film", href: "/shop/custom-labels?material=white-bopp", note: "A waterproof white film that wipes clean when splashed with oil or water. Use it on food jars, drink bottles, and bath products." },
  { id: "clear-bopp", substrate: "clear", line: "Clear film", href: "/shop/custom-labels?material=clear-bopp", note: "A transparent, waterproof film for glass and clear plastic. It gives your artwork a printed-on look while keeping what’s inside visible." },
  { id: "paper", substrate: "paper", line: "White paper", href: "/shop/custom-labels?material=paper", note: "Bright white paper for dry goods packaging, from boxes and bags to jars. Choose uncoated if you need to write dates by hand." },
  { id: "kraft", substrate: "kraft", line: "Kraft paper", href: "/shop/custom-labels?material=kraft", note: "Natural brown paper with an uncoated finish that gives packaging a handmade feel. Pair it with dark ink for crisp, easy-to-read labels on coffee bags, candle jars, and gift boxes." },
  { id: "silver", substrate: "silver", line: "Brushed silver", href: "/shop/custom-labels?material=silver", note: "Brushed silver film that catches the light on cosmetic jars, spirits bottles, and gift boxes." },
  { id: "gold", substrate: "gold", line: "Brushed gold", href: "/shop/custom-labels?material=gold", note: "Brushed gold film adds a warm sheen to candle jars, spirits bottles, and gift boxes. Choose gloss for extra shine or matte for a softer glow." },
  { id: "holographic", substrate: "holo", line: "Holographic foil", href: "/shop/holographic-stickers", note: "Rainbow foil that changes colour as you tilt it. Use it to add a flash of colour to logo stickers, packaging, or giveaways." },
  { id: "glitter", substrate: "glitter", line: "Glitter film", href: "/shop/glitter-stickers", note: "Your design is printed on glitter film that sparkles as it catches the light. Try it for logo stickers, party favours, or limited edition packaging." },
];

export function MaterialLab({ title = "The material makes the label.", headingId = "lab-title" }: { title?: string; headingId?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<MaterialSticker | null>(null);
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
      const { MaterialSticker } = await import("./material-sticker");
      if (gone) return;
      try {
        const c = new MaterialSticker(el);
        card.current = c;
        await c.init(LAB[pickRef.current].substrate, LAB[pickRef.current].line);
        if (gone) c.destroy();
        else {
          setLive(true);
          // the other materials are made and compiled while the page is idle
          void c.warm(LAB.map((x) => ({ k: x.substrate, line: x.line })));
        }
      } catch {
        /* no WebGL: the flat swatch stays */
      }
    });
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
    card.current?.show(LAB[i].substrate, LAB[i].line);
  };

  return (
    <section className="lab" aria-labelledby={headingId}>
      <div className="lab-copy">
        <h2 id={headingId} className="display sec-title" data-reveal>
          {title}
        </h2>
        <p className="sec-lede">Choose a material that suits where your label will go, from a jar in the fridge to a box on the shelf. Pick a sample and tilt it to see how the finish catches the light.</p>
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
