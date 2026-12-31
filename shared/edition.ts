import type { Day } from "./dates.ts";

// What the server stores and the page shows.

export type Rating = "left" | "lean-left" | "center" | "lean-right" | "right";

/** `rating` is null when no published rating covers the outlet. */
export type Headline = {
  outlet: string;
  rating: Rating | null;
  text: string;
  url: string;
};
/** What Claude wrote about a story, from its headlines and blurbs. */
export type Written = {
  headline: string;
  synopsis: string;
  /** How the outlets' accounts conflict, if they do. */
  differ: string | null;
};
export type Story = { headlines: Headline[]; written?: Written };
export type Region = {
  name: string;
  stories: Story[];
  /** Outlets that didn't answer when the edition was made. */
  missing: Stale[];
};

export type Item = {
  text: string;
  source: string;
  url: string;
  detail?: string;
};
/** A source that didn't answer; `from` is the day its items were last fetched. */
export type Stale = { source: string; from: Day | null };
export type ItemGroup = { name: string; items: Item[]; stale: Stale[] };

/** One morning's reading. Its stories are chosen once; only missing synopses can be added later. */
export type Edition = {
  date: Day;
  news: Region[];
  tech: ItemGroup[];
  /** Missing from editions made before 2026-12-31. */
  business?: Region;
  /** Missing from editions made before 2027. Those have all their tech in `tech`. */
  techStories?: Region;
};

export type Weather = {
  now: number | null;
  /** Today's, or null when only an earlier day's is known. */
  high: number | null;
  sky: string;
  /** When it was measured, if that is hours ago. */
  oldSince: string | null;
};

/** `old` means the latest fetch didn't get this one; `day` says when it is from. */
export type Quote = {
  name: string;
  value: string;
  /** Percent since the close before. */
  change: number;
  day: Day;
  /** Whether that market was still trading at the time of the price. */
  open: boolean;
  old: boolean;
  url: string;
};
export type Money = {
  us: Quote[];
  vix: {
    now: number;
    before: number;
    day: Day;
    old: boolean;
    url: string;
  } | null;
  world: Quote[];
  conditions: {
    name: string;
    value: string;
    about: string;
    day: Day;
    old: boolean;
    url: string;
  }[];
  /** When prices were last fetched, if the latest try failed or they are old. */
  staleSince: string | null;
  upcoming: { name: string; about: string; on: Day; url: string }[];
};

export type GameId =
  "clumps" | "five" | "crossword" | "where" | "order" | "sudoku" | "snag";
export type Result = { game: GameId; day: Day; won: boolean; detail: string };

/** Everything `GET /api/page` returns. */
export type Page = {
  today: Day;
  edition: Edition | null;
  weather: Weather | null;
  money: Money;
  streak: number;
  /** The last day with a finished game, for keeping the streak right without a connection. */
  lastPlayed: Day | null;
  results: Result[];
  /** Prices are being fetched right now; ask again in a few seconds. */
  refreshing: boolean;
};

export const side = (rating: Rating) =>
  rating === "center" ? "center" : rating.endsWith("left") ? "left" : "right";

const ORDER: Rating[] = ["left", "lean-left", "center", "lean-right", "right"];
const place = (rating: Rating | null) =>
  rating ? ORDER.indexOf(rating) : ORDER.length;

/** Left to right, then outlets without a rating. */
export const bySpread = (headlines: Headline[]) =>
  headlines.toSorted((a, b) => place(a.rating) - place(b.rating));

/** Where a story's outlets lean: "2 on the left, 1 center". Says so when they are all on one side. */
export function spread(headlines: Headline[]): string {
  const count = { left: 0, center: 0, right: 0, unrated: 0 };
  for (const { rating } of headlines)
    count[rating ? side(rating) : "unrated"]++;
  const all = headlines.length;
  if (count.left === all) return "all on the left";
  if (count.right === all) return "all on the right";
  return [
    count.left && `${count.left} on the left`,
    count.center && `${count.center} center`,
    count.right && `${count.right} on the right`,
    count.unrated && `${count.unrated} not rated`,
  ]
    .filter(Boolean)
    .join(", ");
}

/** The outlet whose own headline stands in when nothing was written: one in the center, if there is one. */
export const standIn = (headlines: Headline[]) =>
  headlines.find((headline) => headline.rating === "center") ?? headlines[0];
