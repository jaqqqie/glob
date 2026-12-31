import type { Day } from "../../shared/dates.ts";
import type { ItemGroup, Region } from "../../shared/edition.ts";
import { ItemLink } from "./items.tsx";
import { Missing } from "./News.tsx";
import { Group, Section } from "./Section.tsx";
import { StaleNote } from "./StaleNote.tsx";
import { Stories, WriterNote } from "./Story.tsx";

type Props = { top: Region | undefined; groups: ItemGroup[]; today: Day };

export function Tech({ top, groups, today }: Props) {
  return (
    <Section id="tech" name="Tech" paper>
      {top && (
        <>
          <WriterNote regions={[top]} />
          <Group section="tech" name={top.name}>
            <Stories stories={top.stories} leanings={false} />
            <Missing missing={top.missing} />
          </Group>
        </>
      )}
      {groups.map(({ name, items, stale }) => (
        <Group key={name} section="tech" name={name}>
          <div className="ruled">
            {stale.map((each) => (
              <StaleNote key={each.source} stale={each} today={today} />
            ))}
            {items.map((item) => (
              <ItemLink key={item.url + item.text} item={item} />
            ))}
            {items.length === 0 && <p className="empty">Nothing new today.</p>}
          </div>
        </Group>
      ))}
    </Section>
  );
}
