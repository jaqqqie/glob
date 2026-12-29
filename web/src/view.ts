import type { Edition } from "./edition.ts";

const DAYS = ["smug", "heat", "drop"] as const;
const STATES = ["edition", "loading", "not-ready", "offline"] as const;

export type View = {
  day: Edition["mood"];
  state: (typeof STATES)[number];
};

/** Until there is real data, the address picks what to show: /?day=heat, /?state=offline. */
export function viewFrom(search: string): View {
  const params = new URLSearchParams(search);
  return {
    day: DAYS.find((day) => day === params.get("day")) ?? "smug",
    state: STATES.find((state) => state === params.get("state")) ?? "edition",
  };
}
