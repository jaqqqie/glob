import { useCallback, useState } from "react";
import type { Day } from "../../../shared/dates.ts";
import type { GameId } from "../../../shared/edition.ts";
import { read, write } from "../storage.ts";
import { sampleFrom } from "../view.ts";

type Saved<T> = { day: Day; state: T };

/** A game's progress, kept on the phone until the next day's puzzle. */
export function useSaved<T>(game: GameId, day: Day, start: T) {
  // Trying a game on the sample page must not touch the real one.
  const key = `${sampleFrom(location.search) ? "sample-" : ""}game-${game}`;
  const [state, setState] = useState<T>(() => {
    const saved = read<Saved<T>>(key);
    return saved?.day === day ? saved.state : start;
  });
  const save = useCallback(
    (next: T) => {
      write(key, { day, state: next });
      setState(next);
    },
    [key, day],
  );
  return [state, save] as const;
}
