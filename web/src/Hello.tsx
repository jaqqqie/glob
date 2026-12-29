import type { ReactNode } from "react";
import { monthDay, weekday } from "./dates.ts";
import type { Edition } from "./edition.ts";
import { Glob } from "./Glob.tsx";
import { Change } from "./icons.tsx";
import { ARGYLE, Band, PATTERNS, Rib, type SectionId } from "./knit.tsx";
import { doneCount } from "./Play.tsx";

/** The argyle band every screen starts with. */
export function TopBand() {
  return (
    <>
      <Band of={ARGYLE} height={ARGYLE.height * 2} />
      <Rib color="var(--yarn-yellow)" />
    </>
  );
}

function say({ mood, streak, weather }: Edition) {
  switch (mood) {
    case "smug":
      return `${streak}-day streak. He wore the good sweater.`;
    case "heat":
      return `${weather.high}° today. The sweater is off.`;
    case "drop":
      return "Markets fell. Collar up.";
  }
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

export function Hello({ edition }: { edition: Edition }) {
  const { date, mood, weather, games, news, money, tech } = edition;
  const [headline] = money.us;
  return (
    <>
      <TopBand />
      <header className="hello">
        <Glob mood={mood} width={132} />
        <h1>{weekday(date)}</h1>
        <p>
          {monthDay(date)}
          <br />
          {weather.now}°, high {weather.high}°
          <br />
          {weather.sky}
        </p>
        <p className="say">{say(edition)}</p>
      </header>
      <nav className="overview" aria-label="Sections">
        <Tile id="play" name="Play">
          {doneCount(games)}
        </Tile>
        <Tile id="news" name="News">
          {count(news.map((region) => region.stories))} stories
        </Tile>
        <Tile id="money" name={`Money, ${headline?.name}`}>
          {headline && <Change value={headline.change} sign />}
        </Tile>
        <Tile id="tech" name="Tech">
          {count(tech.map((group) => group.items))} links
        </Tile>
      </nav>
    </>
  );
}
