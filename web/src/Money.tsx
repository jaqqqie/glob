import type { ReactNode } from "react";
import { type Day, shortDay, weekday } from "../../shared/dates.ts";
import type {
  Money as MoneyData,
  Quote,
  Region,
} from "../../shared/edition.ts";
import { Arrow, Change, Chevron } from "./icons.tsx";
import { SourceLink } from "./items.tsx";
import { Missing } from "./News.tsx";
import { Group, Section } from "./Section.tsx";
import { OldNote } from "./StaleNote.tsx";
import { Stories, WriterNote } from "./Story.tsx";

const YAHOO = "https://finance.yahoo.com/markets/";

const clock = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  hour: "numeric",
  minute: "2-digit",
});

function usWhen(quotes: Quote[]) {
  const first = quotes.find((quote) => !quote.old);
  if (!first) return "";
  return first.open ? "So far today." : `At ${weekday(first.day)}’s close.`;
}

/** A price in one line. `from` is the day it is from, when that isn't the latest. */
function Price(props: { name: string; from: Day | null; children: ReactNode }) {
  return (
    <div>
      <span>
        {props.name}
        {props.from && <small>{shortDay(props.from)}</small>}
      </span>
      <b className="number">{props.children}</b>
    </div>
  );
}

function Prices({ money }: { money: MoneyData }) {
  const { us, vix, world, conditions, staleSince } = money;
  const sample = us.some((quote) => quote.url === "");
  return (
    <>
      {us.length === 0 && (
        <OldNote
          title="No prices yet"
          text="The price source hasn’t answered."
        />
      )}
      {staleSince && (
        <OldNote
          title={`Prices from ${clock.format(new Date(staleSince))}`}
          text="The price source didn’t answer since."
        />
      )}
      <div className="prices">
        {us.map(({ name, change, value, old, day }) => (
          <div key={name}>
            <b className="wide">{name}</b>
            <Change value={change} sign />
            <span className="quiet number">{value}</span>
            {old && <small className="wide">From {shortDay(day)}</small>}
          </div>
        ))}
        {vix && (
          <Price name="VIX" from={vix.old ? vix.day : null}>
            {vix.now.toFixed(1)}
          </Price>
        )}
        {conditions.map(({ name, value, old, day }) => (
          <Price key={name} name={name} from={old ? day : null}>
            {value}
          </Price>
        ))}
      </div>
      {world.length > 0 && (
        <details className="more">
          <summary>
            Around the world
            <Chevron />
          </summary>
          <div className="prices">
            {world.map(({ name, change, day, open }) => (
              <div key={name}>
                <span>
                  {name}
                  <small>{open ? "Now" : shortDay(day)}</small>
                </span>
                <Change value={change} sign />
              </div>
            ))}
          </div>
        </details>
      )}
      <SourceLink
        className="solo"
        source="Yahoo Finance"
        url={sample ? "" : YAHOO}
      >
        <span>
          {usWhen(us)} <b>Yahoo Finance</b>
        </span>
        <Arrow />
      </SourceLink>
    </>
  );
}

type Props = { money: MoneyData; business: Region | undefined };

export function Money({ money, business }: Props) {
  return (
    <Section id="money" name="Money" paper>
      {business && (
        <>
          <WriterNote regions={[business]} />
          <Group section="money" name={business.name}>
            <Stories stories={business.stories} />
            <Missing missing={business.missing} />
          </Group>
        </>
      )}
      <Group section="money" name="Prices">
        <Prices money={money} />
      </Group>
      <Group section="money" name="Coming up">
        <div className="dates">
          {money.upcoming.map(({ name, about, on, url }) => (
            <SourceLink key={name} className="date" source={name} url={url}>
              <span>
                <b>{name}</b>
                <small>
                  {about} <Arrow />
                </small>
              </span>
              <span>
                <b>{shortDay(on)}</b>
                <small>{weekday(on)}</small>
              </span>
            </SourceLink>
          ))}
        </div>
      </Group>
    </Section>
  );
}
