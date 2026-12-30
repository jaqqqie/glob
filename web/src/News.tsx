import { type Day, weekday } from "../../shared/dates.ts";
import type { Region } from "../../shared/edition.ts";
import { Group, groupId, Section } from "./Section.tsx";
import { Stories, WriterNote } from "./Story.tsx";

/** Outlets that didn't answer, and since when. */
export function Missing({ missing }: { missing: Region["missing"] }) {
  if (missing.length === 0) return null;
  const names = missing.map(({ source, from }) =>
    from ? `${source} (last heard ${weekday(from)})` : source,
  );
  return (
    <p className="missing">No answer this morning from {names.join(", ")}.</p>
  );
}

type Props = { regions: Region[]; date: Day; today: Day };

export function News({ regions, date, today }: Props) {
  return (
    <Section
      id="news"
      name="News"
      paper
      beside={(current) => (
        <nav className="chips" aria-label="News regions">
          {regions.map(({ name }) => (
            <a
              key={name}
              href={`#${groupId("news", name)}`}
              aria-current={name === current ? "true" : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
      )}
    >
      <WriterNote regions={regions} />
      {date !== today && (
        <p className="old-news">
          <b>These stories are from {weekday(date)}.</b>
          <br />
          Today’s haven’t arrived yet.
        </p>
      )}
      {regions.map(({ name, stories, missing }) => (
        <Group key={name} section="news" name={name}>
          <Stories stories={stories} />
          <Missing missing={missing} />
        </Group>
      ))}
    </Section>
  );
}
