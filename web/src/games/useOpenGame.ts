import { useCallback, useEffect, useRef, useState } from "react";
import type { Day } from "../../../shared/dates.ts";
import type { GameId } from "../../../shared/edition.ts";
import { GAMES } from "../games.ts";

const fromAddress = () =>
  GAMES.find((game) => location.hash === `#game-${game.id}`)?.id ?? null;

type OpenGame = { id: GameId; day: Day };

/**
 * The open game is part of the address, so the back swipe closes it. It keeps the day it was opened on, so
 * midnight doesn't take it away.
 */
export function useOpenGame(today: Day) {
  const latest = useRef(today);
  latest.current = today;
  const [game, setGame] = useState<OpenGame | null>(() => {
    const id = fromAddress();
    return id && { id, day: today };
  });
  const place = useRef(0);
  const opened = useRef(false);

  useEffect(() => {
    const update = () => {
      const id = fromAddress();
      setGame(id && { id, day: latest.current });
    };
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);

  useEffect(() => {
    // The page was gone while the game was open, so the browser can't put the scroll back itself.
    if (game === null && opened.current) {
      scrollTo({ top: place.current, behavior: "instant" });
      opened.current = false;
    }
  }, [game]);

  const open = useCallback((id: GameId) => {
    place.current = scrollY;
    opened.current = true;
    history.pushState(null, "", `#game-${id}`);
    setGame({ id, day: latest.current });
  }, []);

  const close = useCallback(() => {
    if (opened.current) history.back();
    else {
      // The app was started again on a game, so there is nothing to go back to.
      history.replaceState(null, "", location.pathname + location.search);
      setGame(null);
    }
  }, []);

  return { game, open, close };
}
