// Gives the test server a fresh database holding today's edition, so no test depends on anyone's site.
import { rmSync } from "node:fs";
import { openDb } from "../server/db.ts";
import { saveEdition } from "../server/make-edition.ts";
import { dayIn } from "../shared/dates.ts";
import type { Edition } from "../shared/edition.ts";
import { samplePage } from "../web/src/sample.ts";

const path = process.env.GLOB_DB;
if (!path) throw new Error("GLOB_DB is not set");
for (const end of ["", "-wal", "-shm"]) rmSync(path + end, { force: true });

const { edition } = samplePage("smug");
const linked = JSON.parse(
  JSON.stringify({ ...edition, date: dayIn(new Date()) }).replaceAll(
    '"url":""',
    '"url":"https://example.com/story"',
  ),
) as Edition;
saveEdition(openDb(path), linked, Date.now());
