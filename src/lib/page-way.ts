import { addTransitionType, startTransition } from "react";
import { MATCH_CUT } from "./page-film";

/*
 * Which way a page change goes (app/transitions.css): `data-way` on <html> is "on" for a new page
 * and "back" for an old one.
 *
 * It also gives the browser's own Back and Forward buttons a page change at all. They are reported
 * with an event that has to be answered on the spot, so React changes the page without a view transition.
 * Here that event is held for a moment and handed on as an ordinary change, which runs like any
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
  signal: AbortSignal;
  destination: Entry & { url: string; sameDocument: boolean };
  intercept(how: { scroll: "manual"; focusReset: "manual" }): void;
};
type Navigation = EventTarget & { currentEntry: Entry | null };

/** The page change that is running, if any. */
export const film = () => (document as Document & { activeViewTransition?: ViewTransition | null }).activeViewTransition ?? null;

/** Ends the running page change, once it has begun. */
const cut = () => {
  const running = film();
  void running?.ready.then(() => running.skipTransition()).catch(() => undefined);
};

const office = (path: string) => /^\/admin\b/.test(path);
const product = (path: string) => /^\/shop\/./.test(path);

/** The page that Back or Forward is bringing and how far down it was left, until it is there. */
let place: { path: string; y: number } | null = null;
let y = 0; // how far down the page on the screen is

/** A page is up, its address too (called by site/ReadyAhead before it is first shown). */
export function land() {
  if (!place) return;
  if (place.path !== location.pathname) {
    cut(); // on two quick Backs, the page in between
    return;
  }
  y = place.y; // the scroll event only comes with the next frame
  window.scrollTo({ top: y, behavior: "instant" });
  place = null;
}

export function steer() {
  const navigation = (window as Window & { navigation?: Navigation }).navigation;
  if (!navigation || !("startViewTransition" in document)) return;

  const places = new Map<string, number>(); // how far down each page in the history was left
  let held: { url: string; key: string; photo: boolean } | null = null;
  let hand = 0;

  window.addEventListener("scroll", () => (y = window.scrollY), { passive: true });

  navigation.addEventListener("navigate", (e) => {
    const step = e as Step;
    const { navigationType: type, destination: to } = step;
    if (type !== "push" && type !== "traverse") return;
    const from = navigation.currentEntry;
    if (from && !place) places.set(from.key, y); // not for a page that never got as far as the screen
    place = held = null;
    document.documentElement.dataset.way = type === "traverse" && to.index < (from?.index ?? 0) ? "back" : "on";
    if (type === "push" || step.hasUAVisualTransition || !step.canIntercept || !to.sameDocument) return;
    const old = location.pathname;
    const next = new URL(to.url).pathname;
    if (old === next || office(old) || office(next)) return;
    cut();
    place = { path: next, y: places.get(to.key) ?? 0 };
    const mine = (held = { url: to.url, key: to.key, photo: product(old) || product(next) });
    step.intercept({ scroll: "manual", focusReset: "manual" });
    // the page before it came up at that very moment, and the browser dropped this step: take it again
    step.signal.addEventListener("abort", () =>
      window.setTimeout(() => {
        if (held === mine) window.history.go(to.index - (navigation.currentEntry?.index ?? to.index));
      }),
    );
  });

  window.addEventListener(
    "popstate",
    (e) => {
      if (!held || !e.isTrusted) return;
      const { url, key, photo } = held;
      held = null;
      e.stopImmediatePropagation();
      window.clearTimeout(hand);
      hand = window.setTimeout(() => {
        if (held || navigation.currentEntry?.key !== key) return; // a second Back is already on its way
        // on two quick Backs, the page in between may just have put its own address here
        if (location.href !== url) window.history.replaceState(e.state, "", url);
        startTransition(() => {
          if (photo) addTransitionType(MATCH_CUT); // between a product and its card, the photo travels
          window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }));
        });
      });
    },
    { capture: true },
  );
}
