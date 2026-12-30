import type { Day } from "../../../shared/dates.ts";
import { type ClumpsPuzzle, PUZZLES } from "./clumps-puzzles.ts";
import { COUNTRIES } from "./countries.ts";
import { daily, dailyRandom, shuffle } from "./daily.ts";
import { EVENTS } from "./events.ts";
import { ANSWERS } from "./words.ts";

// ---------- Clumps ----------

export type Clump = { title: string; words: string[] };

export const readPuzzle = (puzzle: ClumpsPuzzle): Clump[] =>
  puzzle.map(([title, words]) => ({ title, words: words.split(" ") }));

export function clumpsFor(day: Day) {
  const clumps = readPuzzle(daily(PUZZLES, day));
  const words = shuffle(
    clumps.flatMap((clump) => clump.words),
    dailyRandom(day, 1),
  );
  return { clumps, words };
}

/** The clump a guess hits, or how many of its words belong together. */
export function checkClump(clumps: Clump[], guess: string[]) {
  const together = clumps.map(
    (clump) => guess.filter((word) => clump.words.includes(word)).length,
  );
  const most = Math.max(...together);
  return { hit: most === 4 ? clumps[together.indexOf(4)] : undefined, most };
}

// ---------- Five ----------

export const fiveFor = (day: Day) => daily(ANSWERS, day);

export type Mark = "hit" | "near" | "miss";

/** A letter is "near" only as often as the answer still has it to give. */
export function markGuess(guess: string, answer: string): Mark[] {
  const left = [...answer].filter((letter, i) => guess[i] !== letter);
  return [...guess].map((letter, i) => {
    if (answer[i] === letter) return "hit";
    const at = left.indexOf(letter);
    if (at < 0) return "miss";
    left.splice(at, 1);
    return "near";
  });
}

// ---------- Where on Glob ----------

export type Country = { name: string; at: [number, number]; search: string };

/** Lower case and without accents, so "cote" finds "Côte". */
export const simple = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const ALL_COUNTRIES = COUNTRIES.map(
  ([name, latitude, longitude, answer, also = ""]) => ({
    name,
    at: [latitude, longitude] as [number, number],
    search: simple(`${name} ${also}`),
    answer: answer === 1,
  }),
);

const ANSWER_COUNTRIES = shuffle(
  ALL_COUNTRIES.filter((country) => country.answer),
  dailyRandom("2026-12-29", 2),
);

export const countryFor = (day: Day): Country => daily(ANSWER_COUNTRIES, day);

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Miles between the middles of two countries, and the way to set off, in degrees from north. */
export function wayTo(from: Country, to: Country) {
  const [lat1, lon1] = from.at.map(rad) as [number, number];
  const [lat2, lon2] = to.at.map(rad) as [number, number];
  const dLon = lon2 - lon1;
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const angle = Math.atan2(
    Math.sin(dLon) * Math.cos(lat2),
    Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon),
  );
  return {
    miles: Math.round(2 * 3959 * Math.asin(Math.min(1, Math.sqrt(h)))),
    degrees: ((angle * 180) / Math.PI + 360) % 360,
  };
}

/** 100 is the same place, 0 the other side of the world. Only the answer itself is 100. */
export const closeness = (miles: number) =>
  Math.min(99, Math.max(0, Math.round((1 - miles / 12_440) * 100)));

const WAYS = [
  "north",
  "northeast",
  "east",
  "southeast",
  "south",
  "southwest",
  "west",
  "northwest",
];
export const wayName = (degrees: number) =>
  WAYS[Math.round(degrees / 45) % 8] as string;

// ---------- Before or After ----------

export type Event = { year: number; text: string };

/** Five events from five stretches of the list, so they are never all from one era. */
export function eventsFor(day: Day): Event[] {
  const random = dailyRandom(day, 3);
  const stretch = Math.floor(EVENTS.length / 5);
  const picked = [0, 1, 2, 3, 4].map((i): Event => {
    const at = i * stretch + Math.floor(random() * stretch);
    const [year, text] = EVENTS[at] as [number, string];
    return { year, text };
  });
  const mixed = shuffle(picked, random);
  // Starting in the right order would give the game away.
  return isInOrder(mixed) ? mixed.toReversed() : mixed;
}

export const isInOrder = (events: Event[]) =>
  events.every(
    (event, i) => i === 0 || event.year > (events[i - 1]?.year ?? 0),
  );

/**
 * The list with one item moved, and those between shifted along. Fixed places keep what they have. The same list
 * when nothing moves.
 */
export function moveAmong<T>(
  list: T[],
  fixed: number[],
  from: number,
  to: number,
): T[] {
  if (from === to || fixed.includes(from) || fixed.includes(to)) return list;
  const free = [...list.keys()].filter((i) => !fixed.includes(i));
  const loose = free.map((i) => list[i] as T);
  const [item] = loose.splice(free.indexOf(from), 1);
  loose.splice(free.indexOf(to), 0, item as T);
  const next = [...list];
  free.forEach((place, i) => {
    next[place] = loose[i] as T;
  });
  return next;
}

// ---------- Mini sudoku ----------

/** 36 cells, row by row; 0 is empty. Boxes are three wide and two high. */
export type Grid = number[];

/** The other cells in the same row, column or box. */
export const PEERS = Array.from({ length: 36 }, (_, a) =>
  Array.from({ length: 36 }, (_, b) => b).filter((b) => {
    const [rowA, colA, rowB, colB] = [a / 6, a % 6, b / 6, b % 6].map(
      Math.floor,
    ) as [number, number, number, number];
    return (
      a !== b &&
      (rowA === rowB ||
        colA === colB ||
        (rowA >> 1 === rowB >> 1 && colA < 3 === colB < 3))
    );
  }),
);

/** Cells whose number is repeated in their row, column or box. */
export const clashes = (grid: Grid) =>
  grid.flatMap((value, cell) =>
    value && PEERS[cell]?.some((peer) => grid[peer] === value) ? [cell] : [],
  );

/**
 * Puts a number in a cell, or a note; 0 clears both. A number also takes itself off the notes it rules out. The same
 * board when nothing changes.
 */
export function setCell(
  board: { grid: Grid; notes: number[][] },
  cell: number,
  value: number,
  asNote: boolean,
) {
  const { grid, notes } = board;
  const mine = notes[cell] ?? [];
  if (asNote && value) {
    // A note under a number would not be seen.
    if (grid[cell]) return board;
    const next = mine.includes(value)
      ? mine.filter((n) => n !== value)
      : [...mine, value];
    return { grid, notes: notes.with(cell, next) };
  }
  if (grid[cell] === value && mine.length === 0) return board;
  return {
    grid: grid.with(cell, value),
    notes: notes.map((each, i) => {
      if (i === cell) return [];
      return value && PEERS[cell]?.includes(i)
        ? each.filter((n) => n !== value)
        : each;
    }),
  };
}

/** Solutions of a grid, stopping at `limit`. `order` sets which numbers are tried first. */
export function solve(
  grid: Grid,
  limit = 2,
  order = [1, 2, 3, 4, 5, 6],
): Grid[] {
  const work = [...grid];
  const found: Grid[] = [];
  const optionsFor = (cell: number) =>
    order.filter((n) => !PEERS[cell]?.some((peer) => work[peer] === n));
  const step = () => {
    // The emptiest choice first keeps this fast.
    let cell = -1;
    let options: number[] = [];
    for (let i = 0; i < 36; i++) {
      if (work[i]) continue;
      const mine = optionsFor(i);
      if (cell < 0 || mine.length < options.length) {
        cell = i;
        options = mine;
      }
    }
    if (cell < 0) {
      found.push([...work]);
      return;
    }
    for (const n of options) {
      work[cell] = n;
      step();
      if (found.length >= limit) break;
    }
    work[cell] = 0;
  };
  step();
  return found;
}

const GIVEN = 14;

/** Fills a grid, then empties cells for as long as one answer remains. */
export function sudokuFor(day: Day): { given: Grid; answer: Grid } {
  const random = dailyRandom(day, 4);
  const start: Grid = Array(36).fill(0);
  shuffle([1, 2, 3, 4, 5, 6], random).forEach((n, i) => {
    start[i] = n;
  });
  const [answer] = solve(start, 1, shuffle([1, 2, 3, 4, 5, 6], random));
  if (!answer) throw new Error("a first row can always be completed");
  const given = [...answer];
  let left = 36;
  for (const cell of shuffle([...given.keys()], random)) {
    if (left === GIVEN) break;
    const kept = given[cell] as number;
    given[cell] = 0;
    if (solve(given).length === 1) left--;
    else given[cell] = kept;
  }
  return { given, answer };
}
