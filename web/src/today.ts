import { type Day, dayIn, daysBetween } from "../../shared/dates.ts";
import type { Page, Result } from "../../shared/edition.ts";

export type Saved = { page: Page; at: number };

/** Whether the phone's date is still the one it was when the page was fetched. */
export const isCurrent = ({ at }: Saved, now: Date) =>
  dayIn(new Date(at)) === dayIn(now);

/** The streak once the server gets results it doesn't have yet, as it stands today. */
function streakWith(page: Page, unsent: Result[], today: Day) {
  let { streak, lastPlayed } = page;
  for (const day of [...new Set(unsent.map((each) => each.day))].sort()) {
    if (lastPlayed && day <= lastPlayed) continue;
    streak = lastPlayed && daysBetween(lastPlayed, day) === 1 ? streak + 1 : 1;
    lastPlayed = day;
  }
  return lastPlayed && daysBetween(lastPlayed, today) <= 1 ? streak : 0;
}

/**
 * The saved page as it should look now. The server says which day it is, until the phone's date moves on; then
 * the phone does, so an old page never brings back an old puzzle.
 */
export function pageNow(saved: Saved, unsent: Result[], now: Date): Page {
  const { page } = saved;
  const today = isCurrent(saved, now) ? page.today : dayIn(now);
  const known = page.results.filter((result) => result.day === today);
  const extra = unsent.filter(
    (result) =>
      result.day === today && !known.some((each) => each.game === result.game),
  );
  return {
    ...page,
    today,
    streak: streakWith(page, unsent, today),
    results: [...known, ...extra],
  };
}
