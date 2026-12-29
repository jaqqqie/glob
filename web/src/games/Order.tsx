import { useMemo, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { type Event, eventsFor, isInOrder } from "./rules.ts";
import { useSaved } from "./useSaved.ts";

const TRIES = 3;

type State = { order: Event[]; tries: number; right: number[] };

export function Order({ day, onFinish }: GameProps) {
  const start = useMemo(() => eventsFor(day), [day]);
  const answer = useMemo(
    () => start.toSorted((a, b) => a.year - b.year),
    [start],
  );
  const [state, save] = useSaved<State>("order", day, {
    order: start,
    tries: 0,
    right: [],
  });
  const [picked, setPicked] = useState<number | null>(null);
  const { order, tries, right } = state;
  // From the last check, not the current order: the last swap still has to be checked.
  const won = right.length === 5;
  const over = won || tries === TRIES;
  const shown = over ? answer : order;

  const tap = (i: number) => {
    if (picked === null || picked === i) {
      setPicked(picked === i ? null : i);
      return;
    }
    const next = [...order];
    [next[picked], next[i]] = [next[i] as Event, next[picked] as Event];
    save({ ...state, order: next });
    setPicked(null);
  };

  const check = () => {
    const next = {
      order,
      tries: tries + 1,
      right: order.flatMap((event, i) =>
        event.year === answer[i]?.year ? [i] : [],
      ),
    };
    save(next);
    setPicked(null);
    if (isInOrder(order)) {
      onFinish(true, `In ${next.tries} ${next.tries === 1 ? "try" : "tries"}`);
    } else if (next.tries === TRIES) {
      onFinish(false, `${next.right.length} of 5 in place`);
    }
  };

  return (
    <>
      <p className="how">
        Put these in order, earliest at the top. Tap two to swap them.
      </p>
      <ol className="events">
        {shown.map((event, i) => {
          const locked = over || right.includes(i);
          return (
            <li key={event.year}>
              <button
                type="button"
                aria-pressed={picked === i}
                className={right.includes(i) ? "right" : undefined}
                disabled={locked}
                onClick={() => tap(i)}
              >
                <span>{event.text}</span>
                {locked && <b>{over || right.includes(i) ? event.year : ""}</b>}
              </button>
            </li>
          );
        })}
      </ol>
      {over ? (
        <GameOver>
          <b>{won ? "In order" : "Not this time"}</b>
          {won
            ? `It took ${tries} ${tries === 1 ? "try" : "tries"}.`
            : `You had ${right.length} of 5 in place. This is the right order.`}
        </GameOver>
      ) : (
        <>
          <p className="message" role="status">
            {tries > 0 && `${right.length} of 5 in place. `}
            Tries left: {TRIES - tries}
          </p>
          <div className="actions">
            <button type="button" className="go-button" onClick={check}>
              Check
            </button>
          </div>
        </>
      )}
    </>
  );
}
