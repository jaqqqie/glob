import type { DatabaseSync } from "node:sqlite";
import { dayIn } from "../shared/dates.ts";
import { collectItems, type Get, get } from "./collect.ts";
import {
  editionOf,
  makeEdition,
  newsArrived,
  saveEdition,
  updateEdition,
} from "./make-edition.ts";
import { collectQuotes, QUOTES } from "./money.ts";
import { collectWeather } from "./weather.ts";
import { type Ask, askClaude, isWritten, write } from "./writer.ts";

const MINUTE = 60_000;
/** Feeds only list their latest items, so they are read through the day, not just in the morning. */
const COLLECT_EVERY = 4 * 60 * MINUTE;
const RETRY = 10 * MINUTE;
/** How often, and for how long, to try again when the synopses failed. */
const WRITE_AGAIN = 15 * MINUTE;
const WRITE_UNTIL = 3 * 60 * MINUTE;
const PRICES_LAST = 5 * MINUTE;

/** 5:30 in the server's own time. */
const isMorning = (now: Date) => now.getHours() * 60 + now.getMinutes() >= 330;

export class Schedule {
  #db: DatabaseSync;
  #get: Get;
  #ask: Ask;
  #busy = false;
  #collectedAt = 0;
  #wroteAt = 0;
  #refreshing: Promise<unknown> | null = null;

  constructor(db: DatabaseSync, fetcher: Get = get, ask: Ask = askClaude) {
    this.#db = db;
    this.#get = fetcher;
    this.#ask = ask;
  }

  /** Runs once a minute. Does whatever is due, so time the server was off doesn't matter. */
  async tick(now = new Date()) {
    if (this.#busy) return;
    const time = now.getTime();
    const due = isMorning(now) && !editionOf(this.#db, dayIn(now));
    const since = time - this.#collectedAt;
    this.#busy = true;
    try {
      await this.#writeAgain(time);
      if (since < (due ? RETRY : COLLECT_EVERY)) return;
      this.#collectedAt = time;
      await Promise.all([
        collectItems(this.#db, time, this.#get),
        this.refresh(time),
      ]);
      // Without a connection there are only yesterday's stories, so try again soon instead.
      if (!due || !newsArrived(this.#db, time)) return;
      // Written before it is saved, so the page doesn't change under someone who is already reading.
      this.#wroteAt = time;
      const made = makeEdition(this.#db, time);
      const edition = await write(this.#db, made, time, time, this.#ask);
      saveEdition(this.#db, edition, time);
      console.log(`Made the edition for ${edition.date}`);
    } finally {
      this.#busy = false;
    }
  }

  /** Adds the synopses to today's edition if they failed earlier this morning. */
  async #writeAgain(time: number) {
    if (time - this.#wroteAt < WRITE_AGAIN) return;
    const today = editionOf(this.#db, dayIn(new Date(time)));
    if (!today || time - today.madeAt > WRITE_UNTIL) return;
    if (isWritten(today.edition)) return;
    this.#wroteAt = time;
    const { edition, madeAt } = today;
    const written = await write(this.#db, edition, madeAt, time, this.#ask);
    if (written !== edition) updateEdition(this.#db, written);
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
