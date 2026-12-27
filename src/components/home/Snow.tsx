"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Snowfall, Words } from "@/components/fx/snow";
import type { SnowCaps } from "@/components/hero/engine/snowcaps";
import { liveTable } from "@/components/hero/live-table";
import { afterFilm, pace } from "@/lib/pace";

/*
 * Snow over the homepage while CHRISTMAS is on (client, 2026-12-27: in front of the stickers and the
 * page, not behind them). The fall itself is fx/snow.ts, loaded once the page is idle. Clicks go
 * straight through it, it settles on the hero's stickers and falls off them when they are moved
 * (hero/engine/snowcaps.ts), and an open menu, cart or quote form covers it (home.css). It never
 * starts for people who ask for less motion, it rests while the tab is hidden, and the button in the
 * hero stops it for good (kept in this browser).
 */

const KEY = "lb:snow";
const CHANGE = "lb:snow-change";
const CALM = "(prefers-reduced-motion: reduce)";

// what has to stay easy to read: small text and controls, and the text part of each card (`BLOCKS`,
// whatever its height). Headings are big enough to hold their own, and the snow falls freely over
// the stickers on the table (their keyboard stand-ins are buttons, so they are left out by name).
const TEXT = ["main", ".ftr"].map((q) => `${q} :is(p, li, a, button:not(.sticker-proxy), label)`).join();
const HEADER = ".announce li, .hdr-link, .hdr-tools > *";
const BLOCKS = ".pcard-body, .fc-body, .sm-body, .qp, .bs-panel, .rv-card, .fq-card";
const TALL = 170; // px: a taller link or list item is a whole card, photo and all

/** Where text is, in page px. */
function find(...groups: [string, number][]): Words[] {
  const top = window.scrollY;
  const out: Words[] = [];
  const add = (q: string, tall: number) => {
    for (const el of document.querySelectorAll(q)) {
      const b = el.getBoundingClientRect();
      if (b.width && b.height <= tall) out.push({ x: b.left, r: b.right, y: b.top + top, b: b.bottom + top });
    }
  };
  for (const [q, tall] of groups) add(q, tall);
  return out;
}

/**
 * The page's text is measured when the page changes shape, in an idle moment: measuring it all
 * several times a second, as the snow needs it, would hold up the scroll. The header is a few links.
 */
function watchText() {
  let page: Words[] = [];
  let idle = 0;
  const later = window.requestIdleCallback ? (fn: () => void) => window.requestIdleCallback(fn, { timeout: 1200 }) : (fn: () => void) => window.setTimeout(fn, 200);
  const measure = () => {
    idle = 0;
    page = find([TEXT, TALL], [BLOCKS, Infinity]);
  };
  const soon = () => (idle ||= later(measure));
  const ro = new ResizeObserver(soon);
  ro.observe(document.body);
  return { page: () => page, header: () => find([HEADER, TALL]), stop: () => ro.disconnect() };
}

const wanted = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};
const subscribe = (cb: () => void) => {
  const calm = window.matchMedia(CALM);
  document.addEventListener(CHANGE, cb);
  calm.addEventListener("change", cb);
  return () => {
    document.removeEventListener(CHANGE, cb);
    calm.removeEventListener("change", cb);
  };
};
const falling = () => (window.matchMedia(CALM).matches ? "calm" : wanted() ? "on" : "off");
const useSnow = () => useSyncExternalStore(subscribe, falling, () => "on" as const);

export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useSnow();
  const live = state === "on";

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !live) return;
    let gone = false;
    let snow: Snowfall | null = null;
    let caps: SnowCaps | null = null;
    let unwatch: (() => void) | undefined;

    let text: ReturnType<typeof watchText> | null = null;

    const size = () => snow?.size(canvas.offsetWidth, canvas.offsetHeight);
    const ro = new ResizeObserver(size);
    const offPace = pace.onChange(size);
    const onTab = () => (document.hidden ? snow?.stop(true) : snow?.start());

    const begin = async () => {
      const [{ Snowfall }] = await Promise.all([import("@/components/fx/snow"), afterFilm()]);
      if (gone) return;
      text = watchText();
      snow = new Snowfall(canvas, text);
      size();
      ro.observe(canvas);
      document.addEventListener("visibilitychange", onTab);
      onTab();
      const { SnowCaps } = await import("@/components/hero/engine/snowcaps");
      if (gone) return;
      unwatch = liveTable.watch((table) => {
        caps = table && snow ? new SnowCaps(snow) : null;
        if (snow) snow.ground = caps;
        table?.setSnow(caps);
      });
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void begin(), { timeout: 2500 })
      : window.setTimeout(() => void begin(), 900);

    return () => {
      gone = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      ro.disconnect();
      offPace();
      text?.stop();
      unwatch?.();
      caps?.leave();
      document.removeEventListener("visibilitychange", onTab);
      snow?.stop(); // melts away; its own loop ends when the last flake has gone
    };
  }, [live]);

  return <canvas ref={ref} className="snow" aria-hidden="true" />;
}

/** Stops the snow, or brings it back. */
export function SnowToggle() {
  const state = useSnow();
  if (state === "calm") return null;
  const on = state === "on";
  const flip = () => {
    try {
      localStorage.setItem(KEY, on ? "off" : "on");
    } catch {
      /* private window: it can't be remembered */
    }
    document.dispatchEvent(new Event(CHANGE));
  };
  return (
    <button type="button" className="snow-btn" onClick={flip}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.5v13M2.4 4.75l11.2 6.5M13.6 4.75L2.4 11.25M6.3 2.6L8 4.2l1.7-1.6M6.3 13.4L8 11.8l1.7 1.6" />
      </svg>
      {on ? "Stop the snow" : "Let it snow"}
    </button>
  );
}
