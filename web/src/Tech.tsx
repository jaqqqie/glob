import { type Day, daysBetween, weekday } from "./dates.ts";
import type { TechGroup } from "./edition.ts";
import { Glob } from "./Glob.tsx";
import { ItemLink } from "./items.tsx";
import { Group, Section } from "./Section.tsx";

type StaleProps = { stale: NonNullable<TechGroup["stale"]>; today: Day };

function StaleNote({ stale, today }: StaleProps) {
  const age = daysBetween(stale.from, today);
  return (
    <div className="stale">
      <Glob mood="puzzled" width={54} />
      <span>
        <b>
          {weekday(stale.from)}’s {stale.what}, {age}{" "}
          {age === 1 ? "day" : "days"} old
        </b>
        <br />
        {stale.reason}
      </span>
    </div>
  );
}

export function Tech({ groups, today }: { groups: TechGroup[]; today: Day }) {
  return (
    <Section id="tech" name="Tech">
      {groups.map(({ name, items, stale }) => (
        <Group key={name} section="tech" name={name}>
          <div className="card ruled">
            {stale && <StaleNote stale={stale} today={today} />}
            {items.map((item) => (
              <ItemLink key={item.text} item={item} />
            ))}
          </div>
        </Group>
      ))}
    </Section>
  );
}
