import type { ReactNode } from "react";
import { monthDay, weekday } from "../../shared/dates.ts";
import type { Edition, Page } from "../../shared/edition.ts";
import { Glob } from "./Glob.tsx";
import { doneCount } from "./games.ts";
import { Change } from "./icons.tsx";
import { ARGYLE, Band, PATTERNS, Rib, type SectionId } from "./knit.tsx";
import { moodFor } from "./view.ts";

/** The argyle band every screen starts with. */
export function TopBand() {
  return (
    <>
      <Band of={ARGYLE} height={ARGYLE.height * 2} />
      <Rib color="var(--yarn-yellow)" />
    </>
  );
}

function say(page: Page) {
  switch (moodFor(page)) {
    case "heat":
      return `${page.weather?.high}° today. The sweater is off.`;
    case "drop":
      return "Markets fell. Collar up.";
    case "smug":
      return page.streak > 0
        ? `${page.streak}-day streak. He wore the good sweater.`
        : "No streak yet. One game starts it.";
  }
}

const clock = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

function weatherLines({ weather }: Page) {
  if (!weather) return [];
  const { now, high, sky, oldSince } = weather;
  const degrees = [
    now !== null && `${now}°`,
    high !== null && `${now === null ? "High" : "high"} ${high}°`,
  ];
  return [
    degrees.filter(Boolean).join(", "),
    sky,
    oldSince && `From ${clock.format(new Date(oldSince))}`,
  ].filter((line) => !!line);
}

type TileProps = { id: SectionId; name: string; children: ReactNode };

function Tile({ id, name, children }: TileProps) {
  return (
    <a className={id} href={`#${id}`}>
      <span className="tile-text">
        {name}
        <b>{children}</b>
      </span>
      <Band of={PATTERNS[id]} height={17} />
    </a>
  );
}

const count = (lists: unknown[][]) => lists.flat().length;

export function Hello({ page, edition }: { page: Page; edition: Edition }) {
  const [first] = page.money.us;
  return (
    <>
      <TopBand />
      <header className="hello">
        <Glob mood={moodFor(page)} width={132} />
        <h1>{weekday(edition.date)}</h1>
        <p>{monthDay(edition.date)}</p>
        {weatherLines(page).map((line) => (
          <p className="weather" key={line}>
            {line}
          </p>
        ))}
        <p className="say">{say(page)}</p>
      </header>
      <nav className="overview" aria-label="Sections">
        <Tile id="play" name="Play">
          {doneCount(page.results)}
        </Tile>
        <Tile id="news" name="News">
          {count(edition.news.map((region) => region.stories))} stories
        </Tile>
        <Tile id="money" name={first ? `Money, ${first.name}` : "Money"}>
          {first ? <Change value={first.change} sign /> : "No prices"}
        </Tile>
        <Tile id="tech" name="Tech">
          {edition.techStories
            ? `${edition.techStories.stories.length} stories`
            : `${count(edition.tech.map((group) => group.items))} links`}
        </Tile>
      </nav>
    </>
  );
}
