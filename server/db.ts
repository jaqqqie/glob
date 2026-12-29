import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Each entry runs once, in order. Never edit one that has been deployed; add another. */
const MIGRATIONS = [
  `CREATE TABLE items (
     source TEXT NOT NULL,
     url TEXT NOT NULL,
     title TEXT NOT NULL,
     summary TEXT NOT NULL,
     detail TEXT,
     published_at INTEGER NOT NULL,
     seen_at INTEGER NOT NULL,
     position INTEGER NOT NULL,
     PRIMARY KEY (source, url)
   ) STRICT;
   CREATE INDEX items_by_time ON items (published_at);
   CREATE TABLE sources (
     id TEXT PRIMARY KEY,
     tried_at INTEGER NOT NULL,
     ok_at INTEGER,
     error TEXT
   ) STRICT;
   CREATE TABLE editions (
     date TEXT PRIMARY KEY,
     made_at INTEGER NOT NULL,
     body TEXT NOT NULL
   ) STRICT;
   CREATE TABLE weather (
     day TEXT PRIMARY KEY,
     now INTEGER,
     high INTEGER,
     sky TEXT NOT NULL,
     observed_at INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE quotes (
     symbol TEXT PRIMARY KEY,
     price REAL NOT NULL,
     before REAL NOT NULL,
     day TEXT NOT NULL,
     open INTEGER NOT NULL,
     fetched_at INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE results (
     day TEXT NOT NULL,
     game TEXT NOT NULL,
     won INTEGER NOT NULL,
     detail TEXT NOT NULL,
     saved_at INTEGER NOT NULL,
     PRIMARY KEY (day, game)
   ) STRICT;`,
];

export function openDb(path: string): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL");
  const row = db.prepare("PRAGMA user_version").get();
  for (let v = Number(row?.user_version); v < MIGRATIONS.length; v++) {
    db.exec(`BEGIN; ${MIGRATIONS[v]} PRAGMA user_version = ${v + 1}; COMMIT;`);
  }
  return db;
}
