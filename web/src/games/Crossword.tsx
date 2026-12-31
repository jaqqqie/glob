import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type Board,
  beside,
  check,
  clock,
  crosswordFor,
  EVERY_CELL,
  emptyBoard,
  entryAt,
  erase,
  isFull,
  isSolved,
  type Place,
  reveal,
  SIZE,
  step,
  type,
} from "./crossword.ts";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { Keyboard } from "./Keyboard.tsx";
import { useToast } from "./Toast.tsx";
import { useSaved } from "./useSaved.ts";

type State = Board & { seconds: number };
const HELP = { Check: check, Reveal: reveal };

const revealed = (count: number) =>
  count > 0 ? `${count} ${count === 1 ? "letter" : "letters"} revealed` : "";

export function Crossword({ day, onFinish }: GameProps) {
  const puzzle = useMemo(() => crosswordFor(day), [day]);
  const [state, save] = useSaved<State>("crossword", day, {
    ...emptyBoard(),
    seconds: 0,
  });
  // The clock and the keys both change it, and neither may undo the other.
  const latest = useRef(state);
  const update = useCallback(
    (change: Partial<State>) => {
      latest.current = { ...latest.current, ...change };
      save(latest.current);
    },
    [save],
  );
  const [place, setPlace] = useState<Place>(() => {
    const cell = puzzle.answer.findIndex(
      (right, i) => right && !state.letters[i],
    );
    return cell < 0 ? firstPlace(puzzle.answer) : { cell, way: "across" };
  });
  const [help, setHelp] = useState<keyof typeof HELP | null>(null);
  const [toast, say] = useToast();

  const { answer, numbers } = puzzle;
  const { letters, wrong, sure, shown, seconds } = state;
  const over = isSolved(puzzle, state);
  const entry = entryAt(puzzle, over ? firstPlace(answer) : place);

  useEffect(() => {
    if (over) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      update({ seconds: latest.current.seconds + 1 });
    }, 1000);
    return () => clearInterval(timer);
  }, [over, update]);

  /** Every change to the letters comes through here. */
  const play = useCallback(
    (board: Board) => {
      update(board);
      const now = latest.current;
      if (isSolved(puzzle, now)) {
        const count = now.shown.length;
        const time = clock(now.seconds);
        onFinish(
          count === 0,
          count > 0 ? `${time}, ${count} revealed` : `Solved in ${time}`,
        );
      } else if (isFull(puzzle, now)) say("Not quite. Something is wrong");
    },
    [puzzle, update, onFinish, say],
  );

  const move = useCallback(
    ([board, to]: [Board, Place]) => {
      setPlace(to);
      if (board.letters !== latest.current.letters) play(board);
    },
    [play],
  );
  const letter = useCallback(
    (key: string) => move(type(puzzle, latest.current, place, key)),
    [move, puzzle, place],
  );
  const back = useCallback(
    () => move(erase(puzzle, latest.current, place)),
    [move, puzzle, place],
  );
  const turn = useCallback(
    () =>
      setPlace((at) => ({
        ...at,
        way: at.way === "across" ? "down" : "across",
      })),
    [],
  );
  const go = useCallback(
    (by: 1 | -1) =>
      setPlace((at) => beside(puzzle, latest.current, at, by, false)),
    [puzzle],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || over) return;
      const { key, target } = event;
      if (key === "Enter" || key === " ") {
        // On any other button these press that button.
        const button = target instanceof HTMLButtonElement && target;
        if (button && !button.closest(".crossword")) return;
        event.preventDefault();
        if (key === " ") turn();
        else go(event.shiftKey ? -1 : 1);
      } else if (key.startsWith("Arrow")) {
        event.preventDefault();
        setPlace((at) => step(puzzle, at, key));
      } else if (key === "Backspace") back();
      else if (/^[a-z]$/i.test(key)) letter(key.toLowerCase());
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [over, puzzle, turn, go, back, letter]);

  const scopes = { Square: [place.cell], Word: entry.cells, Grid: EVERY_CELL };

  const says = (i: number) =>
    [
      `Row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}`,
      letters[i] || "empty",
      wrong.includes(i) && "wrong",
      shown.includes(i) && "revealed",
      !shown.includes(i) && sure.includes(i) && "right",
    ]
      .filter(Boolean)
      .join(", ");

  return (
    <>
      {toast}
      <div className="actions helps">
        {/* Makes room for the choices on a small phone. */}
        {!help && (
          <span className="clock number" role="timer">
            {clock(seconds)}
          </span>
        )}
        {!over &&
          (help ? (
            <>
              <b>{help}</b>
              {Object.entries(scopes).map(([name, cells]) => (
                <button
                  type="button"
                  key={name}
                  aria-label={`${help} ${name.toLowerCase()}`}
                  onClick={() => {
                    setHelp(null);
                    play(HELP[help](puzzle, latest.current, cells));
                  }}
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                className="plain"
                aria-label="Never mind"
                onClick={() => setHelp(null)}
              >
                ✕
              </button>
            </>
          ) : (
            (["Check", "Reveal"] as const).map((name) => (
              <button type="button" key={name} onClick={() => setHelp(name)}>
                {name}
              </button>
            ))
          ))}
      </div>
      <div className="crossword">
        {answer.map((right, i) =>
          right === null ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: the squares never move
            <span key={i} />
          ) : (
            <button
              type="button"
              // biome-ignore lint/suspicious/noArrayIndexKey: the squares never move
              key={i}
              className={[
                !over && entry.cells.includes(i) && "in-word",
                wrong.includes(i) && "wrong",
                sure.includes(i) && "sure",
                shown.includes(i) && "shown",
                over && "wave",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                {
                  "--turn": Math.floor(i / SIZE) + (i % SIZE),
                } as CSSProperties
              }
              aria-label={says(i)}
              aria-pressed={!over && i === place.cell}
              disabled={over}
              onClick={() =>
                i === place.cell ? turn() : setPlace({ ...place, cell: i })
              }
            >
              <small>{numbers.get(i)}</small>
              {letters[i]}
            </button>
          ),
        )}
      </div>
      {over ? (
        <GameOver>
          <b>
            {shown.length > 0 ? clock(seconds) : `Solved in ${clock(seconds)}`}
          </b>
          {revealed(shown.length)}
        </GameOver>
      ) : (
        <>
          <div className="clue">
            <button
              type="button"
              aria-label="Previous clue"
              onClick={() => go(-1)}
            >
              ‹
            </button>
            <button type="button" className="clue-text" onClick={turn}>
              <span aria-live="polite">
                <b>
                  {entry.number} {entry.way}
                </b>
                {entry.clue}
              </span>
            </button>
            <button type="button" aria-label="Next clue" onClick={() => go(1)}>
              ›
            </button>
          </div>
          <Keyboard onLetter={letter} onBack={back} />
        </>
      )}
    </>
  );
}

/** Somewhere that exists, for when nothing is selected. */
const firstPlace = (answer: (string | null)[]): Place => ({
  cell: answer.findIndex(Boolean),
  way: "across",
});
