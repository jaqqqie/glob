import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { clashes, type Grid, PEERS, setCell, sudokuFor } from "./rules.ts";
import { useSaved } from "./useSaved.ts";

type Board = { grid: Grid; notes: number[][] };
/** Progress saved before there were notes doesn't have them. */
type State = { grid: Grid; gaveUp: boolean; notes?: number[][] };

const NUMBERS = [1, 2, 3, 4, 5, 6];
const NO_NOTES: number[][] = Array.from({ length: 36 }, () => []);
const ARROWS: Record<string, number> = {
  ArrowUp: -6,
  ArrowDown: 6,
  ArrowLeft: -1,
  ArrowRight: 1,
};

export function Sudoku({ day, onFinish }: GameProps) {
  const { given, answer } = useMemo(() => sudokuFor(day), [day]);
  const [state, save] = useSaved<State>("sudoku", day, {
    grid: given,
    gaveUp: false,
  });
  const [cell, setCurrent] = useState(() => given.indexOf(0));
  const [noting, setNoting] = useState(false);
  const [past, setPast] = useState<Board[]>([]);
  const [asking, setAsking] = useState(false);
  const { gaveUp, notes = NO_NOTES } = state;
  const grid = gaveUp ? answer : state.grid;
  const wrong = clashes(grid);
  // One answer, so a full grid without repeats is it.
  const solved = !gaveUp && grid.every(Boolean) && wrong.length === 0;
  const over = solved || gaveUp;
  const current = grid[cell];

  const put = useCallback(
    (value: number) => {
      if (given[cell] || over) return;
      const before = { grid: state.grid, notes };
      const next = setCell(before, cell, value, noting);
      if (next === before) return;
      setPast((all) => [...all, before]);
      save({ ...next, gaveUp: false });
      if (next.grid.every(Boolean) && clashes(next.grid).length === 0) {
        onFinish(true, "Solved");
      }
    },
    [given, cell, over, state.grid, notes, noting, save, onFinish],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || over) return;
      const step = ARROWS[event.key];
      if (step) {
        event.preventDefault();
        setCurrent((at) => {
          const sideways = Math.abs(step) === 1;
          const next = at + step;
          const sameRow = Math.floor(next / 6) === Math.floor(at / 6);
          return next < 0 || next > 35 || (sideways && !sameRow) ? at : next;
        });
      } else if (/^[1-6]$/.test(event.key)) put(Number(event.key));
      else if (event.key === "Backspace") put(0);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [put, over]);

  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    setPast(past.slice(0, -1));
    save({ ...last, gaveUp: false });
  };

  const looks = (i: number) => {
    const same = !over && current !== 0 && grid[i] === current;
    return [
      given[i] && "given",
      wrong.includes(i) && "clash",
      same && "same",
      !over && !same && PEERS[cell]?.includes(i) && "beside",
      solved && "wave",
    ]
      .filter(Boolean)
      .join(" ");
  };

  return (
    <>
      <p className="how">1 to 6, once in every row, column and box.</p>
      <div className="sudoku">
        {grid.map((value, i) => {
          const pencil = value === 0 ? (notes[i] ?? []) : [];
          const says =
            value || (pencil.length ? `notes ${pencil.join(" ")}` : "empty");
          return (
            <button
              type="button"
              // biome-ignore lint/suspicious/noArrayIndexKey: the cells never move
              key={i}
              className={looks(i)}
              style={{ "--turn": Math.floor(i / 6) + (i % 6) } as CSSProperties}
              aria-pressed={!over && cell === i}
              aria-label={`Row ${Math.floor(i / 6) + 1}, column ${(i % 6) + 1}, ${says}${wrong.includes(i) ? ", repeated" : ""}`}
              disabled={over}
              onClick={() => setCurrent(i)}
            >
              {value || (
                <span className="notes">
                  {NUMBERS.map((n) => (
                    <i key={n}>{pencil.includes(n) ? n : ""}</i>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {over ? (
        <GameOver>
          <b>{solved ? "Solved" : "Here is the answer"}</b>
        </GameOver>
      ) : (
        <>
          <div className="numbers">
            {NUMBERS.map((n) => (
              <button
                type="button"
                key={n}
                className={
                  grid.filter((value) => value === n).length >= 6
                    ? "used-up"
                    : undefined
                }
                onClick={() => put(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="actions">
            <button type="button" disabled={past.length === 0} onClick={undo}>
              Undo
            </button>
            <button type="button" onClick={() => put(0)}>
              Erase
            </button>
            <button
              type="button"
              aria-pressed={noting}
              onClick={() => setNoting(!noting)}
            >
              Notes {noting ? "on" : "off"}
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
                  onClick={() => {
                    save({ ...state, gaveUp: true });
                    onFinish(false, "Gave up");
                  }}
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
                Show the answer
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
