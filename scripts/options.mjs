// esbuild options shared by the scripts
import { cp, mkdir, rm } from "node:fs/promises";

export const common = {
    bundle: true,
    format: "esm",
    target: "es2022",
    jsx: "automatic",
    logLevel: "info",
};

// empties `out`, copies MapLibre's worker there and returns the options that build the demo into it
export async function prepareDemo(out) {
    await rm(out, { recursive: true, force: true });
    await mkdir(out, { recursive: true });
    await cp("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", `${out}/maplibre-gl-worker.mjs`);
    return { ...common, entryPoints: ["demo/main.js"], outdir: out };
}
