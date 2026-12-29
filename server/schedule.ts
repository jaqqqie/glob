import type { DatabaseSync } from "node:sqlite";
import { dayIn } from "../shared/dates.ts";
import { collectItems, type Get, get } from "./collect.ts";
import {
  hasEdition,
  makeEdition,
  newsArrived,
  saveEdition,
} from "./make-edition.ts";
import { collectQuotes, QUOTES } from "./money.ts";
import { collectWeather } from "./weather.ts";

const MINUTE = 60_000;
/** Feeds only list their latest items, so they are read through the day, not just in the morning. */
const COLLECT_EVERY = 4 * 60 * MINUTE;
const RETRY = 10 * MINUTE;
const PRICES_LAST = 5 * MINUTE;

/** 5:30 in the server's own time. */
const isMorning = (now: Date) => now.getHours() * 60 + now.getMinutes() >= 330;

export class Schedule {
  #db: DatabaseSync;
  #get: Get;
  #busy = false;
  #collectedAt = 0;
  #refreshing: Promise<unknown> | null = null;

  constructor(db: DatabaseSync, fetcher: Get = get) {
    this.#db = db;
    this.#get = fetcher;
  }

  /** Runs once a minute. Does whatever is due, so time the server was off doesn't matter. */
  async tick(now = new Date()) {
    if (this.#busy) return;
    const time = now.getTime();
    const due = isMorning(now) && !hasEdition(this.#db, dayIn(now));
    const since = time - this.#collectedAt;
    if (since < (due ? RETRY : COLLECT_EVERY)) return;
    this.#busy = true;
    try {
      this.#collectedAt = time;
      await Promise.all([
        collectItems(this.#db, time, this.#get),
        this.refresh(time),
      ]);
      // Without a connection there are only yesterday's stories, so try again soon instead.
      if (!due || !newsArrived(this.#db, time)) return;
      const edition = makeEdition(this.#db, time);
      saveEdition(this.#db, edition, time);
      console.log(`Made the edition for ${edition.date}`);
    } finally {
      this.#busy = false;
    }
  }

  /** Fetches prices and weather if the last try is a few minutes old. True while that is running. */
  refreshIfOld(now = Date.now()): boolean {
    const row = this.#db
      .prepare("SELECT tried_at FROM sources WHERE id = ?")
      .get(QUOTES);
    if (!this.#refreshing && now - Number(row?.tried_at ?? 0) > PRICES_LAST) {
      this.refresh(now).catch(console.error);
    }
    return this.#refreshing !== null;
  }

  refresh(now: number) {
    this.#refreshing ??= Promise.all([
      collectQuotes(this.#db, now, this.#get),
      collectWeather(this.#db, now, this.#get),
    ]).finally(() => {
      this.#refreshing = null;
    });
    return this.#refreshing;
  }

  start() {
    const run = () => this.tick().catch(console.error);
    run();
    return setInterval(run, MINUTE);
  }
}
