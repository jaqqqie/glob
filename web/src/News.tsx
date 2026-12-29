import { weekday } from "../../shared/dates.ts";
import {
  bySpread,
  type Headline,
  oneSided,
  type Rating,
  type Region,
  type Story,
} from "../../shared/edition.ts";
import { Arrow, RatingMark } from "./icons.tsx";
import { SourceLink } from "./items.tsx";
import { Group, groupId, Section } from "./Section.tsx";

const RATING_NAMES: Record<Rating, string> = {
  left: "Left",
  "lean-left": "Leans left",
  center: "Center",
  "lean-right": "Leans right",
  right: "Right",
};

function HeadlineLink({ headline }: { headline: Headline }) {
  const { outlet, rating, text, url } = headline;
  return (
    <SourceLink source={outlet} url={url}>
      <span className="headline">{text}</span>
      <span className="leaning">
        {rating && <RatingMark rating={rating} />}
        <b>{rating ? RATING_NAMES[rating] : "Not rated"}</b>
        {outlet}
        <Arrow />
      </span>
    </SourceLink>
  );
}

function StoryCard({ story }: { story: Story }) {
  const label = oneSided(story);
  return (
    <article className="card">
      {label && <p className="one-sided">{label}</p>}
      {bySpread(story.headlines).map((headline) => (
        <HeadlineLink key={headline.outlet} headline={headline} />
      ))}
    </article>
  );
}

export function News({ regions }: { regions: Region[] }) {
  return (
    <Section
      id="news"
      name="News"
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
      {regions.map(({ name, stories, missing }) => (
        <Group
          key={name}
          section="news"
          name={name}
          count={`${stories.length} stories`}
        >
          {stories.map((story) => (
            <StoryCard key={story.headlines[0]?.text} story={story} />
          ))}
          {stories.length === 0 && (
            <p className="card">No stories this morning.</p>
          )}
          {missing.length > 0 && (
            <p className="missing">
              No answer this morning from{" "}
              {missing
                .map(({ source, from }) =>
                  from ? `${source} (last heard ${weekday(from)})` : source,
                )
                .join(", ")}
              .
            </p>
          )}
        </Group>
      ))}
    </Section>
  );
}
