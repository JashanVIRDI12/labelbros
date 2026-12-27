import "./worker-window"; // first: GSAP needs it as it loads
import { MaterialSticker } from "./material-sticker";
import type { FromStage, ToStage } from "./material-stage";

/* Runs the material sticker off the page (material-stage.ts is its other end). */

const port = self as unknown as { postMessage(m: FromStage): void; onmessage: ((e: MessageEvent<ToStage>) => void) | null; close(): void };
let sticker: MaterialSticker | null = null;

port.onmessage = ({ data: m }) => {
  switch (m.t) {
    case "start":
      try {
        sticker = new MaterialSticker(m.canvas, m.setup, m.liner, (held) => port.postMessage({ t: "held", held }));
      } catch {
        // no 3D in this browser's workers: the page does it itself
        port.postMessage({ t: "no" });
        return;
      }
      void sticker.init(m.k, m.ink).then(() => port.postMessage({ t: "ready" }));
      return;
    case "warm":
      void sticker?.warm(m.k, m.ink);
      return;
    case "show":
      sticker?.show(m.k, m.ink);
      return;
    case "touch":
      sticker?.touch(m.touch);
      return;
    case "size":
      sticker?.size(m.width, m.height, m.ratio);
      return;
    case "see":
      sticker?.see(m.on);
      return;
    case "end":
      sticker?.destroy();
      sticker = null;
      port.close();
  }
};
