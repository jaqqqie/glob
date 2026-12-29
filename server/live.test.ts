import type { DatabaseSync } from "node:sqlite";
import { beforeEach, expect, test } from "vitest";
import { openDb } from "./db.ts";
import { collectQuotes, readChart, readMoney } from "./money.ts";
import { readResult, resultsFor, saveResult, streak } from "./results.ts";
import { collectWeather, readWeather } from "./weather.ts";

const now = new Date(2026, 11, 29, 9, 0).getTime();

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

const chart = (more = {}) =>
  JSON.stringify({
    chart: {
      result: [
        {
          meta: {
            regularMarketPrice: 110,
            regularMarketChangePercent: 10,
            regularMarketTime: now / 1000 - 60,
            exchangeTimezoneName: "Pacific/Auckland",
            currentTradingPeriod: {
              regular: { start: now / 1000 - 3600, end: now / 1000 + 3600 },
            },
            ...more,
          },
        },
      ],
    },
  });

test("a price knows its own day and whether trading is still on", () => {
  const quote = readChart(chart(), now);
  expect(quote.before).toBeCloseTo(100);
  expect(quote.day).toBe("2026-12-30");
  expect(quote.open).toBe(true);
  expect(readChart(chart(), now + 7200_000).open).toBe(false);
  expect(() => readChart(chart({ regularMarketPrice: null }), now)).toThrow();
  expect(() => readChart("{}", now)).toThrow();
});

test("old prices stay, with their age, when the source stops answering", async () => {
  await collectQuotes(db, now, async () => chart());
  expect(readMoney(db, now).staleSince).toBeNull();
  await collectQuotes(db, now + 3600_000, async () => {
    throw new Error("HTTP 429");
  });
  const money = readMoney(db, now + 3600_000);
  expect(money.us[0]?.change).toBeCloseTo(10);
  expect(money.staleSince).toBe(new Date(now).toISOString());
});

test("upcoming dates are never in the past", () => {
  const later = new Date(2027, 1, 12).getTime();
  const { upcoming } = readMoney(db, later);
  expect(upcoming).toHaveLength(4);
  for (const { on } of upcoming) expect(on >= "2027-02-12").toBe(true);
});

test("the morning's high survives an evening forecast", async () => {
  const answer = (periods: unknown[]) => async (url: string) =>
    JSON.stringify({
      properties: url.includes("observations")
        ? {
            temperature: { value: 10 },
            textDescription: "Clear",
            timestamp: new Date(now).toISOString(),
          }
        : { periods },
    });
  const day = (date: string, temperature: number) => ({
    isDaytime: true,
    startTime: `${date}T06:00:00-06:00`,
    temperature,
  });
  await collectWeather(db, now, answer([day("2026-12-29", 58)]));
  await collectWeather(db, now, answer([day("2026-12-30", 70)]));
  const reading = { now: 50, high: 58, sky: "Clear" };
  expect(readWeather(db, now)).toEqual({ ...reading, oldSince: null });
  const measured = new Date(now).toISOString();
  expect(readWeather(db, now + 5 * 3600_000)).toEqual({
    ...reading,
    oldSince: measured,
  });
  // The next day it is still the last known, but its high was yesterday's.
  expect(readWeather(db, now + 24 * 3600_000)).toEqual({
    ...reading,
    high: null,
    oldSince: measured,
  });
});

const play = (day: string, won = true) =>
  saveResult(db, { game: "clumps", day, won, detail: "" }, now);

test("a streak counts days in a row, and today isn't lost until it's over", () => {
  expect(streak(db, "2026-12-29")).toBe(0);
  play("2026-12-25");
  play("2026-12-27");
  play("2026-12-28", false);
  expect(streak(db, "2026-12-29")).toBe(2);
  play("2026-12-29");
  expect(streak(db, "2026-12-29")).toBe(3);
  expect(streak(db, "2026-12-31")).toBe(0);
});

test("the first result of the day stands", () => {
  play("2026-12-29", false);
  play("2026-12-29", true);
  expect(resultsFor(db, "2026-12-29").map((r) => r.won)).toEqual([false]);
});

test("only real, recent results are accepted", () => {
  const good = { game: "five", day: "2026-12-29", won: true, detail: "3" };
  const read = (more = {}) => readResult({ ...good, ...more }, "2026-12-29");
  expect(read()).toEqual(good);
  expect(read({ game: "chess" })).toBeNull();
  // A phone further east is already a day ahead.
  expect(read({ day: "2026-12-30" })).not.toBeNull();
  expect(read({ day: "2026-12-31" })).toBeNull();
  expect(read({ day: "2026-12-01" })).toBeNull();
  expect(read({ day: "2026-99-99" })).toBeNull();
  expect(read({ won: "yes" })).toBeNull();
  expect(readResult(null, "2026-12-29")).toBeNull();
});

test("one price that stops coming is marked old, the others aren't", async () => {
  await collectQuotes(db, now, async () => chart());
  const later = now + 1800_000;
  await collectQuotes(db, later, async (url) => {
    if (url.includes("GSPC")) throw new Error("HTTP 500");
    return chart();
  });
  const money = readMoney(db, later);
  expect(money.staleSince).toBeNull();
  expect(money.us.map(({ old, open }) => [old, open])).toEqual([
    [true, false],
    [false, true],
    [false, true],
    [false, true],
  ]);
});

test("the temperature is kept when only the forecast fails", async () => {
  await collectWeather(db, now, async (url) => {
    if (url.includes("forecast")) throw new Error("HTTP 500");
    return JSON.stringify({
      properties: {
        temperature: { value: 10 },
        textDescription: "Clear",
        timestamp: new Date(now).toISOString(),
      },
    });
  });
  expect(readWeather(db, now)).toMatchObject({ now: 50, high: null });
  const row = db
    .prepare("SELECT error FROM sources WHERE id = 'weather'")
    .get();
  expect(row?.error).toContain("HTTP 500");
});
