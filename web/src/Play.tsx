import type { GameId, Result } from "../../shared/edition.ts";
import { doneCount, GAMES, type Game, isDone, nextGame } from "./games.ts";
import { GameIcon, Tick } from "./icons.tsx";
import { Section } from "./Section.tsx";

type Props = { results: Result[]; onOpen: (game: GameId) => void };

export function Play({ results, onOpen }: Props) {
  const next = nextGame(results);
  const outcome = (game: Game) => {
    const result = results.find((each) => each.game === game.id);
    return result && (result.detail || "Done");
  };
  return (
    <Section
      id="play"
      name="Play"
      beside={() => <span className="now">{doneCount(results)}</span>}
    >
      {next ? (
        <button
          type="button"
          className="main-button"
          onClick={() => onOpen(next.id)}
        >
          <span>
            Play {next.name}
            <small>{next.about}</small>
          </span>
          <GameIcon id={next.id} />
        </button>
      ) : (
        <p>All done for today.</p>
      )}
      <div className="games">
        {GAMES.filter((game) => game !== next).map((game) => (
          <button
            type="button"
            key={game.id}
            className={isDone(game, results) ? "done" : undefined}
            onClick={() => onOpen(game.id)}
          >
            {game.name}
            <small>
              {isDone(game, results) && <Tick />}
              {outcome(game) ?? "Not yet"}
            </small>
          </button>
        ))}
      </div>
    </Section>
  );
}
