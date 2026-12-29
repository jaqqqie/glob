import {
  bySpread,
  type Headline,
  type Lean,
  oneSided,
  type Region,
  type Story,
} from "./edition.ts";
import { Arrow, LeanMark } from "./icons.tsx";
import { SourceLink } from "./items.tsx";
import { Group, groupId, Section } from "./Section.tsx";

const LEAN_NAMES: Record<Lean, string> = {
  left: "Leans left",
  center: "Center",
  right: "Leans right",
};

function HeadlineLink({ headline }: { headline: Headline }) {
  const { outlet, lean, text } = headline;
  return (
    <SourceLink source={outlet}>
      <span className="headline">{text}</span>
      <span className="leaning">
        {lean && <LeanMark lean={lean} />}
        <b>{lean ? LEAN_NAMES[lean] : "Not rated"}</b>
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
      {regions.map(({ name, stories }) => (
        <Group
          key={name}
          section="news"
          name={name}
          count={`${stories.length} stories`}
        >
          {stories.map((story) => (
            <StoryCard key={story.headlines[0]?.text} story={story} />
          ))}
        </Group>
      ))}
    </Section>
  );
}
