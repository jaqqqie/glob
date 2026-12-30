import {
  type KeyboardEvent,
  type PointerEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { useGlide, useNudge } from "./motion.ts";
import { type Event, eventsFor, isInOrder, moveAmong } from "./rules.ts";
import { Dots, useToast } from "./Toast.tsx";
import { useSaved } from "./useSaved.ts";

const TRIES = 3;

type State = { order: Event[]; tries: number; right: number[] };
/** `y` is where the finger is, `grip` how far below the top of the card it holds on. */
type Held = { finger: number; year: number; y: number; grip: number };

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
  const [held, setHeld] = useState<Held | null>(null);
  const [toast, say] = useToast();
  const [list, shake] = useNudge<HTMLOListElement>();
  useGlide(list);
  const top = useRef(0);

  const { order, tries, right } = state;
  // From the last check, not the current order: the last move still has to be checked.
  const won = right.length === 5;
  const over = won || tries === TRIES;
  const shown = over ? answer : order;

  const move = (from: number, to: number) => {
    const next = moveAmong(order, right, from, to);
    if (next !== order) save({ ...state, order: next });
  };

  const grab = (event: PointerEvent<HTMLLIElement>, year: number) => {
    if (event.button !== 0 || held) return;
    const card = event.currentTarget;
    // By the list, because a card lets go when it changes places.
    list.current?.setPointerCapture(event.pointerId);
    top.current = list.current?.getBoundingClientRect().top ?? 0;
    const y = event.clientY - top.current;
    setHeld({ finger: event.pointerId, year, y, grip: y - card.offsetTop });
  };

  const drag = (event: PointerEvent) => {
    const cards = [...(list.current?.children ?? [])] as HTMLElement[];
    const from = order.findIndex((each) => each.year === held?.year);
    const card = cards[from];
    if (!held || !card || event.pointerId !== held.finger) return;
    const y = event.clientY - top.current;
    setHeld({ ...held, y });
    const middle = y - held.grip + card.offsetHeight / 2;
    const to = cards.findIndex(
      (each) => middle < each.offsetTop + each.offsetHeight,
    );
    move(from, to < 0 ? cards.length - 1 : to);
  };

  const drop = (event: PointerEvent) => {
    if (event.pointerId === held?.finger) setHeld(null);
  };

  const steer = (event: KeyboardEvent<HTMLLIElement>, i: number) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    let to = i + step;
    while (right.includes(to)) to += step;
    if (order[to]) move(i, to);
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
    if (isInOrder(order)) {
      onFinish(true, `In ${next.tries} ${next.tries === 1 ? "try" : "tries"}`);
      return;
    }
    shake("li:not(.right)");
    say(`${next.right.length} of 5 in place`);
    if (next.tries === TRIES) {
      onFinish(false, `${next.right.length} of 5 in place`);
    }
  };

  return (
    <>
      {toast}
      <p className="how">Drag these into order.</p>
      <p className="end-label">Earliest</p>
      <ol
        className="events"
        ref={list}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        {shown.map((event, i) => {
          const locked = over || right.includes(i);
          const mine = held?.year === event.year ? held : null;
          return (
            <li
              key={event.year}
              data-glide={event.year}
              data-held={mine ? "yes" : undefined}
              className={right.includes(i) ? "right" : undefined}
              ref={(el) => {
                // Placed from the finger after layout, so it doesn't jump when the others make room.
                if (el) {
                  el.style.transform = mine
                    ? `translateY(${mine.y - mine.grip - el.offsetTop}px)`
                    : "";
                }
              }}
              {...(!locked && {
                tabIndex: 0,
                "aria-label": `${event.text}. Place ${i + 1} of 5. Move with the up and down arrows.`,
                onPointerDown: (e) => grab(e, event.year),
                onKeyDown: (e) => steer(e, i),
              })}
            >
              <span>{event.text}</span>
              {locked ? (
                <b>{event.year}</b>
              ) : (
                <svg
                  width="18"
                  height="14"
                  viewBox="0 0 18 14"
                  aria-hidden="true"
                >
                  <path
                    d="M1 2h16M1 7h16M1 12h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
      <p className="end-label">Latest</p>
      {over ? (
        <GameOver>
          <b>{won ? "In order" : "Not this time"}</b>
          {won
            ? `It took ${tries} ${tries === 1 ? "try" : "tries"}.`
            : `You had ${right.length} of 5 in place. This is the right order.`}
        </GameOver>
      ) : (
        <>
          <Dots name="Tries left" left={TRIES - tries} of={TRIES} />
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
