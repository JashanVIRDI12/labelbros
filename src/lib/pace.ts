"use client";

/*
 * Keeps the page at the screen's own frame rate (client, 2026-12-27: 60 FPS).
 *
 * What decides the rate is the work in each frame, and for the drawn pieces (the sticker table, the
 * snow, the material and label stages) nearly all of that is how many pixels they fill. So each of
 * them reports the frames it draws (`drew`) and draws at `quality` times its best resolution. When
 * frames come late, quality steps down; if that does not help, the rate is not ours to change (a
 * browser saving battery holds every page at 30), and quality goes back up.
 *
 * `calm` is for anything heavy that has to start: it waits for a moment when nobody is scrolling and
 * no page change is running.
 */

const STEPS = [1, 0.75, 0.55];
const LOOK = 50; // frames in one look
const LATE = 1.35; // a frame this much longer than the screen's own is late
const HELPS = 0.85; // a step down has to shorten the frames by this to be worth keeping

let step = 0;
let beat = 1000 / 60; // the screen's own frame, ms: the best we have reason to expect
let timing = false;
let gaps: number[] = [];
let before = 0; // the frame time that made us step down
let slow = 0; // slow looks in a row
let median = 0;
const listeners = new Set<() => void>();

const set = (n: number) => {
  if (n === step) return;
  step = n;
  for (const fn of listeners) fn();
};

export const pace = {
  /** How much of its best resolution a drawn piece should use, 0.55 to 1. */
  get quality() {
    return STEPS[step];
  },
  /** The last look: ms a frame, and what the screen (or a battery saver) allows. */
  get now() {
    return { frame: median, beat };
  },
  onChange(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  /** Call from a frame in which a piece draws: how long until the next one shows what it cost. */
  drew() {
    if (timing) return; // another piece, same frame
    timing = true;
    const t0 = Number(document.timeline.currentTime);
    requestAnimationFrame((t) => {
      timing = false;
      if (t - t0 < 250) look(t - t0); // longer: the tab was away
    });
  },
};

function look(gap: number) {
  gaps.push(gap);
  if (gaps.length < LOOK) return;
  median = gaps.sort((a, b) => a - b)[LOOK >> 1];
  gaps = [];
  if (before) {
    // the first look after a step down
    const helped = median < before * HELPS;
    before = 0;
    if (!helped) {
      beat = median;
      set(step - 1);
      return;
    }
  }
  if (median < beat * 0.8) beat = Math.max(median, 1000 / 60);
  slow = median > beat * LATE ? slow + 1 : 0;
  if (slow < 2 || step === STEPS.length - 1) return;
  slow = 0;
  before = median;
  set(step + 1);
}

type Doc = Document & { activeViewTransition?: ViewTransition | null };

/** Resolves when no page change is running (app/transitions.css). */
export async function afterFilm() {
  const film = (document as Doc).activeViewTransition;
  if (film) await film.finished.catch(() => undefined);
}

let scrolled = -Infinity;
let listening = false;

/** Resolves in the first quiet moment, or after `longest` ms of scrolling without a pause. */
export async function calm(longest = 1500) {
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", () => (scrolled = performance.now()), { passive: true });
  }
  await afterFilm();
  const until = performance.now() + longest;
  while (performance.now() - scrolled < 140 && performance.now() < until) await new Promise((r) => setTimeout(r, 60));
  await new Promise<void>((r) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(() => r(), { timeout: 200 }) : setTimeout(r, 30)));
}
