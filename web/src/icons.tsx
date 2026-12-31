import type { GameId, Rating } from "../../shared/edition.ts";

export function Arrow() {
  return (
    <svg
      className="arrow"
      width="12"
      height="12"
      viewBox="0 0 18 18"
      aria-hidden="true"
    >
      <path
        d="M4 14L14 4M6 4h8v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Points down on something folded, and up once it is open. */
export function Chevron() {
  return (
    <svg
      className="chevron"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path
        d="M3 5.5l5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Tick() {
  return (
    <svg width="15" height="13" viewBox="-19 -15 38 30" aria-hidden="true">
      <path
        d="M-15 1L-4 12L16-11"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Up or down, in words by default; `sign` uses + and − where space is tight. */
export function Change({ value, sign }: { value: number; sign?: boolean }) {
  const down = value < 0;
  const word = sign ? (down ? "−" : "+") : down ? "Down " : "Up ";
  return (
    <span className={`change ${down ? "down" : "up"}`}>
      <svg width="13" height="12" viewBox="0 0 13 12" aria-hidden="true">
        <path
          d={down ? "M1 1h11L6.5 11z" : "M1 11h11L6.5 1z"}
          fill="currentColor"
          stroke="currentColor"
          strokeLinejoin="round"
        />
      </svg>
      {word}
      {Math.abs(value).toFixed(2)}%
    </span>
  );
}

const BALL: Record<Rating, number> = {
  left: 5,
  "lean-left": 11,
  center: 17,
  "lean-right": 23,
  right: 29,
};

/** A golf ball on a line: where it sits is where the outlet leans. */
export function RatingMark({ rating }: { rating: Rating }) {
  return (
    <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
      <path
        d="M2 6H32M5 3v6M17 3v6M29 3v6"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx={BALL[rating]} cy="6" r="5" fill="currentColor" />
    </svg>
  );
}

type Block = [x: number, y: number, w: number, h: number, opacity: number];

const grid = (columns: number, step: number, size: number, shades: number[]) =>
  shades.map(
    (shade, i): Block => [
      3 + (i % columns) * step,
      3 + Math.floor(i / columns) * step,
      size,
      size,
      shade,
    ],
  );

const BLOCKS: Record<Exclude<GameId, "where" | "snag">, Block[]> = {
  clumps: grid(
    4,
    10,
    8.5,
    [1, 0.3, 1, 0.3, 0.3, 1, 0.55, 0.55, 0.55, 0.3, 1, 0.3, 0.3, 0.55, 0.55, 1],
  ),
  five: [1, 0.3, 1, 0.55, 1].flatMap((shade, i): Block[] => [
    [1 + i * 8.6, 8, 7.5, 11, shade],
    [1 + i * 8.6, 23, 7.5, 11, 1],
  ]),
  crossword: grid(3, 13, 11.5, [0.3, 0.3, 1, 0.3, 0.3, 0.3, 1, 0.3, 0.3]),
  order: [
    [3, 4, 14, 7, 1],
    [3, 13.5, 22, 7, 0.75],
    [3, 23, 30, 7, 0.5],
    [3, 32.5, 38, 7, 0.3],
  ],
  sudoku: grid(3, 13, 11.5, [1, 0.3, 0.3, 0.3, 1, 1, 0.3, 1, 0.3]),
};

export function GameIcon({ id }: { id: GameId }) {
  return (
    <svg
      width="50"
      height="50"
      viewBox="0 0 44 44"
      fill="currentColor"
      aria-hidden="true"
    >
      {id === "where" ? (
        <>
          <circle
            cx="22"
            cy="22"
            r="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path d="M8 18q8-8 14 0t8 8q-4 8-10 5" opacity=".35" />
          <path d="M15 29l5-12 11-4-5 12z" />
        </>
      ) : id === "snag" ? (
        <>
          <g opacity=".3">
            {[4, 17, 30].flatMap((y) =>
              [4, 17, 30].map((x) => (
                <rect
                  key={`${x} ${y}`}
                  x={x}
                  y={y}
                  width="10"
                  height="10"
                  rx="3"
                />
              )),
            )}
          </g>
          <path
            d="M9 9H35V22H9V35H35"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        BLOCKS[id].map(([x, y, width, height, opacity]) => (
          <rect
            key={`${x} ${y}`}
            {...{ x, y, width, height, opacity }}
            rx="3"
          />
        ))
      )}
    </svg>
  );
}
