// npm start: builds the demo, serves it, and rebuilds it when a file changes (reload the page).
// Another port: PORT=5000 npm start
import { context } from "esbuild";
import { prepareDemo } from "./options.mjs";

const ctx = await context({ ...(await prepareDemo("demo/build")), sourcemap: true, logLevel: "warning" });
await ctx.watch();
const { port } = await ctx.serve({ servedir: "demo", host: "127.0.0.1", port: Number(process.env.PORT) || 4173 });
console.log(`Italy map: http://localhost:${port}  (Ctrl+C to stop)`);

async function stop() {
    await ctx.dispose();
    process.exit(0);
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, stop);

// npm does not always pass the signal on: stop when the process that started this one is gone
const parent = process.ppid;
setInterval(() => { if (process.ppid !== parent) stop(); }, 1000).unref();
