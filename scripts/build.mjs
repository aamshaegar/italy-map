// npm run build: src/ -> dist/ (what the npm package contains). MapLibre and React are not included.
import { cp, rm } from "node:fs/promises";
import { build } from "esbuild";
import { common } from "./options.mjs";

await rm("dist", { recursive: true, force: true });
await build({
    ...common,
    entryPoints: { index: "src/index.js", react: "src/ItalyMap.jsx", compass: "src/CompassRose.jsx" },
    outdir: "dist",
    splitting: true,
    packages: "external",
});
await cp("src/italy-map.css", "dist/styles.css");
await cp("data/italy-outline.json", "dist/italy-outline.json");
