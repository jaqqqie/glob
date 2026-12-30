import { expect, test } from "vitest";
import { addWeekdays, dayIn, daysBetween } from "./dates.ts";
import { bySpread, type Rating, spread, standIn } from "./edition.ts";

const story = (...ratings: (Rating | null)[]) => ({
  headlines: ratings.map((rating, i) => ({
    outlet: `Paper ${i}`,
    rating,
    text: "",
    url: "",
  })),
});

test("where the outlets lean is counted, and said plainly when it is one side", () => {
  const of = (...ratings: (Rating | null)[]) =>
    spread(story(...ratings).headlines);
  expect(of("left", "lean-left", "center", "right", null)).toBe(
    "2 on the left, 1 center, 1 on the right, 1 not rated",
  );
  expect(of("left", "lean-left")).toBe("all on the left");
  expect(of("right", "lean-right")).toBe("all on the right");
  // An outlet nobody has rated could be on the other side.
  expect(of("left", null)).toBe("1 on the left, 1 not rated");
});

test("without a synopsis, an outlet in the center speaks for the story", () => {
  expect(standIn(story("left", "center").headlines)?.outlet).toBe("Paper 1");
  expect(standIn(story("left", "right").headlines)?.outlet).toBe("Paper 0");
});

test("headlines run left to right, unrated last", () => {
  const { headlines } = story(null, "right", "lean-left", "center", "left");
  expect(bySpread(headlines).map((h) => h.rating)).toEqual([
    "left",
    "lean-left",
    "center",
    "right",
    null,
  ]);
});

test("weekdays skip the weekend in both directions", () => {
  expect(addWeekdays("2026-10-16", 1)).toBe("2026-10-19");
  expect(addWeekdays("2026-10-19", -1)).toBe("2026-10-16");
  expect(addWeekdays("2026-10-15", 0)).toBe("2026-10-15");
  expect(daysBetween("2026-10-16", "2026-10-19")).toBe(3);
});

test("the day depends on the time zone", () => {
  const time = new Date("2026-12-29T03:00:00Z");
  expect(dayIn(time, "America/Chicago")).toBe("2026-12-28");
  expect(dayIn(time, "Asia/Tokyo")).toBe("2026-12-29");
});
