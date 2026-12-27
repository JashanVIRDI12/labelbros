/* GSAP looks for a `window` before it will run; in a worker, the worker's own global is one. */
const g = globalThis as unknown as { window?: unknown };
g.window ??= globalThis;

export {};
