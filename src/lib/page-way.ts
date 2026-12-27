import { addTransitionType, startTransition } from "react";
import { MATCH_CUT } from "./page-film";

/*
 * Which way a page change slides (app/transitions.css): `data-way` on <html> is "on" for a new page
 * and "back" for an old one.
 *
 * It also lets the browser's own Back and Forward buttons slide at all. The browser reports them with
 * an event that has to be answered on the spot, so React changes the page without a view transition.
 * Here that event is held for a moment and handed on as an ordinary change, which slides like any
 * other. Scrolling back to where the page was left is then ours to do, once the page is up (the
 * browser would move the old page first). Left alone: a page the browser has already slid itself (a
 * swipe on an iPhone), the back office, and browsers without the Navigation API, where Back stays a
 * plain change.
 *
 * Started from src/instrumentation-client.ts: it has to hear the event before Next's router does.
 */

type Entry = { index: number; key: string };
type Step = Event & {
  navigationType: string;
  canIntercept: boolean;
  hasUAVisualTransition?: boolean;
  destination: Entry & { url: string; sameDocument: boolean };
  intercept(how: { scroll: "manual"; focusReset: "manual" }): void;
};
type Navigation = EventTarget & { currentEntry: Entry | null };

/** The page change that is running, if any. */
export const film = () => (document as Document & { activeViewTransition?: ViewTransition | null }).activeViewTransition ?? null;

const office = (path: string) => /^\/admin\b/.test(path);
const product = (path: string) => /^\/shop\/./.test(path);

/** How far down the page that Back or Forward is bringing was left, until it is there. */
let place: number | null = null;

/** The new page is up (called by site/ReadyAhead before it is first shown). */
export function land() {
  if (place !== null) window.scrollTo({ top: place, behavior: "instant" });
  place = null;
}

export function steer() {
  const navigation = (window as Window & { navigation?: Navigation }).navigation;
  if (!navigation || !("startViewTransition" in document)) return;

  const places = new Map<string, number>(); // how far down each page in the history was left
  let y = window.scrollY;
  let held: { photo: boolean } | null = null;
  let hand = 0;

  window.addEventListener("scroll", () => (y = window.scrollY), { passive: true });

  navigation.addEventListener("navigate", (e) => {
    const step = e as Step;
    const { navigationType: type, destination: to } = step;
    if (type !== "push" && type !== "traverse") return;
    const from = navigation.currentEntry;
    if (from) places.set(from.key, y);
    place = held = null;
    document.documentElement.dataset.way = type === "traverse" && to.index < (from?.index ?? 0) ? "back" : "on";
    if (type === "push" || step.hasUAVisualTransition || !step.canIntercept || !to.sameDocument) return;
    const old = location.pathname;
    const next = new URL(to.url).pathname;
    if (old === next || office(old) || office(next)) return;
    film()?.skipTransition();
    place = places.get(to.key) ?? 0;
    held = { photo: product(old) || product(next) };
    step.intercept({ scroll: "manual", focusReset: "manual" });
  });

  window.addEventListener(
    "popstate",
    (e) => {
      if (!held || !e.isTrusted) return;
      const { photo } = held;
      held = null;
      e.stopImmediatePropagation();
      window.clearTimeout(hand);
      hand = window.setTimeout(() =>
        startTransition(() => {
          if (photo) addTransitionType(MATCH_CUT); // between a product and its card, the photo travels
          window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }));
        }),
      );
    },
    { capture: true },
  );
}
