import type { DatabaseSync } from "node:sqlite";
import { dayIn } from "../shared/dates.ts";
import type { Weather } from "../shared/edition.ts";
import { attempt, type Get, get } from "./collect.ts";

// National Weather Service, at DFW Airport. For somewhere else, look up
// https://api.weather.gov/points/<latitude>,<longitude> and change these two.
const FORECAST = "https://api.weather.gov/gridpoints/FWD/80,109/forecast";
const LATEST = "https://api.weather.gov/stations/KDFW/observations/latest";

const OLD = 3 * 3600_000;

type Period = {
  isDaytime: boolean;
  startTime: string;
  temperature: number;
  shortForecast?: string;
};

export const collectWeather = (
  db: DatabaseSync,
  now: number,
  fetcher: Get = get,
) =>
  attempt(db, "weather", now, async () => {
    const today = dayIn(new Date(now));
    const properties = async (url: string) =>
      JSON.parse(await fetcher(url)).properties;

    // Two answers, saved apart, so one failing doesn't lose the other.
    const measured = async () => {
      const { temperature, textDescription, timestamp } =
        await properties(LATEST);
      if (typeof temperature?.value !== "number") {
        throw new Error("no temperature");
      }
      db.prepare(
        `INSERT INTO weather (day, now, sky, observed_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (day) DO UPDATE SET now = excluded.now, sky = excluded.sky,
           observed_at = excluded.observed_at`,
      ).run(
        today,
        Math.round((temperature.value * 9) / 5 + 32),
        textDescription ?? "",
        Date.parse(timestamp) || now,
      );
    };
    const forecast = async () => {
      const { periods } = await properties(FORECAST);
      const daytime = (periods as Period[]).find(
        (period) => period.isDaytime && period.startTime.startsWith(today),
      );
      // By evening the forecast has moved on to tomorrow, and the morning's high stays.
      if (!daytime) return;
      db.prepare(
        `INSERT INTO weather (day, high, sky, observed_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (day) DO UPDATE SET high = excluded.high`,
      ).run(today, daytime.temperature, daytime.shortForecast ?? "", now);
    };
    const tries = [
      ...(await Promise.allSettled([measured()])),
      ...(await Promise.allSettled([forecast()])),
    ];
    for (const each of tries) if (each.status === "rejected") throw each.reason;
  });

/** The last known weather, with its age when it is no longer about now. */
export function readWeather(db: DatabaseSync, now: number): Weather | null {
  const row = db.prepare("SELECT * FROM weather ORDER BY day DESC").get();
  if (!row) return null;
  const at = Number(row.observed_at);
  const isToday = row.day === dayIn(new Date(now));
  return {
    now: row.now === null ? null : Number(row.now),
    high: row.high === null || !isToday ? null : Number(row.high),
    sky: String(row.sky),
    oldSince: now - at > OLD ? new Date(at).toISOString() : null,
  };
}
