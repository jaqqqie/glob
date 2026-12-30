import type { Day } from "../../../shared/dates.ts";
import { daily, dailyRandom, shuffle } from "./daily.ts";

/** Stitches are numbered row by row. */
export const SIZE = 5;
export const STITCHES = SIZE * SIZE;

/** A thread is its stitches in order; which end comes first means nothing. */
export type Thread = number[];
/** Two neighbouring stitches the thread runs between, the lower one first. */
export type Link = [number, number];
export type Tug = [number, number];

export const stitchName = (stitch: number) =>
  `${"ABCDE"[stitch % SIZE]}${Math.floor(stitch / SIZE) + 1}`;

export const touching = (a: number, b: number) =>
  Math.abs((a % SIZE) - (b % SIZE)) +
    Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE)) ===
  1;

const ALL = Array.from({ length: STITCHES }, (_, i) => i);

let threads: Thread[] | undefined;

/** Every way one thread can run through all the stitches: 4,324 of them. */
export function allThreads(): Thread[] {
  if (threads) return threads;
  const found: Thread[] = [];
  const beside = ALL.map((a) => ALL.filter((b) => touching(a, b)));
  const path: number[] = [];
  const used = new Set<number>();
  const step = (stitch: number) => {
    path.push(stitch);
    used.add(stitch);
    if (path.length === STITCHES) {
      // Each is found from both ends; keep one.
      if ((path[0] as number) < stitch) found.push([...path]);
    } else {
      for (const next of beside[stitch] ?? []) if (!used.has(next)) step(next);
    }
    path.pop();
    used.delete(stitch);
  };
  for (const stitch of ALL) step(stitch);
  threads = shuffle(found, dailyRandom("2026-12-29", 5));
  return threads;
}

export const threadFor = (day: Day) => daily(allThreads(), day);

/** Steps along the thread from one stitch to the other. */
export const between = (thread: Thread, [a, b]: Tug) =>
  Math.abs(thread.indexOf(a) - thread.indexOf(b));

export const sameTug = ([a, b]: Tug, [c, d]: Tug) =>
  (a === c && b === d) || (a === d && b === c);

const linkOf = (a: number, b: number): Link => (a < b ? [a, b] : [b, a]);

export const linksOf = (thread: Thread): Link[] =>
  thread.slice(1).map((stitch, i) => linkOf(thread[i] as number, stitch));

/** The loose pieces of thread that a drawing makes, each in order. */
export function pieces(links: Link[]): Thread[] {
  const next = new Map<number, number[]>();
  for (const [a, b] of links) {
    next.set(a, [...(next.get(a) ?? []), b]);
    next.set(b, [...(next.get(b) ?? []), a]);
  }
  const seen = new Set<number>();
  const found: Thread[] = [];
  for (const [start, beside] of next) {
    if (beside.length !== 1 || seen.has(start)) continue;
    const piece: Thread = [];
    let at: number | undefined = start;
    while (at !== undefined) {
      piece.push(at);
      seen.add(at);
      at = next.get(at)?.find((stitch) => !seen.has(stitch));
    }
    found.push(piece);
  }
  return found;
}

/**
 * The drawing after the finger goes from one stitch to the next: a new link, or an old one taken away. Null when a
 * thread can't run that way, because it would branch or close into a loop.
 */
export function draw(links: Link[], from: number, to: number): Link[] | null {
  const link = linkOf(from, to);
  const rest = links.filter((each) => !sameTug(each, link));
  if (rest.length < links.length) return rest;
  if (!touching(from, to)) return null;
  const ends = (stitch: number) =>
    links.filter((each) => each.includes(stitch)).length;
  if (ends(from) > 1 || ends(to) > 1) return null;
  const loop = pieces(links).some((p) => p.includes(from) && p.includes(to));
  return loop ? null : [...links, link];
}

/** A spot on the patch, in stitches from its top left corner. */
export type Place = [x: number, y: number];

const stitchAt = ([x, y]: Place) =>
  x >= 0 && y >= 0 && x < SIZE && y < SIZE
    ? Math.floor(y) * SIZE + Math.floor(x)
    : null;

/**
 * The stitches a finger goes through between two places, after the one it was on. A quick finger is only seen now and
 * then, so the way between is filled in. Only the middle of a stitch counts, or a slanting move would catch its
 * neighbours; a cut corner still goes round by the stitch it cut.
 */
export function follow(at: number, from: Place, to: Place): number[] {
  const path: number[] = [];
  const parts = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) * 12);
  let last = at;
  let brushed: number | null = null;
  for (let i = 1; i <= parts; i++) {
    const x = from[0] + ((to[0] - from[0]) * i) / parts;
    const y = from[1] + ((to[1] - from[1]) * i) / parts;
    const stitch = stitchAt([x, y]);
    if (stitch === null || stitch === last) continue;
    if (Math.max(Math.abs((x % 1) - 0.5), Math.abs((y % 1) - 0.5)) > 0.36) {
      if (touching(last, stitch)) brushed = stitch;
      continue;
    }
    if (
      brushed !== null &&
      !touching(last, stitch) &&
      touching(brushed, stitch)
    ) {
      path.push(brushed);
    }
    path.push(stitch);
    last = stitch;
    brushed = null;
  }
  return path;
}

export const isWhole = (links: Link[]) => links.length === STITCHES - 1;

/** Whether a drawing agrees with a clue. Null while its two stitches aren't joined up. */
export function agrees(links: Link[], tug: Tug, steps: number): boolean | null {
  const piece = pieces(links).find((p) => tug.every((s) => p.includes(s)));
  return piece ? between(piece, tug) === steps : null;
}

export const isThread = (links: Link[], thread: Thread) =>
  isWhole(links) &&
  linksOf(thread).every((link) => links.some((each) => sameTug(each, link)));

export const TUGS = 10;
export const PAR = 6;

/** "2 under par", as in golf. */
export function againstPar(tugs: number) {
  if (tugs === PAR) return "par";
  return `${Math.abs(tugs - PAR)} ${tugs < PAR ? "under" : "over"} par`;
}
