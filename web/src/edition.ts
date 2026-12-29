import type { Day } from "./dates.ts";

/** One morning's page. A first draft: M1 fills it from storage and gives every item its link. */
export type Edition = {
  date: Day;
  mood: "smug" | "heat" | "drop";
  weather: { now: number; high: number; sky: string };
  streak: number;
  games: Game[];
  news: Region[];
  money: Money;
  tech: TechGroup[];
};

export type Game = {
  id: "clumps" | "five" | "where" | "order" | "sudoku";
  name: string;
  about: string;
  done: boolean;
};

export type Lean = "left" | "center" | "right";
/** `lean` is null when no published rating covers the outlet. */
export type Headline = { outlet: string; lean: Lean | null; text: string };
export type Story = { headlines: Headline[] };
export type Region = { name: string; stories: Story[] };

export type Money = {
  us: { name: string; change: number; close: string }[];
  usClosedOn: Day;
  vix: { now: number; before: number };
  world: { name: string; change: number; closedOn: Day }[];
  conditions: { name: string; value: string; about: string }[];
  /** `source` is null while the roadmap still has to find one. */
  upcoming: { name: string; about: string; on: Day; source: string | null }[];
  headlines: Item[];
};

export type Item = { text: string; source: string; detail?: string };
export type TechGroup = {
  name: string;
  items: Item[];
  stale?: { what: string; from: Day; reason: string };
};

export const nextGame = (games: Game[]) => games.find((game) => !game.done);

const LEANS: Lean[] = ["left", "center", "right"];
const place = (lean: Lean | null) => (lean ? LEANS.indexOf(lean) : 3);

/** Left to right, then outlets without a rating. */
export const bySpread = (headlines: Headline[]) =>
  headlines.toSorted((a, b) => place(a.lean) - place(b.lean));

/** The label for a story only one side carries, or null when there is nothing to point out. */
export function oneSided({ headlines }: Story): string | null {
  const [first, ...others] = headlines;
  if (!first) return null;
  if (first.lean === null) {
    return others.length === 0 ? `Only ${first.outlet} has this` : null;
  }
  // An unrated outlet beside a left one means "only left-leaning" can't be claimed.
  if (first.lean === "center" || others.some((h) => h.lean !== first.lean)) {
    return null;
  }
  return `Only ${first.lean}-leaning outlets have this`;
}
