import type { Day } from "../../shared/dates.ts";
import type { ItemGroup } from "../../shared/edition.ts";
import { ItemLink } from "./items.tsx";
import { Group, Section } from "./Section.tsx";
import { StaleNote } from "./StaleNote.tsx";

export function Tech({ groups, today }: { groups: ItemGroup[]; today: Day }) {
  return (
    <Section id="tech" name="Tech">
      {groups.map(({ name, items, stale }) => (
        <Group key={name} section="tech" name={name}>
          <div className="card ruled">
            {stale.map((each) => (
              <StaleNote key={each.source} stale={each} today={today} />
            ))}
            {items.map((item) => (
              <ItemLink key={item.url + item.text} item={item} />
            ))}
            {items.length === 0 && <p>Nothing new today.</p>}
          </div>
        </Group>
      ))}
    </Section>
  );
}
