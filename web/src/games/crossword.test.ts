import { expect, test } from "vitest";
import {
  type Board,
  beside,
  check,
  clock,
  emptyBoard,
  erase,
  isFull,
  isSolved,
  type Place,
  readCrossword,
  reveal,
  step,
  type,
} from "./crossword.ts";
import { CROSSWORDS } from "./crossword-puzzles.ts";

test("every puzzle is whole: words both ways, each with its own clue, none twice", () => {
  const seen = new Set<string>();
  for (const puzzle of CROSSWORDS) {
    const [rows, across, down] = puzzle;
    expect(rows, rows).toMatch(/^([a-z#]{5} ){4}[a-z#]{5}$/);
    expect([across.length, down.length], rows).toEqual([5, 5]);
    const { answer, entries, numbers } = readCrossword(puzzle);
    const words = entries.map(({ cells }) =>
      cells.map((i) => answer[i]).join(""),
    );
    expect(new Set(words).size, rows).toBe(10);
    entries.forEach(({ cells, clue, number, way }, i) => {
      const word = words[i] ?? "";
      expect(word.length, rows).toBeGreaterThanOrEqual(3);
      // No black square inside a word.
      const gap = way === "across" ? 1 : 5;
      cells.slice(1).forEach((cell, k) => {
        expect(cell - (cells[k] ?? 0), rows).toBe(gap);
      });
      expect(numbers.get(cells[0] ?? -1)).toBe(number);
      expect(clue.trim(), word).toBeTruthy();
      expect(clue.toLowerCase().split(/[^a-z]+/), clue).not.toContain(word);
      expect(seen.has(clue), clue).toBe(false);
      seen.add(clue);
    });
    const open = answer.flatMap((letter, i) => (letter ? [i] : []));
    for (const way of ["across", "down"]) {
      const covered = entries
        .filter((e) => e.way === way)
        .flatMap((e) => e.cells);
      expect(covered.toSorted((a, b) => a - b)).toEqual(open);
    }
  }
  expect(CROSSWORDS.length).toBeGreaterThanOrEqual(60);
  expect(new Set(CROSSWORDS.map(([rows]) => rows)).size).toBe(
    CROSSWORDS.length,
  );
});

// # a b c d
// e f g h i
// j k l m n
// o p q r s
// t u v w #
const puzzle = readCrossword([
  "#abcd efghi jklmn opqrs tuvw#",
  ["A1", "A2", "A3", "A4", "A5"],
  ["D1", "D2", "D3", "D4", "D5"],
]);
const at = (cell: number, way: Place["way"] = "across"): Place => ({
  cell,
  way,
});
const typing = (text: string, board: Board, place: Place) => {
  let now: [Board, Place] = [board, place];
  for (const letter of text) now = type(puzzle, now[0], now[1], letter);
  return now;
};

test("numbers run in reading order, and each clue stays with its word", () => {
  expect([...puzzle.numbers]).toEqual([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
    [5, 5],
    [10, 6],
    [15, 7],
    [20, 8],
  ]);
  const down = puzzle.entries.filter((e) => e.way === "down");
  // The leftmost column starts a row lower, so it comes last.
  expect(down.map((e) => [e.number, e.clue])).toEqual([
    [1, "D2"],
    [2, "D3"],
    [3, "D4"],
    [4, "D5"],
    [5, "D1"],
  ]);
});

test("typing fills a word, skips what is there and goes on to the next", () => {
  let [board, place] = typing("abcd", emptyBoard(), at(1));
  expect(board.letters.slice(0, 5)).toEqual(["", "a", "b", "c", "d"]);
  expect(place).toEqual(at(5));
  // Down from f, over nothing filled; then e across skips f.
  [board, place] = typing("f", board, at(6, "down"));
  expect(place).toEqual(at(11, "down"));
  [board, place] = typing("e", board, at(5));
  expect(place).toEqual(at(7));
  // From the middle it comes back for what was left out.
  [, place] = typing("hi", board, at(8));
  expect(place).toEqual(at(7));
  // Over an old letter it goes one square on, filled or not.
  [, place] = typing("x", board, at(1));
  expect(place).toEqual(at(2));
});

test("the last letter solves it, and a full grid with a mistake isn't solved", () => {
  const all = reveal(puzzle, emptyBoard(), [...Array(25).keys()]);
  const nearly = {
    ...emptyBoard(),
    letters: all.letters.with(23, ""),
  };
  const [wrong] = type(puzzle, nearly, at(23), "x");
  expect([isFull(puzzle, wrong), isSolved(puzzle, wrong)]).toEqual([
    true,
    false,
  ]);
  const [right] = type(puzzle, nearly, at(23), "w");
  expect(isSolved(puzzle, right)).toBe(true);
});

test("delete empties this square, then the ones before it", () => {
  let [board, place] = typing("ef", emptyBoard(), at(5));
  expect(place).toEqual(at(7));
  [board, place] = erase(puzzle, board, place);
  expect([board.letters[6], place]).toEqual(["", at(6)]);
  [board, place] = erase(puzzle, board, place);
  [board, place] = erase(puzzle, board, place);
  // Before the start of a word comes the end of the clue before.
  expect(place).toEqual(at(4));
  expect(board.letters.every((l) => l === "")).toBe(true);
});

test("checking marks letters, and what is right can't be changed", () => {
  let [board] = typing("ax", emptyBoard(), at(1));
  board = check(puzzle, board, [1, 2, 3, 4]);
  expect([board.sure, board.wrong]).toEqual([[1], [2]]);
  expect(typing("z", board, at(1))[0].letters[1]).toBe("a");
  expect(erase(puzzle, board, at(1))[0].letters[1]).toBe("a");
  [board] = typing("b", board, at(2));
  expect(board.wrong).toEqual([]);
});

test("revealing counts only letters that weren't right already", () => {
  let [board] = typing("ax", emptyBoard(), at(1));
  board = reveal(puzzle, board, [0, 1, 2, 3]);
  expect(board.letters.slice(0, 5)).toEqual(["", "a", "b", "c", ""]);
  expect(board.shown).toEqual([2, 3]);
  board = reveal(puzzle, board, [1, 2, 3]);
  expect(board.shown).toEqual([2, 3]);
});

test("the arrows go round all the clues, and arrow keys turn first", () => {
  const board = emptyBoard();
  let place = at(1);
  for (let i = 0; i < 10; i++) place = beside(puzzle, board, place, 1);
  expect(place).toEqual(at(1));
  expect(beside(puzzle, board, at(1), -1)).toEqual(at(5, "down"));
  expect(step(puzzle, at(6), "ArrowDown")).toEqual(at(6, "down"));
  expect(step(puzzle, at(6, "down"), "ArrowDown")).toEqual(at(11, "down"));
  expect(step(puzzle, at(1), "ArrowLeft")).toEqual(at(1));
});

test("the clock reads like a clock", () => {
  expect([5, 65, 3600].map(clock)).toEqual(["0:05", "1:05", "60:00"]);
});
