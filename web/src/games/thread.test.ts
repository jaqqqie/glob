import { expect, test } from "vitest";
import {
  againstPar,
  agrees,
  allThreads,
  between,
  draw,
  follow,
  isThread,
  type Link,
  linksOf,
  pieces,
  STITCHES,
  threadFor,
  touching,
} from "./thread.ts";

const drawn = (...path: number[]) =>
  path
    .slice(1)
    .reduce<Link[]>(
      (links, stitch, i) => draw(links, path[i] as number, stitch) ?? links,
      [],
    );

test("every thread runs through all stitches once, and none is listed twice", () => {
  const threads = allThreads();
  expect(threads).toHaveLength(4324);
  for (const thread of threads) {
    expect(new Set(thread).size).toBe(STITCHES);
    expect(
      thread.every((s, i) => i === 0 || touching(s, thread[i - 1] as number)),
    ).toBe(true);
  }
  const keys = threads.map((thread) =>
    linksOf(thread).map(String).toSorted().join(" "),
  );
  expect(new Set(keys).size).toBe(threads.length);
});

test("a day always has the same thread, and the next day another", () => {
  expect(threadFor("2027-01-05")).toEqual(threadFor("2027-01-05"));
  expect(threadFor("2027-01-05")).not.toEqual(threadFor("2027-01-06"));
});

test("a drawing can't branch, close into a loop, or jump", () => {
  const corner = drawn(0, 1, 6);
  expect(corner).toHaveLength(2);
  expect(draw(corner, 1, 2)).toBeNull();
  expect(draw(drawn(0, 1, 6, 5), 5, 0)).toBeNull();
  expect(draw([], 4, 5)).toBeNull();
  expect(draw([], 0, 6)).toBeNull();
  // Back over a link takes it away, from either side.
  expect(draw(corner, 6, 1)).toEqual([[0, 1]]);
});

test("a clue is judged only once its two stitches are joined up", () => {
  const links = [...drawn(0, 1, 2), ...drawn(10, 11)];
  expect(pieces(links)).toHaveLength(2);
  expect(agrees(links, [2, 0], 2)).toBe(true);
  expect(agrees(links, [0, 2], 6)).toBe(false);
  expect(agrees(links, [0, 11], 3)).toBeNull();
});

test("a quick finger still goes through every stitch on its way", () => {
  // One jump along a whole row, then one that ends off the patch.
  expect(follow(0, [0.5, 0.5], [4.5, 0.5])).toEqual([1, 2, 3, 4]);
  expect(follow(3, [3.5, 0.5], [6, 0.5])).toEqual([4]);
  // Cutting a corner goes round by the stitch it cut.
  expect(follow(0, [0.6, 0.4], [1.6, 1.4])).toEqual([1, 6]);
  // Brushing a neighbour without reaching its middle draws nothing.
  expect(follow(0, [0.5, 0.5], [1.05, 0.5])).toEqual([]);
});

test("only the hidden thread wins, whichever way it was drawn", () => {
  const thread = threadFor("2027-01-05");
  const backwards = drawn(...thread.toReversed());
  expect(isThread(backwards, thread)).toBe(true);
  expect(isThread(backwards.slice(1), thread)).toBe(false);
  expect(isThread(backwards, threadFor("2027-01-06"))).toBe(false);
  const ends: [number, number] = [thread[0] as number, thread[24] as number];
  expect(between(thread, ends)).toBe(24);
});

test("scores read like golf", () => {
  expect([4, 6, 9].map(againstPar)).toEqual([
    "2 under par",
    "par",
    "3 over par",
  ]);
});
