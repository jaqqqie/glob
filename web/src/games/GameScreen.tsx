import { useEffect, useRef } from "react";
import type { Day } from "../../../shared/dates.ts";
import type { GameId, Result } from "../../../shared/edition.ts";
import { GAMES } from "../games.ts";
import { Band, KnitHeading, PATTERNS } from "../knit.tsx";
import { Clumps } from "./Clumps.tsx";
import { Crossword } from "./Crossword.tsx";
import { Five } from "./Five.tsx";
import { Order } from "./Order.tsx";
import { Snag } from "./Snag.tsx";
import { Sudoku } from "./Sudoku.tsx";
import { Where } from "./Where.tsx";

export type GameProps = {
  day: Day;
  /** Called once, when the game is over. */
  onFinish: (won: boolean, detail: string) => void;
};

const SCREENS = {
  clumps: Clumps,
  five: Five,
  crossword: Crossword,
  where: Where,
  order: Order,
  sudoku: Sudoku,
  snag: Snag,
};

type Props = {
  id: GameId;
  day: Day;
  onClose: () => void;
  addResult: (result: Result) => void;
};

export function GameScreen({ id, day, onClose, addResult }: Props) {
  const Screen = SCREENS[id];
  const name = GAMES.find((game) => game.id === id)?.name ?? "";
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollTo({ top: 0, behavior: "instant" });
    top.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="game play" ref={top} tabIndex={-1}>
      <Band of={PATTERNS.play} height={PATTERNS.play.height} />
      <div className="tab">
        <KnitHeading text={name} />
        <button type="button" className="close" onClick={onClose}>
          Back
        </button>
      </div>
      <div className="game-body">
        <Screen
          day={day}
          onFinish={(won, detail) => addResult({ game: id, day, won, detail })}
        />
      </div>
    </div>
  );
}
