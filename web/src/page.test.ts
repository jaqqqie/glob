import { expect, test } from "vitest";
import type { GameId, Result } from "../../shared/edition.ts";
import { GAMES, nextGame } from "./games.ts";
import { samplePage } from "./sample.ts";
import { pageNow } from "./today.ts";
import { moodFor, sampleFrom } from "./view.ts";

test("the next game is the first one not done", () => {
  const done = (...games: GameId[]) =>
    games.map((game): Result => ({ game, day: "", won: false, detail: "" }));
  expect(nextGame([])?.id).toBe("clumps");
  expect(nextGame(done("five", "clumps", "crossword"))?.id).toBe("where");
  expect(nextGame(done(...GAMES.map((g) => g.id)))).toBeUndefined();
});

test("sample content only shows when the address asks for it", () => {
  expect(sampleFrom("")).toBeNull();
  expect(sampleFrom("?day=toString")).toBeNull();
  expect(sampleFrom("?day=heat")).toEqual({ day: "heat" });
  expect(sampleFrom("?state=offline&day=heat")).toEqual({ state: "offline" });
});

test("Glob's mood follows the markets, then the heat", () => {
  for (const mood of ["smug", "heat", "drop"] as const) {
    expect(moodFor(samplePage(mood))).toBe(mood);
  }
  const page = samplePage("heat");
  const { money, today } = samplePage("drop");
  expect(moodFor({ ...page, money, today })).toBe("drop");
  // A price that stopped coming weeks ago says nothing about today.
  expect(moodFor({ ...page, money, today: "2027-02-01" })).toBe("heat");
  expect(moodFor({ ...page, weather: null })).toBe("smug");
});

test("a saved page moves on with the phone's date", () => {
  const at = new Date(2026, 11, 28, 20, 0).getTime();
  const result = (day: string): Result => ({
    game: "clumps",
    day,
    won: true,
    detail: "",
  });
  const page = {
    ...samplePage("smug"),
    today: "2026-12-28",
    streak: 3,
    lastPlayed: "2026-12-28",
    results: [result("2026-12-28")],
  };
  const on = (date: number, ...unsent: Result[]) => {
    const now = new Date(2026, 11, date, 21, 0);
    const { today, streak, results } = pageNow({ page, at }, unsent, now);
    return { today, streak, played: results.length };
  };
  expect(on(28)).toEqual({ today: "2026-12-28", streak: 3, played: 1 });
  expect(on(29)).toEqual({ today: "2026-12-29", streak: 3, played: 0 });
  expect(on(29, result("2026-12-29"))).toMatchObject({ streak: 4, played: 1 });
  expect(on(30)).toMatchObject({ streak: 0, played: 0 });
  expect(on(30, result("2026-12-30"))).toMatchObject({ streak: 1, played: 1 });
});
