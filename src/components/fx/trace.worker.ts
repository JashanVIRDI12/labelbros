import { traceArtwork, type Cutline } from "@/lib/artwork-outline";

/* Traces stickers' cut lines off the page (seam-cut.ts): a few dozen milliseconds each on a slow phone. */

export type TraceAsk = { id: number; image: ImageBitmap };
export type TraceAnswer = { id: number; cut: Cutline | null };

const port = self as unknown as { postMessage(m: TraceAnswer): void; onmessage: ((e: MessageEvent<TraceAsk>) => void) | null };

port.onmessage = ({ data: { id, image } }) => {
  let cut: Cutline | null = null;
  try {
    const g = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true })!;
    g.drawImage(image, 0, 0);
    cut = traceArtwork(g.getImageData(0, 0, image.width, image.height)).cutline;
  } catch {
    /* no cut line: that sticker is left out */
  }
  image.close();
  port.postMessage({ id, cut });
};
