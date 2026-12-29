import { expect, test } from "vitest";
import { addWeekdays, dayIn, daysBetween } from "./dates.ts";
import { bySpread, oneSided, type Rating } from "./edition.ts";

const story = (...ratings: (Rating | null)[]) => ({
  headlines: ratings.map((rating, i) => ({
    outlet: `Paper ${i}`,
    rating,
    text: "",
    url: "",
  })),
});

test("a story carried by one side only is labelled", () => {
  expect(oneSided(story("left", "lean-left"))).toMatch(/left-leaning/);
  expect(oneSided(story("right", "lean-right"))).toMatch(/right-leaning/);
  expect(oneSided(story("right"))).toMatch(/Paper 0/);
  expect(oneSided(story("center"))).toMatch(/Paper 0/);
  expect(oneSided(story(null))).toMatch(/Paper 0/);
});

test("a story is not called one-sided when that can't be claimed", () => {
  expect(oneSided(story("left", "right"))).toBeNull();
  expect(oneSided(story("lean-left", "center"))).toBeNull();
  expect(oneSided(story("center", "center"))).toBeNull();
  expect(oneSided(story("left", null))).toBeNull();
  expect(oneSided(story(null, "right"))).toBeNull();
  expect(oneSided(story(null, null))).toBeNull();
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
