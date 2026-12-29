import { type Day, dayIn } from "../shared/dates.ts";
import type { Money } from "../shared/edition.ts";

// Entered by hand on 2026-12-28. Jobs, inflation and GDP: the White House schedule of Principal Federal
// Economic Indicators for 2027 (jobs and inflation also match bls.gov). Fed: federalreserve.gov, the second
// day of each meeting, when the decision comes out. Add 2028 when those are published, around October 2027.
const KINDS = [
  {
    name: "Jobs report",
    about: "How many people were hired",
    url: "https://www.bls.gov/schedule/news_release/empsit.htm",
    days: "01-08 02-05 03-05 04-02 05-07 06-04 07-02 08-06 09-03 10-08 11-05 12-03",
  },
  {
    name: "Inflation",
    about: "How fast prices are rising",
    url: "https://www.bls.gov/schedule/news_release/cpi.htm",
    days: "01-13 02-11 03-10 04-13 05-12 06-10 07-14 08-11 09-14 10-14 11-10 12-10",
  },
  {
    name: "Fed meeting",
    about: "Interest rate decision",
    url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
    days: "01-27 03-17 04-28 06-09 07-28 09-15 10-27 11-17",
  },
  {
    name: "GDP",
    about: "How much the economy grew",
    url: "https://www.bea.gov/news/schedule",
    days: "01-28 02-25 03-31 04-29 05-27 06-25 07-29 08-25 09-30 10-28 11-24 12-22",
  },
];

/** The next date of each kind, soonest first. */
export function upcoming(now: number): Money["upcoming"] {
  const today: Day = dayIn(new Date(now));
  return KINDS.flatMap(({ name, about, url, days }) => {
    const on = days
      .split(" ")
      .map((day) => `2027-${day}`)
      .find((day) => day >= today);
    return on ? [{ name, about, url, on }] : [];
  }).toSorted((a, b) => a.on.localeCompare(b.on));
}
