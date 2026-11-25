// Lets the tests import the app's own TypeScript: "@/x" is src/x, imports written without an
// extension get ".ts", and "server-only" (a guard against bundling into the browser) is empty.
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = fileURLToPath(new URL("../../src/", import.meta.url));
const found = (p) => [p, `${p}.ts`, `${p}.tsx`, `${p}/index.ts`].find((c) => existsSync(c) && statSync(c).isFile());

export async function resolve(spec, ctx, next) {
  if (spec === "server-only") return { url: "data:text/javascript,export {}", shortCircuit: true };
  if (spec.startsWith("@/")) {
    const file = found(SRC + spec.slice(2));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  if ((spec.startsWith("./") || spec.startsWith("../")) && ctx.parentURL?.startsWith("file:") && !/\.[cm]?[jt]sx?$/.test(spec)) {
    const file = found(fileURLToPath(new URL(spec, ctx.parentURL)));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  return next(spec, ctx);
}
