import type { DatabaseSync } from "node:sqlite";
import { type Day, daysBetween } from "../shared/dates.ts";
import type { GameId, Result } from "../shared/edition.ts";

const GAMES: GameId[] = [
  "clumps",
  "five",
  "crossword",
  "where",
  "order",
  "sudoku",
  "snag",
];

/**
 * Checks what the phone sent. Results made offline may arrive up to a week late, and a phone further east can
 * already be a day ahead.
 */
export function readResult(value: unknown, today: Day): Result | null {
  const { game, day, won, detail } = (value ?? {}) as Record<string, unknown>;
  if (
    !GAMES.includes(game as GameId) ||
    typeof won !== "boolean" ||
    typeof detail !== "string" ||
    detail.length > 200 ||
    typeof day !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(day)
  ) {
    return null;
  }
  const age = daysBetween(day, today);
  if (!(age >= -1 && age <= 7)) return null;
  return { game: game as GameId, day, won, detail };
}

/** The first result for a game and day stands. */
export function saveResult(db: DatabaseSync, result: Result, now: number) {
  db.prepare(
    "INSERT OR IGNORE INTO results (day, game, won, detail, saved_at) VALUES (?, ?, ?, ?, ?)",
  ).run(result.day, result.game, result.won ? 1 : 0, result.detail, now);
}

export const resultsFor = (db: DatabaseSync, day: Day): Result[] =>
  db
    .prepare("SELECT game, day, won, detail FROM results WHERE day = ?")
    .all(day)
    .map((row) => ({
      game: row.game as GameId,
      day: String(row.day),
      won: row.won === 1,
      detail: String(row.detail),
    }));

export function lastPlayed(db: DatabaseSync, today: Day): Day | null {
  const row = db
    .prepare("SELECT max(day) AS day FROM results WHERE day <= ?")
    .get(today);
  return row?.day ? String(row.day) : null;
}

/** Days in a row with at least one game. Today only adds to it; not having played yet doesn't end it. */
export function streak(db: DatabaseSync, today: Day): number {
  const days = db
    .prepare(
      "SELECT DISTINCT day FROM results WHERE day <= ? ORDER BY day DESC",
    )
    .all(today)
    .map((row) => String(row.day));
  let length = 0;
  let last = today;
  for (const day of days) {
    const gap = daysBetween(day, last);
    if (gap > 1) break;
    length++;
    last = day;
  }
  return length;
}
