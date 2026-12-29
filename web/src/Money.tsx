import { type Day, shortDay, weekday } from "../../shared/dates.ts";
import type {
  ItemGroup,
  Money as MoneyData,
  Quote,
} from "../../shared/edition.ts";
import { Arrow, Change } from "./icons.tsx";
import { ItemLink, SourceLink } from "./items.tsx";
import { Group, Section } from "./Section.tsx";
import { OldNote, StaleNote } from "./StaleNote.tsx";

const YAHOO = "https://finance.yahoo.com/markets/";

function PriceSource({ when, sample }: { when?: string; sample: boolean }) {
  return (
    <SourceLink source="Yahoo Finance" url={sample ? "" : YAHOO}>
      <span className="source">
        {when} Yahoo Finance <Arrow />
      </span>
    </SourceLink>
  );
}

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

type Props = { money: MoneyData; headlines: ItemGroup; today: Day };

export function Money({ money, headlines, today }: Props) {
  const { us, vix, world, conditions, staleSince, upcoming } = money;
  const sample = us.some((quote) => quote.url === "");
  const nervous = vix && vix.now > vix.before;
  return (
    <Section id="money" name="Money">
      <Group section="money" name="US today">
        <div className="card">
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
          <div className="markets large">
            {us.map(({ name, change, value, old, day }) => (
              <div key={name}>
                <b>{name}</b>
                <Change value={change} />
                <span className="source number">
                  {value}
                  {old && `, from ${shortDay(day)}`}
                </span>
              </div>
            ))}
          </div>
          {vix && (
            <div className="row">
              <span>
                <b>VIX</b>
                <small>
                  The market is {nervous ? "more nervous" : "calmer"}
                </small>
              </span>
              <span>
                <b className="number">{vix.now.toFixed(1)}</b>
                <small>
                  {vix.old
                    ? `From ${shortDay(vix.day)}`
                    : `${nervous ? "Up" : "Down"} from ${vix.before.toFixed(1)}`}
                </small>
              </span>
            </div>
          )}
          <PriceSource when={usWhen(us)} sample={sample} />
        </div>
      </Group>
      {world.length > 0 && (
        <Group section="money" name="Around the world">
          <div className="card">
            <div className="markets">
              {world.map(({ name, change, day, open }) => (
                <div key={name}>
                  <b>{name}</b>
                  <span className="pair">
                    <Change value={change} sign />
                    <span className="source">
                      {open ? "now" : shortDay(day)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <PriceSource
              when={
                world.some((quote) => quote.open)
                  ? "Now, or at the last close."
                  : "At each market’s last close."
              }
              sample={sample}
            />
          </div>
        </Group>
      )}
      {conditions.length > 0 && (
        <Group section="money" name="Conditions">
          <div className="card">
            {conditions.map(({ name, value, about, old, day }) => (
              <div className="row" key={name}>
                <span>
                  <b>{name}</b>
                  <small>
                    {about}
                    {old && `. From ${shortDay(day)}`}
                  </small>
                </span>
                <b className="number">{value}</b>
              </div>
            ))}
            <PriceSource sample={sample} />
          </div>
        </Group>
      )}
      <Group section="money" name="Keep an eye on">
        <div className="card ruled">
          {upcoming.map(({ name, about, on, url }) => (
            <SourceLink key={name} className="row" source={name} url={url}>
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
          {headlines.stale.map((each) => (
            <StaleNote key={each.source} stale={each} today={today} />
          ))}
          {headlines.items.map((item) => (
            <ItemLink key={item.url + item.text} item={item} />
          ))}
        </div>
      </Group>
    </Section>
  );
}
