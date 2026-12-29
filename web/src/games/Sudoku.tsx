import { useMemo, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { clashes, type Grid, sudokuFor } from "./rules.ts";
import { useSaved } from "./useSaved.ts";

type State = { grid: Grid; gaveUp: boolean };

export function Sudoku({ day, onFinish }: GameProps) {
  const { given, answer } = useMemo(() => sudokuFor(day), [day]);
  const [state, save] = useSaved<State>("sudoku", day, {
    grid: given,
    gaveUp: false,
  });
  const [cell, setCell] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const { gaveUp } = state;
  const grid = gaveUp ? answer : state.grid;
  const wrong = clashes(grid);
  // One answer, so a full grid without repeats is it.
  const solved = !gaveUp && grid.every(Boolean) && wrong.length === 0;
  const over = solved || gaveUp;

  const put = (value: number) => {
    if (cell === null || given[cell] || over) return;
    const next = [...grid];
    next[cell] = value;
    save({ grid: next, gaveUp: false });
    if (next.every(Boolean) && clashes(next).length === 0) {
      onFinish(true, "Solved");
    }
  };

  return (
    <>
      <p className="how">
        Every row, column and box has 1 to 6, once each. Tap a cell, then a
        number.
      </p>
      <div className="sudoku">
        {grid.map((value, i) => {
          const clash = wrong.includes(i) && !given[i];
          return (
            <button
              type="button"
              // biome-ignore lint/suspicious/noArrayIndexKey: the cells never move
              key={i}
              className={[given[i] && "given", clash && "clash"]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={cell === i}
              aria-label={`Row ${Math.floor(i / 6) + 1}, column ${(i % 6) + 1}, ${value || "empty"}${clash ? ", repeated" : ""}`}
              disabled={over || !!given[i]}
              onClick={() => setCell(i)}
            >
              {value || ""}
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
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                type="button"
                key={n}
                disabled={cell === null}
                onClick={() => put(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={cell === null}
              onClick={() => put(0)}
            >
              Clear
            </button>
          </div>
          <div className="actions">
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
              <button type="button" onClick={() => setAsking(true)}>
                Show the answer
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
