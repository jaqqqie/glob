import { type Day, daysBetween } from "../../../shared/dates.ts";

const FIRST: Day = "2026-12-29";

/** Today's entry from a list that starts over at its end. */
export function daily<T>(list: T[], day: Day): T {
  const index = daysBetween(FIRST, day) % list.length;
  return list.at(index) as T;
}

/** The same "random" numbers for the same day, on any device (mulberry32). */
export function dailyRandom(day: Day, salt: number): () => number {
  let state = (daysBetween(FIRST, day) + 1000) * 7919 + salt;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j] as T, mixed[i] as T];
  }
  return mixed;
}
