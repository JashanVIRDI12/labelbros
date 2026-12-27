"use client";

import { calm, pace } from "@/lib/pace";
import { inkSheet, linerSheet, type InkSheet } from "./material-print";
import type { MaterialSticker, Setup, Substrate, Touch } from "./material-sticker";

/*
 * The page's end of the material lab's sticker. The 3D itself (material-sticker.ts) runs in a worker
 * with its own canvas, so its textures, its shaders and its frames never hold up a scroll. This end
 * draws the printed text (the fonts are here), and passes on the pointer, the size and whether it is
 * in view. Where a worker can't draw 3D (Safari before 17), the same code runs on the page.
 */

export type ToStage =
  | { t: "start"; canvas: OffscreenCanvas; setup: Setup; liner: InkSheet; k: Substrate; ink: InkSheet }
  | { t: "warm"; k: Substrate; ink: InkSheet }
  | { t: "show"; k: Substrate; ink?: InkSheet }
  | { t: "touch"; touch: Touch }
  | { t: "size"; width: number; height: number; ratio: number }
  | { t: "see"; on: boolean }
  | { t: "end" };
export type FromStage = { t: "ready" } | { t: "no" } | { t: "held"; held: boolean };

type Pick = { k: Substrate; line: string };

const inWorker = () => typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in HTMLCanvasElement.prototype;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class MaterialStage {
  private worker: Worker | null = null;
  private direct: MaterialSticker | null = null;
  private canvas: HTMLCanvasElement;
  private given = new Set<Substrate>();
  private cleanup: (() => void)[] = [];
  private pointer = -1; // the one that is down
  private seen = false;
  private gone = false;

  private constructor(private host: HTMLElement) {
    this.canvas = this.sheet();
  }

  /** null when there is no 3D to be had: the flat swatch stays. */
  static async create(host: HTMLElement, first: Pick) {
    await document.fonts?.ready;
    const stage = new MaterialStage(host);
    if ((inWorker() && (await stage.inWorker(first))) || (await stage.onPage(first))) {
      if (!stage.gone) stage.bind();
      return stage;
    }
    stage.destroy();
    return null;
  }

  private sheet() {
    const c = document.createElement("canvas");
    c.className = "ml-canvas";
    c.setAttribute("aria-hidden", "true");
    this.host.appendChild(c);
    return c;
  }

  private setup(): Setup {
    return { ...this.measure(), reduce: reduced() };
  }
  private measure() {
    const r = this.host.getBoundingClientRect();
    // 1.5 is sharp on retina screens at a little over half the pixels of 2
    return { width: Math.max(1, r.width), height: Math.max(1, r.height), ratio: Math.min(window.devicePixelRatio || 1, 1.5) * pace.quality };
  }

  private async inWorker(first: Pick) {
    let w: Worker;
    try {
      w = new Worker(new URL("./material.worker.ts", import.meta.url), { type: "module" });
    } catch {
      return false;
    }
    this.worker = w;
    const ink = await createImageBitmap(inkSheet(first.line));
    await calm(300);
    const liner = await createImageBitmap(linerSheet());
    if (this.gone) return false;
    const works = await new Promise<boolean>((done) => {
      w.onmessage = ({ data }: MessageEvent<FromStage>) => {
        if (data.t === "held") this.held(data.held);
        else done(data.t === "ready");
      };
      w.onerror = () => done(false);
      const canvas = this.canvas.transferControlToOffscreen();
      this.post({ t: "start", canvas, setup: this.setup(), liner, k: first.k, ink }, [canvas, liner, ink]);
    });
    if (works) {
      this.given.add(first.k);
      return true;
    }
    w.terminate();
    this.worker = null;
    this.canvas.remove();
    if (!this.gone) this.canvas = this.sheet();
    return false;
  }

  private async onPage(first: Pick) {
    if (this.gone) return false;
    const { MaterialSticker } = await import("./material-sticker");
    if (this.gone) return false;
    try {
      this.direct = new MaterialSticker(this.canvas, this.setup(), linerSheet(), (held) => this.held(held));
    } catch {
      return false;
    }
    await this.direct.init(first.k, inkSheet(first.line));
    this.given.add(first.k);
    return true;
  }

  private post(m: ToStage, give: Transferable[] = []) {
    this.worker?.postMessage(m, give);
  }

  /** The print for a material, the first time it is needed. */
  private async ink({ k, line }: Pick) {
    if (this.given.has(k)) return undefined;
    this.given.add(k);
    const sheet = inkSheet(line);
    return this.worker ? createImageBitmap(sheet) : sheet;
  }

  /** Get the other materials ready, one after another in quiet moments, so choosing one never waits. */
  async warm(list: Pick[]) {
    for (const pick of list) {
      await calm(4000);
      if (this.gone) return;
      const ink = await this.ink(pick);
      if (!ink) continue;
      if (this.worker) this.post({ t: "warm", k: pick.k, ink }, [ink as ImageBitmap]);
      else await this.direct?.warm(pick.k, ink);
    }
  }

  /** Lay down another material. */
  async show(pick: Pick) {
    const ink = await this.ink(pick);
    if (this.worker) this.post({ t: "show", k: pick.k, ink }, ink ? [ink as ImageBitmap] : []);
    else this.direct?.show(pick.k, ink);
  }

  /** The sticker's corner is in the visitor's hand, or let go. */
  private held(on: boolean) {
    const { host, pointer } = this;
    if (!on || pointer < 0) {
      delete host.dataset.dragging;
      return;
    }
    host.dataset.dragging = "";
    host.setPointerCapture(pointer);
  }

  private bind() {
    const { host } = this;
    const tell = (kind: Touch["kind"]) => (e: PointerEvent) => {
      if (kind === "down") {
        if (e.button !== 0) return;
        this.pointer = e.pointerId;
      }
      const r = host.getBoundingClientRect();
      const touch: Touch = {
        kind,
        id: e.pointerId,
        mouse: e.pointerType === "mouse",
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: ((e.clientY - r.top) / r.height) * 2 - 1,
        px: e.clientX,
        py: e.clientY,
      };
      if (this.worker) this.post({ t: "touch", touch });
      else this.direct?.touch(touch);
      if (kind === "up" || kind === "cancel") {
        this.pointer = -1;
        if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
      }
    };
    for (const [type, kind] of [["pointermove", "move"], ["pointerleave", "leave"], ["pointerdown", "down"], ["pointerup", "up"], ["pointercancel", "cancel"]] as const) {
      const fn = tell(kind);
      host.addEventListener(type, fn);
      this.cleanup.push(() => host.removeEventListener(type, fn));
    }

    const size = () => {
      const m = this.measure();
      if (this.worker) this.post({ t: "size", ...m });
      else this.direct?.size(m.width, m.height, m.ratio);
    };
    const ro = new ResizeObserver(size);
    ro.observe(host);
    this.cleanup.push(() => ro.disconnect(), pace.onChange(size));

    // while it is in view it draws every frame, so the page's frame rate is watched
    let raf = 0;
    const watch = () => {
      pace.drew();
      raf = requestAnimationFrame(watch);
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting === this.seen) return;
      this.seen = en.isIntersecting;
      if (this.worker) this.post({ t: "see", on: this.seen });
      else this.direct?.see(this.seen);
      cancelAnimationFrame(raf);
      if (this.seen) raf = requestAnimationFrame(watch);
    });
    io.observe(host);
    this.cleanup.push(() => {
      io.disconnect();
      cancelAnimationFrame(raf);
    });
  }

  destroy() {
    this.gone = true;
    for (const off of this.cleanup) off();
    this.post({ t: "end" });
    this.direct?.destroy();
    this.canvas.remove();
    delete this.host.dataset.dragging;
  }
}
