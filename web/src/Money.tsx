import { shortDay, weekday } from "./dates.ts";
import type { Money as MoneyData } from "./edition.ts";
import { Arrow, Change } from "./icons.tsx";
import { ItemLink, SourceLink } from "./items.tsx";
import { Group, Section } from "./Section.tsx";

function PriceSource({ when }: { when?: string }) {
  return (
    <SourceLink source="Price source">
      <span className="source">
        {when} Price source <Arrow />
      </span>
    </SourceLink>
  );
}

export function Money({ money }: { money: MoneyData }) {
  const { us, usClosedOn, vix, world, conditions, upcoming, headlines } = money;
  const nervous = vix.now > vix.before;
  return (
    <Section id="money" name="Money">
      <Group section="money" name="US today">
        <div className="card">
          <div className="markets large">
            {us.map(({ name, change, close }) => (
              <div key={name}>
                <b>{name}</b>
                <Change value={change} />
                <span className="source number">{close}</span>
              </div>
            ))}
          </div>
          <div className="row">
            <span>
              <b>VIX</b>
              <small>The market is {nervous ? "more nervous" : "calmer"}</small>
            </span>
            <span>
              <b className="number">{vix.now.toFixed(1)}</b>
              <small>
                {nervous ? "Up" : "Down"} from {vix.before.toFixed(1)}
              </small>
            </span>
          </div>
          <PriceSource when={`At ${weekday(usClosedOn)}’s close.`} />
        </div>
      </Group>
      <Group section="money" name="Around the world">
        <div className="card">
          <div className="markets">
            {world.map(({ name, change, closedOn }) => (
              <div key={name}>
                <b>{name}</b>
                <span className="pair">
                  <Change value={change} sign />
                  <span className="source">{shortDay(closedOn)}</span>
                </span>
              </div>
            ))}
          </div>
          <PriceSource when="At each market’s last close." />
        </div>
      </Group>
      <Group section="money" name="Conditions">
        <div className="card">
          {conditions.map(({ name, value, about }) => (
            <div className="row" key={name}>
              <span>
                <b>{name}</b>
                <small>{about}</small>
              </span>
              <b className="number">{value}</b>
            </div>
          ))}
          <PriceSource />
        </div>
      </Group>
      <Group section="money" name="Keep an eye on">
        <div className="card ruled">
          {upcoming.map(({ name, about, on, source }) => (
            <SourceLink
              key={name}
              className="row"
              source={source ?? "IPO calendar"}
            >
              <span>
                <b>{name}</b>
                <small>
                  {about} <Arrow />
                </small>
              </span>
              <span>
                <b>{shortDay(on)}</b>
                <small>
                  {source ? (
                    weekday(on)
                  ) : (
                    <span className="flag">no source yet</span>
                  )}
                </small>
              </span>
            </SourceLink>
          ))}
          {headlines.map((item) => (
            <ItemLink key={item.text} item={item} />
          ))}
        </div>
      </Group>
    </Section>
  );
}
