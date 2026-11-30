// npm run build:demo: the demo as a static site in site/ (GitHub Pages)
import { cp, rm } from "node:fs/promises";
import { build } from "esbuild";
import { prepareDemo } from "./options.mjs";

await rm("site", { recursive: true, force: true });
await build({ ...(await prepareDemo("site/build")), minify: true });
await cp("demo/index.html", "site/index.html");
