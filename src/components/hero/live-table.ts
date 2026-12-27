import type { StickerStage } from "./engine/stage";

/*
 * The hero's running sticker table, for the parts of the page that play with it from outside
 * (the snow, which settles on the stickers). Null until it is ready and after it has gone.
 */
let stage: StickerStage | null = null;
const watchers = new Set<(s: StickerStage | null) => void>();

export const liveTable = {
  set(next: StickerStage | null) {
    if (next === stage) return;
    stage = next;
    for (const w of watchers) w(stage);
  },
  watch(fn: (s: StickerStage | null) => void) {
    watchers.add(fn);
    fn(stage);
    return () => {
      watchers.delete(fn);
    };
  },
};
