import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { start } from "./app.ts";
import { openDb } from "./db.ts";
import { Schedule } from "./schedule.ts";

const dist = resolve(
  process.env.GLOB_DIST ?? join(import.meta.dirname, "../dist"),
);
if (!existsSync(join(dist, "index.html"))) {
  throw new Error(`No built page in ${dist}. Run scripts/deploy first.`);
}

// Outside the release folders, so a deploy never touches it.
const db = openDb(
  process.env.GLOB_DB ?? join(homedir(), ".local/share/glob/glob.sqlite"),
);
// Browser tests turn collecting off, so they never call anyone's site.
const collecting = process.env.GLOB_COLLECT !== "off";
const schedule = new Schedule(db);

const { address } = await start(
  { dist, db, ...(collecting && { refresh: () => schedule.refreshIfOld() }) },
  Number(process.env.GLOB_PORT ?? 4600),
);
if (collecting) schedule.start();
console.log(`Glob listening on http://${address.address}:${address.port}`);
