import {
  bySpread,
  type Headline,
  type Rating,
  type Region,
  type Story,
  spread,
  standIn,
} from "../../shared/edition.ts";
import { Arrow, Chevron, RatingMark } from "./icons.tsx";
import { SourceLink } from "./items.tsx";

const RATING_NAMES: Record<Rating, string> = {
  left: "Left",
  "lean-left": "Leans left",
  center: "Center",
  "lean-right": "Leans right",
  right: "Right",
};
const ratingName = ({ rating }: Headline) =>
  rating ? RATING_NAMES[rating] : "Not rated";

type Shown = {
  /** Whether to say how the outlets lean, which only matters where politics does. */
  leanings?: boolean;
};

function Sources({ headlines, leanings }: Shown & { headlines: Headline[] }) {
  const [first, ...others] = headlines;
  if (!first) return null;
  if (others.length === 0) {
    return (
      <SourceLink className="solo" source={first.outlet} url={first.url}>
        <span>
          Only from <b>{first.outlet}</b>
          {leanings && ` · ${ratingName(first)}`}
        </span>
        <Arrow />
      </SourceLink>
    );
  }
  return (
    <details className="who">
      <summary>
        <span>
          <b>{headlines.length} outlets</b>
          {leanings && ` · ${spread(headlines)}`}
        </span>
        <Chevron />
      </summary>
      <ul>
        {bySpread(headlines).map((headline) => (
          <li key={headline.outlet}>
            <SourceLink
              className="report"
              source={headline.outlet}
              url={headline.url}
            >
              {headline.text}
              <span className="lean">
                {leanings && headline.rating && (
                  <RatingMark rating={headline.rating} />
                )}
                <b>{headline.outlet}</b>
                {leanings && ratingName(headline)}
                <Arrow />
              </span>
            </SourceLink>
          </li>
        ))}
      </ul>
    </details>
  );
}

function StoryArticle({
  story,
  lead,
  leanings,
}: Shown & { story: Story; lead: boolean }) {
  const { headlines, written } = story;
  const own = standIn(headlines);
  return (
    <article className={lead ? "story lead" : "story"}>
      <h4>{written?.headline ?? own?.text}</h4>
      {written ? (
        <p className="text">{written.synopsis}</p>
      ) : (
        <p className="unwritten">
          No synopsis. This is {own?.outlet}’s own headline.
        </p>
      )}
      {written?.differ && (
        <p className="differ">
          <b>Where reports differ</b>
          {written.differ}
        </p>
      )}
      <Sources headlines={headlines} leanings={leanings} />
    </article>
  );
}

/** A region's stories, the first one large. */
export function Stories({
  stories,
  leanings = true,
}: Shown & { stories: Story[] }) {
  if (stories.length === 0) {
    return <p className="empty">No stories this morning.</p>;
  }
  return stories.map((story, i) => (
    <StoryArticle
      key={story.headlines[0]?.url || story.headlines[0]?.text}
      story={story}
      lead={i === 0}
      leanings={leanings}
    />
  ));
}

/** Who wrote the synopses, and from what. Only where there are some. */
export function WriterNote({ regions }: { regions: Region[] }) {
  const some = regions.some((r) => r.stories.some((story) => story.written));
  return (
    some && (
      <p className="writer">
        Synopses are written by AI from the outlets’ headlines and blurbs, not
        their full articles. The links go to the originals.
      </p>
    )
  );
}
