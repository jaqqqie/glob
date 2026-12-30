import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { useNudge } from "./motion.ts";
import { Dots, useToast } from "./Toast.tsx";
import {
  againstPar,
  agrees,
  between,
  draw,
  follow,
  isThread,
  isWhole,
  type Link,
  linksOf,
  PAR,
  type Place,
  SIZE,
  STITCHES,
  sameTug,
  stitchName,
  TUGS,
  type Tug,
  threadFor,
  touching,
} from "./thread.ts";
import { useSaved } from "./useSaved.ts";

type State = {
  tugs: Tug[];
  /** Whole drawings that fitted the clues but were wrong. Each cost a tug. */
  missed: Link[][];
  links: Link[];
  end: "won" | "lost" | null;
};
type Finger = { id: number; at: number; place: Place; moved: boolean };

const ARROWS: Record<string, number> = {
  ArrowUp: -SIZE,
  ArrowDown: SIZE,
  ArrowLeft: -1,
  ArrowRight: 1,
};
const tugWords = (n: number) => `${n} ${n === 1 ? "tug" : "tugs"}`;
const center = (stitch: number) =>
  `${(stitch % SIZE) + 0.5} ${Math.floor(stitch / SIZE) + 0.5}`;
const sameDrawing = (a: Link[], b: Link[]) =>
  a.length === b.length && a.every((x) => b.some((y) => sameTug(x, y)));

export function Snag({ day, onFinish }: GameProps) {
  const thread = useMemo(() => threadFor(day), [day]);
  const [state, save] = useSaved<State>("snag", day, {
    tugs: [],
    missed: [],
    links: [],
    end: null,
  });
  const [picked, setPicked] = useState<number | null>(null);
  const [shown, setShown] = useState<Tug | null>(null);
  const [past, setPast] = useState<Link[][]>([]);
  const [asking, setAsking] = useState(false);
  const [toast, say] = useToast();
  const [board, shake] = useNudge<HTMLDivElement>();
  const finger = useRef<Finger | null>(null);

  const { tugs, missed, end } = state;
  const links = end ? linksOf(thread) : state.links;
  const spent = tugs.length + missed.length;
  const clues = tugs.map((tug) => {
    const steps = between(thread, tug);
    return { tug, steps, fits: agrees(links, tug, steps) };
  });

  // A quick finger crosses several stitches before the screen is drawn again.
  const latest = useRef(state.links);
  latest.current = state.links;
  const setLinks = (next: Link[]) => {
    const before = latest.current;
    latest.current = next;
    setPast((all) => [...all, before]);
    save({ ...state, links: next });
  };

  const lose = (last: State) => {
    setShown(null);
    save({ ...last, end: "lost" });
    onFinish(false, "Not untangled");
  };

  const tap = (stitch: number) => {
    if (end) return;
    setShown(null);
    if (picked === null || picked === stitch) {
      setPicked(picked === stitch ? null : stitch);
      return;
    }
    const tug: Tug = [picked, stitch];
    setPicked(null);
    setShown(tug);
    if (tugs.some((each) => sameTug(each, tug))) {
      say("You already tugged those two");
      return;
    }
    if (spent >= TUGS) {
      say("No tugs left. Draw the thread");
      return;
    }
    save({ ...state, tugs: [...tugs, tug] });
    const steps = between(thread, tug);
    say(steps === 1 ? "1 step: joined" : `${steps} steps of thread`);
  };

  /** Where a finger is on the patch, measured in stitches. */
  const placeOf = ({ clientX, clientY }: PointerEvent): Place => {
    const box = board.current?.getBoundingClientRect();
    if (!box) return [-1, -1];
    return [
      ((clientX - box.left) / box.width) * SIZE,
      ((clientY - box.top) / box.height) * SIZE,
    ];
  };

  const press = (event: PointerEvent, stitch: number) => {
    if (end || event.button !== 0 || finger.current) return;
    board.current?.setPointerCapture(event.pointerId);
    finger.current = {
      id: event.pointerId,
      at: stitch,
      place: placeOf(event),
      moved: false,
    };
  };

  const drag = (event: PointerEvent) => {
    const held = finger.current;
    if (!held || held.id !== event.pointerId) return;
    const place = placeOf(event);
    const path = follow(held.at, held.place, place);
    held.place = place;
    for (const to of path) {
      held.moved = true;
      setPicked(null);
      const next = draw(latest.current, held.at, to);
      if (next) setLinks(next);
      held.at = to;
    }
  };

  const lift = (event: PointerEvent) => {
    const held = finger.current;
    if (!held || held.id !== event.pointerId) return;
    finger.current = null;
    if (!held.moved && event.type === "pointerup") tap(held.at);
  };

  const steer = (event: KeyboardEvent, stitch: number) => {
    const to = stitch + (ARROWS[event.key] ?? STITCHES * 2);
    if (to < 0 || to >= STITCHES || !touching(stitch, to)) return;
    event.preventDefault();
    board.current?.querySelectorAll("button")[to]?.focus();
    if (!event.shiftKey || end) return;
    const next = draw(state.links, stitch, to);
    if (next) setLinks(next);
  };

  const check = () => {
    if (clues.some((clue) => clue.fits === false)) {
      shake(".thread-line");
      say("That breaks a clue");
      return;
    }
    if (missed.some((each) => sameDrawing(each, links))) {
      say("You already tried that one");
      return;
    }
    if (isThread(links, thread)) {
      setShown(null);
      save({ ...state, end: "won" });
      onFinish(true, `${tugWords(spent)}, ${againstPar(spent)}`);
      return;
    }
    const next = { ...state, missed: [...missed, links] };
    if (spent >= TUGS) {
      lose(next);
      return;
    }
    save(next);
    shake(".thread-line");
    say("It fits, but it isn’t the thread. That cost a tug");
  };

  return (
    <>
      {toast}
      <p className="how">
        One thread runs through every stitch. Tap two to measure the thread
        between them. Drag to draw it.
      </p>
      <div
        className={end === "won" ? "patch mended" : "patch"}
        ref={board}
        onPointerMove={drag}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        {Array.from({ length: STITCHES }, (_, stitch) => (
          <button
            type="button"
            // biome-ignore lint/suspicious/noArrayIndexKey: the stitches never move
            key={stitch}
            aria-label={stitchName(stitch)}
            aria-pressed={picked === stitch}
            className={shown?.includes(stitch) ? "shown" : undefined}
            disabled={end !== null}
            style={{ "--turn": thread.indexOf(stitch) } as CSSProperties}
            onPointerDown={(event) => press(event, stitch)}
            // Fingers and mice are handled above; this is for keyboards and screen readers.
            onClick={(event) => event.detail === 0 && tap(stitch)}
            onKeyDown={(event) => steer(event, stitch)}
          >
            {stitchName(stitch)}
          </button>
        ))}
        <svg
          className="thread-line"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden="true"
        >
          {["under", "over"].map((layer) => (
            <path
              key={layer}
              className={layer}
              d={links.map(([a, b]) => `M${center(a)}L${center(b)}`).join("")}
            />
          ))}
        </svg>
      </div>
      {clues.length > 0 && (
        <ul className="clues" aria-label="Clues">
          {clues.map(({ tug, steps, fits }) => {
            const [a, b] = tug.map(stitchName);
            const looks = fits === null ? "" : fits ? "fits" : "breaks";
            return (
              <li key={`${a}${b}`}>
                <button
                  type="button"
                  className={looks}
                  aria-pressed={shown !== null && sameTug(shown, tug)}
                  onClick={() => {
                    setPicked(null);
                    setShown(shown && sameTug(shown, tug) ? null : tug);
                  }}
                >
                  {a}–{b} <b>{steps}</b>
                  {fits !== null && (
                    <>
                      <span aria-hidden="true">{fits ? "✓" : "✕"}</span>
                      <span className="hidden-name">
                        {fits ? "agrees" : "disagrees"}
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {end ? (
        <GameOver>
          <b>
            {end === "won"
              ? `Untangled in ${tugWords(spent)}`
              : "Still snagged"}
          </b>
          {end === "won"
            ? `That’s ${againstPar(spent)}.`
            : "This is how the thread ran."}
        </GameOver>
      ) : (
        <>
          <Dots name={`Par ${PAR}. Tugs left`} left={TUGS - spent} of={TUGS} />
          <div className="actions">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={() => {
                save({ ...state, links: past.at(-1) ?? [] });
                setPast(past.slice(0, -1));
              }}
            >
              Undo
            </button>
            <button
              type="button"
              disabled={links.length === 0}
              onClick={() => setLinks([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="go-button"
              disabled={!isWhole(links)}
              onClick={check}
            >
              Check
            </button>
          </div>
          <div className="actions quiet-actions">
            {asking ? (
              <>
                <button type="button" onClick={() => setAsking(false)}>
                  Keep going
                </button>
                <button
                  type="button"
                  className="go-button"
                  onClick={() => lose(state)}
                >
                  Give up
                </button>
              </>
            ) : (
              <button
                type="button"
                className="plain"
                onClick={() => setAsking(true)}
              >
                Show the thread
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
