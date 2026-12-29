import { daysBetween } from "../../shared/dates.ts";
import type { Page } from "../../shared/edition.ts";

const MOODS = ["smug", "heat", "drop"] as const;
const STATES = ["loading", "not-ready", "offline"] as const;

export type Mood = (typeof MOODS)[number];
export type WaitingState = (typeof STATES)[number];

/** For checking the look without real data: /?day=heat shows sample content, /?state=offline a screen. */
export function sampleFrom(
  search: string,
): { day: Mood } | { state: WaitingState } | null {
  const params = new URLSearchParams(search);
  const state = STATES.find((each) => each === params.get("state"));
  if (state) return { state };
  const day = MOODS.find((each) => each === params.get("day"));
  return day ? { day } : null;
}

/** How Glob takes the day. A bad day for markets beats the heat, which lasts all summer in Texas. */
export function moodFor({ money, weather, today }: Page): Mood {
  const [first] = money.us;
  // Long enough for a weekend with a holiday, not for a price that stopped coming.
  const recent = first && daysBetween(first.day, today) <= 4;
  if (recent && first.change <= -1.5) return "drop";
  if ((weather?.high ?? 0) >= 100) return "heat";
  return "smug";
}
