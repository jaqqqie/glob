import type { Day } from "../../../shared/dates.ts";
import { CROSSWORDS, type CrosswordPuzzle } from "./crossword-puzzles.ts";
import { daily } from "./daily.ts";

export const SIZE = 5;

export type Way = "across" | "down";
export type Entry = { way: Way; number: number; cells: number[]; clue: string };
export type Crossword = {
  /** The answer, square by square; null where it is black. */
  answer: (string | null)[];
  /** The small number in a square's corner. */
  numbers: Map<number, number>;
  /** All across, then all down, each by number. */
  entries: Entry[];
};
/** Where the next letter goes, and which way typing runs. */
export type Place = { cell: number; way: Way };
export type Board = {
  /** One per square, empty when nothing is in it. */
  letters: string[];
  /** Checked and found wrong, until changed. */
  wrong: number[];
  /** Checked and found right, or given away. These can't be changed. */
  sure: number[];
  /** Given away. */
  shown: number[];
};

const ALL = Array.from({ length: SIZE * SIZE }, (_, i) => i);
const LINES = Array.from({ length: SIZE }, (_, i) => i);
const byNumber = (a: Entry, b: Entry) => a.number - b.number;

export function readCrossword([rows, across, down]: CrosswordPuzzle) {
  const answer = [...rows.replaceAll(" ", "")].map((letter) =>
    letter === "#" ? null : letter,
  );
  const open = (cells: number[]) => cells.filter((i) => answer[i]);
  const lines = {
    across: LINES.map((r) => open(LINES.map((c) => r * SIZE + c))),
    down: LINES.map((c) => open(LINES.map((r) => r * SIZE + c))),
  };
  const starts = [...lines.across, ...lines.down].map((cells) => cells[0]);
  const numbers = new Map(
    ALL.filter((i) => starts.includes(i)).map((cell, i) => [cell, i + 1]),
  );
  const entries = (way: Way, clues: string[]) =>
    lines[way]
      .map((cells, i): Entry => {
        const number = numbers.get(cells[0] ?? -1) ?? 0;
        return { way, number, cells, clue: clues[i] ?? "" };
      })
      .sort(byNumber);
  return {
    answer,
    numbers,
    entries: [...entries("across", across), ...entries("down", down)],
  } satisfies Crossword;
}

export const crosswordFor = (day: Day) => readCrossword(daily(CROSSWORDS, day));

export const emptyBoard = (): Board => ({
  letters: ALL.map(() => ""),
  wrong: [],
  sure: [],
  shown: [],
});

export const entryAt = ({ entries }: Crossword, { cell, way }: Place) =>
  entries.find((e) => e.way === way && e.cells.includes(cell)) as Entry;

export const isFull = ({ answer }: Crossword, { letters }: Board) =>
  answer.every((right, i) => right === null || letters[i]);

export const isSolved = ({ answer }: Crossword, { letters }: Board) =>
  answer.every((right, i) => right === null || letters[i] === right);

const blankIn = (entry: Entry, { letters }: Board) =>
  entry.cells.find((i) => !letters[i]);

/** The start of the next or previous clue: its first empty square, or its first square. */
export function beside(
  puzzle: Crossword,
  board: Board,
  place: Place,
  step: 1 | -1,
  /** Only clues with something left to fill in, if there are any. */
  unfilled = false,
): Place {
  const { entries } = puzzle;
  const at = entries.indexOf(entryAt(puzzle, place));
  const order = entries.map(
    (_, i) =>
      entries[
        (at + step * (i + 1) + entries.length * SIZE) % entries.length
      ] as Entry,
  );
  const next =
    (unfilled && order.find((e) => blankIn(e, board) !== undefined)) ||
    (order[0] as Entry);
  return { cell: blankIn(next, board) ?? next.cells[0] ?? 0, way: next.way };
}

/** Puts a letter in and moves on: past what is filled, then to the next clue with room. */
export function type(
  puzzle: Crossword,
  board: Board,
  place: Place,
  letter: string,
): [Board, Place] {
  const { cell } = place;
  const kept = board.sure.includes(cell);
  const next = kept
    ? board
    : {
        ...board,
        letters: board.letters.with(cell, letter),
        wrong: board.wrong.filter((i) => i !== cell),
      };
  const { cells } = entryAt(puzzle, place);
  const later = cells.slice(cells.indexOf(cell) + 1);
  // Typing over a letter means the ones after it may be wrong too.
  const to = board.letters[cell]
    ? later[0]
    : (later.find((i) => !next.letters[i]) ??
      cells.find((i) => !next.letters[i]));
  if (to !== undefined) return [next, { ...place, cell: to }];
  if (isFull(puzzle, next)) return [next, place];
  return [next, beside(puzzle, next, place, 1, true)];
}

/** Empties the square, or when it is empty already, the one before it. */
export function erase(
  puzzle: Crossword,
  board: Board,
  place: Place,
): [Board, Place] {
  let to = place;
  if (!board.letters[place.cell] || board.sure.includes(place.cell)) {
    const { entries } = puzzle;
    const entry = entryAt(puzzle, place);
    const before = entry.cells[entry.cells.indexOf(place.cell) - 1];
    const last = entries.at(entries.indexOf(entry) - 1) as Entry;
    to =
      before === undefined
        ? { way: last.way, cell: last.cells.at(-1) ?? 0 }
        : { ...place, cell: before };
  }
  if (board.sure.includes(to.cell)) return [board, to];
  return [
    {
      ...board,
      letters: board.letters.with(to.cell, ""),
      wrong: board.wrong.filter((i) => i !== to.cell),
    },
    to,
  ];
}

/** One step with an arrow key. The first press across the current word only turns. */
export function step(puzzle: Crossword, place: Place, key: string): Place {
  const way: Way = /Left|Right/.test(key) ? "across" : "down";
  if (way !== place.way) return { ...place, way };
  const { cells } = entryAt(puzzle, place);
  const by = /Left|Up/.test(key) ? -1 : 1;
  return { way, cell: cells[cells.indexOf(place.cell) + by] ?? place.cell };
}

/** Marks what is filled in as right or wrong. */
export function check(
  { answer }: Crossword,
  board: Board,
  cells: number[],
): Board {
  const filled = cells.filter((i) => board.letters[i]);
  const right = filled.filter((i) => board.letters[i] === answer[i]);
  const wrong = filled.filter((i) => board.letters[i] !== answer[i]);
  return {
    ...board,
    sure: [...new Set([...board.sure, ...right])],
    wrong: [...new Set([...board.wrong, ...wrong])],
  };
}

/** Fills in the answer. A letter that was right already doesn't count as given away. */
export function reveal(
  { answer }: Crossword,
  board: Board,
  cells: number[],
): Board {
  const open = cells.filter((i) => answer[i]);
  const given = open.filter((i) => board.letters[i] !== answer[i]);
  return {
    letters: board.letters.map((letter, i) =>
      open.includes(i) ? (answer[i] ?? "") : letter,
    ),
    wrong: board.wrong.filter((i) => !open.includes(i)),
    sure: [...new Set([...board.sure, ...open])],
    shown: [...board.shown, ...given],
  };
}

export const EVERY_CELL = ALL;

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
