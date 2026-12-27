"use client";

import { getImageProps } from "next/image";
import type { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { STAGE_PHOTO } from "@/lib/page-film";
import { film, land } from "@/lib/page-way";

/*
 * Gets the next page ready before the click, so a page change starts at once: when the pointer
 * rests on a link for a moment, a finger touches it or the keyboard reaches it, the whole page
 * behind it is fetched (Next's own prefetch only brings the part every product page shares), and
 * for a product card the big photo too, which the card's photo turns into (app/transitions.css).
 * A finger gives no warning, so on touch screens the product cards being looked at are fetched
 * (13 KB each). Not for people who ask their browser to save data.
 *
 * Rendered by the Header, so it starts afresh with every page and the back office has none of it.
 *
 * It also lets a quick visitor through: a click during a page change ends the change and counts.
 * And after Back or Forward it puts the page where it was left (lib/page-way.ts).
 */

const REST = 55; // ms the pointer stays on a link before it counts
const LOOK = 250; // ms a card stays on a touch screen before it counts
const FRESH = 4 * 60_000; // Next keeps a fetched page for five minutes

// kept from page to page
const fetched = new Map<string, number>();
const photos = new Set<string>();

export function ReadyAhead() {
  const router = useRouter();

  useLayoutEffect(land, []);

  useEffect(() => {
    // the browser lets nothing held still by the change (the header, the quote buttons) be clicked
    // until it is over, so the click is made again once it is
    const hurry = (e: MouseEvent) => {
      const running = film();
      if (!running || !e.isTrusted) return;
      running.skipTransition();
      if ((e.target as Element).closest("a, button, input, select, textarea, label, summary")) return;
      void running.finished.then(() => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("a, button")?.click());
    };
    document.addEventListener("click", hurry, { capture: true });
    return () => document.removeEventListener("click", hurry, { capture: true });
  }, []);

  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let timer = 0;

    const ready = (a: HTMLAnchorElement, photo = true) => {
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || a.target || url.pathname === location.pathname || /^\/(admin|api)\b/.test(url.pathname)) return;
      const page = url.pathname + url.search;
      if (performance.now() - (fetched.get(page) ?? -Infinity) > FRESH) {
        fetched.set(page, performance.now());
        router.prefetch(page, { kind: "full" as PrefetchKind });
      }
      if (!photo || !a.dataset.photo || photos.has(page)) return;
      photos.add(page);
      const { props } = getImageProps({ src: a.dataset.photo, alt: "", fill: true, ...STAGE_PHOTO });
      const img = new Image();
      img.sizes = props.sizes ?? "";
      img.srcset = props.srcSet ?? "";
      void img.decode().catch(() => undefined);
    };

    const link = (e: Event) => (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]") ?? null;
    const now = (e: Event) => {
      const a = link(e);
      if (a) ready(a);
    };
    const soon = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      const a = link(e);
      if (a) timer = window.setTimeout(() => ready(a), REST);
    };

    // touch: the cards on screen, once they have been there for a moment
    const looking = new Map<Element, number>();
    const eye = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          window.clearTimeout(looking.get(target));
          if (isIntersecting) looking.set(target, window.setTimeout(() => ready(target as HTMLAnchorElement, false), LOOK));
        }
      },
      { threshold: 0.4 },
    );
    if (window.matchMedia("(hover: none)").matches) document.querySelectorAll("a[data-photo]").forEach((a) => eye.observe(a));

    document.addEventListener("pointerover", soon, { passive: true });
    document.addEventListener("pointerdown", now, { passive: true });
    document.addEventListener("focusin", now);
    return () => {
      window.clearTimeout(timer);
      looking.forEach((t) => window.clearTimeout(t));
      eye.disconnect();
      document.removeEventListener("pointerover", soon);
      document.removeEventListener("pointerdown", now);
      document.removeEventListener("focusin", now);
    };
  }, [router]);

  return null;
}
