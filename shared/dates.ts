/** Dates are plain "YYYY-MM-DD" days, read as UTC so the phone's time zone can't shift them. */
export type Day = string;

const DAY_MS = 86_400_000;

const toDate = (day: Day) => new Date(`${day}T00:00:00Z`);

/** Moves by weekdays, skipping Saturday and Sunday. It does not know market holidays. */
export function addWeekdays(day: Day, count: number): Day {
  const date = toDate(day);
  const step = Math.sign(count);
  let left = Math.abs(count);
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + step);
    if (date.getUTCDay() % 6 !== 0) left--;
  }
  return date.toISOString().slice(0, 10);
}

export const daysBetween = (from: Day, to: Day) =>
  (toDate(to).getTime() - toDate(from).getTime()) / DAY_MS;

const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: "UTC",
  });
  return (day: Day) => format.format(toDate(day));
};

export const weekday = formatter({ weekday: "long" });
export const monthDay = formatter({ month: "long", day: "numeric" });
export const shortDay = formatter({ month: "short", day: "numeric" });

/** The day it is at `time` in a time zone; by default the server's or phone's own. */
export const dayIn = (time: Date, timeZone?: string): Day =>
  // Sweden writes dates as YYYY-MM-DD.
  new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(time);
