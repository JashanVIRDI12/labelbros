/**
 * An image shrunk to `height` or to fit `box`, decoded away from the page's own thread (drawing a big
 * image small on a canvas decodes it on the spot, which holds up a scroll). null if it can't be had.
 */
export async function smallImage(src: string, to: { height: number } | { box: number }): Promise<ImageBitmap | null> {
  try {
    const blob = await (await fetch(src)).blob();
    const full = await createImageBitmap(blob);
    const k = Math.min(1, "height" in to ? to.height / full.height : to.box / Math.max(full.width, full.height));
    if (k === 1) return full;
    const small = await createImageBitmap(full, { resizeWidth: Math.round(full.width * k), resizeHeight: Math.round(full.height * k), resizeQuality: "high" });
    full.close();
    return small;
  } catch {
    return null;
  }
}
