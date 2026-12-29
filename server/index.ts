import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { start } from "./app.ts";

const dist = resolve(
  process.env.GLOB_DIST ?? join(import.meta.dirname, "../dist"),
);
if (!existsSync(join(dist, "index.html"))) {
  throw new Error(`No built page in ${dist}. Run scripts/deploy first.`);
}

const { address } = await start(dist, Number(process.env.GLOB_PORT ?? 4600));
console.log(`Glob listening on http://${address.address}:${address.port}`);
