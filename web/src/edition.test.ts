import { expect, test } from "vitest";
import { addWeekdays, daysBetween } from "./dates.ts";
import { bySpread, type Lean, nextGame, oneSided } from "./edition.ts";
import { sampleEdition } from "./sample.ts";
import { viewFrom } from "./view.ts";

const story = (...leans: (Lean | null)[]) => ({
  headlines: leans.map((lean, i) => ({ outlet: `Paper ${i}`, lean, text: "" })),
});

test("a story carried by one side only is labelled", () => {
  expect(oneSided(story("left", "left"))).toMatch(/left-leaning/);
  expect(oneSided(story("right"))).toMatch(/right-leaning/);
  expect(oneSided(story(null))).toMatch(/Paper 0/);
});

test("a story is not called one-sided when that can't be claimed", () => {
  expect(oneSided(story("left", "right"))).toBeNull();
  expect(oneSided(story("left", "center"))).toBeNull();
  expect(oneSided(story("center"))).toBeNull();
  expect(oneSided(story("left", null))).toBeNull();
  expect(oneSided(story(null, "right"))).toBeNull();
  expect(oneSided(story(null, null))).toBeNull();
});

test("headlines run left to right, unrated last", () => {
  const { headlines } = story(null, "right", "left", "center");
  expect(bySpread(headlines).map((h) => h.lean)).toEqual([
    "left",
    "center",
    "right",
    null,
  ]);
});

test("weekdays skip the weekend in both directions", () => {
  expect(addWeekdays("2026-10-16", 1)).toBe("2026-10-19");
  expect(addWeekdays("2026-10-19", -1)).toBe("2026-10-16");
  expect(addWeekdays("2026-10-15", 0)).toBe("2026-10-15");
  expect(addWeekdays("2026-10-30", 2)).toBe("2026-11-03");
  expect(daysBetween("2026-10-16", "2026-10-19")).toBe(3);
});

test("the next game is the first one not done", () => {
  const { games } = sampleEdition("smug");
  const done = (count: number) =>
    games.map((game, i) => ({ ...game, done: i < count }));
  expect(nextGame(done(0))?.id).toBe("clumps");
  expect(nextGame(done(2))?.id).toBe("where");
  expect(nextGame(done(5))).toBeUndefined();
});

test("an unknown address falls back to the normal page", () => {
  expect(viewFrom("?day=heat")).toEqual({ day: "heat", state: "edition" });
  expect(viewFrom("?state=offline").state).toBe("offline");
  expect(viewFrom("?day=toString&state=nope")).toEqual({
    day: "smug",
    state: "edition",
  });
});
