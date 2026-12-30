import type { AddressInfo } from "node:net";
import type { DatabaseSync } from "node:sqlite";
import { type ServerType, serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { dayIn } from "../shared/dates.ts";
import type { Page } from "../shared/edition.ts";
import { latestEdition } from "./make-edition.ts";
import { readMoney } from "./money.ts";
import {
  lastPlayed,
  readResult,
  resultsFor,
  saveResult,
  streak,
} from "./results.ts";
import { readWeather } from "./weather.ts";

/** An app left open since before 2026-12-31 goes blank without this. Can go from February 2027. */
const OLD_APP = { marketHeadlines: { name: "", items: [], stale: [] } };

export type AppOptions = {
  dist: string;
  db: DatabaseSync;
  /** Starts fetching prices if they are old; true while that runs. */
  refresh?: () => boolean;
};

export function createApp({ dist, db, refresh = () => false }: AppOptions) {
  const app = new Hono();

  app.get("/api/page", (c) => {
    const now = Date.now();
    const today = dayIn(new Date(now));
    const refreshing = refresh();
    const edition = latestEdition(db);
    c.header("Cache-Control", "no-store");
    return c.json<Page>({
      today,
      edition: edition && { ...OLD_APP, ...edition },
      weather: readWeather(db, now),
      money: readMoney(db, now),
      streak: streak(db, today),
      lastPlayed: lastPlayed(db, today),
      results: resultsFor(db, today),
      refreshing,
    });
  });

  app.post("/api/results", async (c) => {
    // Another website can't send this type without asking first, and nothing here says yes.
    if (!c.req.header("Content-Type")?.startsWith("application/json")) {
      return c.json({ error: "send JSON" }, 415);
    }
    const now = Date.now();
    const today = dayIn(new Date(now));
    const result = readResult(await c.req.json().catch(() => null), today);
    if (!result) return c.json({ error: "not a result" }, 400);
    saveResult(db, result, now);
    return c.json({
      streak: streak(db, today),
      results: resultsFor(db, today),
    });
  });

  app.use(
    serveStatic({
      root: dist,
      onFound: (path, c) => {
        // Vite puts a content hash in the names under assets/. Everything else must be
        // re-checked, or the home-screen app would keep opening an old build.
        c.header(
          "Cache-Control",
          path.includes("/assets/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
        );
      },
    }),
  );
  return app;
}

/** Listens on 127.0.0.1 only (docs/rules.md, rule 1); `tailscale serve` is the way in. */
export function start(
  options: AppOptions,
  port: number,
): Promise<{ server: ServerType; address: AddressInfo }> {
  return new Promise((resolve, reject) => {
    const server = serve(
      { fetch: createApp(options).fetch, hostname: "127.0.0.1", port },
      (address) => resolve({ server, address }),
    );
    server.once("error", reject);
  });
}
