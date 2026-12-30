import { expect, test } from "vitest";
import { addWeekdays } from "../../../shared/dates.ts";
import { PUZZLES } from "./clumps-puzzles.ts";
import { daily } from "./daily.ts";
import { EVENTS } from "./events.ts";
import {
  ALL_COUNTRIES,
  checkClump,
  clashes,
  closeness,
  countryFor,
  eventsFor,
  isInOrder,
  markGuess,
  moveAmong,
  readPuzzle,
  setCell,
  solve,
  sudokuFor,
  wayName,
  wayTo,
} from "./rules.ts";
import { SHAPES } from "./shapes.ts";
import { ALLOWED, ANSWERS } from "./words.ts";

const DAYS = Array.from({ length: 60 }, (_, i) => addWeekdays("2026-12-29", i));

test("every Clumps puzzle is four groups of four different words", () => {
  for (const puzzle of PUZZLES) {
    const clumps = readPuzzle(puzzle);
    expect(clumps.map((c) => c.words.length)).toEqual([4, 4, 4, 4]);
    expect(new Set(clumps.flatMap((c) => c.words)).size).toBe(16);
  }
  const all = PUZZLES.map((p) => p.map(([, words]) => words).join());
  expect(new Set(all).size).toBe(PUZZLES.length);
});

test("a guess hits, or says how close it was", () => {
  const clumps = readPuzzle([
    ["One", "A B C D"],
    ["Two", "E F G H"],
    ["Three", "I J K L"],
    ["Four", "M N O P"],
  ]);
  expect(checkClump(clumps, ["D", "C", "B", "A"]).hit?.title).toBe("One");
  expect(checkClump(clumps, ["A", "B", "C", "E"])).toEqual({
    hit: undefined,
    most: 3,
  });
});

test("repeated letters are only marked as often as they are there", () => {
  expect(markGuess("eerie", "geese")).toEqual([
    "near",
    "hit",
    "miss",
    "miss",
    "hit",
  ]);
  expect(markGuess("sheep", "sheep")).toEqual(Array(5).fill("hit"));
  expect(markGuess("llama", "world")).toEqual([
    "near",
    "miss",
    "miss",
    "miss",
    "miss",
  ]);
});

test("every answer to Five is a word you can type", () => {
  expect(ANSWERS.filter((word) => !ALLOWED.has(word))).toEqual([]);
  expect(new Set(ANSWERS).size).toBe(ANSWERS.length);
});

test("distance and direction point the right way, also across the date line", () => {
  const find = (name: string) => {
    const country = ALL_COUNTRIES.find((each) => each.name === name);
    if (!country) throw new Error(name);
    return country;
  };
  const toSpain = wayTo(find("Portugal"), find("Spain"));
  expect(wayName(toSpain.degrees)).toBe("east");
  expect(toSpain.miles).toBeLessThan(400);
  const west = wayTo(find("Fiji"), find("Samoa"));
  expect(west.miles).toBeLessThan(1000);
  expect(wayName(west.degrees)).toMatch(/east/);
  expect(wayTo(find("Chile"), find("Chile")).miles).toBe(0);
});

test("events are listed by year, and a day's five never start solved", () => {
  const years = EVENTS.map(([year]) => year);
  expect(years).toEqual([...new Set(years)].sort((a, b) => a - b));
  for (const day of DAYS) {
    const events = eventsFor(day);
    expect(new Set(events.map((e) => e.year)).size).toBe(5);
    expect(isInOrder(events)).toBe(false);
    expect(isInOrder(events.toSorted((a, b) => a.year - b.year))).toBe(true);
  }
});

test("every sudoku has exactly one answer", () => {
  for (const day of DAYS) {
    const { given, answer } = sudokuFor(day);
    expect(solve(given)).toEqual([answer]);
    expect(clashes(answer)).toEqual([]);
    expect(given.filter(Boolean).length).toBeLessThanOrEqual(18);
  }
  const twice = [...sudokuFor("2026-12-29").answer];
  twice[0] = twice[1] as number;
  expect(clashes(twice)).toEqual(expect.arrayContaining([0, 1]));
});

test("a day always gives the same puzzle, also before the first day", () => {
  expect(sudokuFor("2027-01-05")).toEqual(sudokuFor("2027-01-05"));
  expect(sudokuFor("2027-01-05")).not.toEqual(sudokuFor("2027-01-06"));
  expect(daily(["a", "b", "c"], "2026-12-28")).toBe("c");
  expect(countryFor("2026-12-01").name).toBeTruthy();
});

test("moving an event shifts the others and leaves fixed ones alone", () => {
  const list = ["a", "b", "c", "d", "e"];
  expect(moveAmong(list, [], 0, 3).join("")).toBe("bcdae");
  expect(moveAmong(list, [], 4, 1).join("")).toBe("aebcd");
  expect(moveAmong(list, [1, 2], 0, 3).join("")).toBe("dbcae");
  expect(moveAmong(list, [3], 0, 3)).toBe(list);
  expect(moveAmong(list, [3], 3, 0)).toBe(list);
  expect(moveAmong(list, [], 2, 2)).toBe(list);
});

test("a number clears the notes it rules out, and nothing else", () => {
  const empty = {
    grid: Array<number>(36).fill(0),
    notes: Array.from({ length: 36 }, (): number[] => []),
  };
  let board = empty;
  for (const cell of [0, 5, 7, 35]) board = setCell(board, cell, 4, true);
  board = setCell(board, 5, 2, true);
  expect(setCell(board, 5, 2, true).notes[5]).toEqual([4]);
  const after = setCell(board, 1, 4, false);
  expect(after.grid[1]).toBe(4);
  expect([0, 5, 7, 35].map((i) => after.notes[i])).toEqual([[], [2], [], [4]]);
  expect(setCell(after, 1, 3, true)).toBe(after);
  expect(setCell(after, 1, 0, true).grid[1]).toBe(0);
  expect(empty.notes.flat()).toEqual([]);
});

test("every country that can be asked for has an outline", () => {
  const answers = ALL_COUNTRIES.filter((country) => country.answer);
  expect(Object.keys(SHAPES).toSorted()).toEqual(
    answers.map((country) => country.name).toSorted(),
  );
});

test("only the answer is 100 percent close", () => {
  expect(closeness(0)).toBe(99);
  expect(closeness(6220)).toBe(50);
  expect(closeness(12_450)).toBe(0);
});
