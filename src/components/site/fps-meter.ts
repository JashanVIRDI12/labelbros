import { pace } from "@/lib/pace";

/** Draws the meter (FpsMeter.tsx): the rate over the last second, the longest frame, and what is limiting it. */
export function fpsMeter() {
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:9999;padding:10px 14px;border-radius:10px 10px 3px 10px;background:#0d0d0c;color:#f5f1e8;font:600 13px/1.45 var(--font-sans);font-variant-numeric:tabular-nums;pointer-events:none;white-space:pre";
  document.body.append(box);
  let gaps: number[] = [];
  let last = performance.now();
  let since = last;
  let raf = 0;
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    gaps.push(t - last);
    last = t;
    if (t - since < 1000) return;
    const s = gaps.sort((a, b) => a - b);
    const fps = Math.round((1000 * s.length) / (t - since));
    // every frame exactly two of the screen's: that is the browser's doing, a slow page is uneven
    const held = s[Math.floor(s.length / 10)] > 31 && s[Math.floor(s.length * 0.9)] < 36;
    box.textContent = `${fps} fps   longest frame ${Math.round(s[s.length - 1])} ms\n${held ? "Held at 30 by the browser: Energy Saver is on" : `Detail ${Math.round(pace.quality * 100)}%`}`;
    gaps = [];
    since = t;
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    box.remove();
  };
}
