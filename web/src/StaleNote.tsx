import type { ReactNode } from "react";
import { type Day, daysBetween, weekday } from "../../shared/dates.ts";
import type { Stale } from "../../shared/edition.ts";
import { Glob } from "./Glob.tsx";

export function OldNote({ title, text }: { title: string; text: ReactNode }) {
  return (
    <div className="stale">
      <Glob mood="puzzled" width={54} />
      <span>
        <b>{title}</b>
        <br />
        {text}
      </span>
    </div>
  );
}

/** Says which source didn't answer, and how old what it left behind is. */
export function StaleNote({ stale, today }: { stale: Stale; today: Day }) {
  const { source, from } = stale;
  const age = from ? daysBetween(from, today) : 0;
  const title =
    from && age > 0
      ? `${source} is from ${weekday(from)}, ${age} ${age === 1 ? "day" : "days"} old`
      : `${source} is missing or out of date`;
  return <OldNote title={title} text="It didn’t answer this morning." />;
}
