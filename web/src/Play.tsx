import { type Game, nextGame } from "./edition.ts";
import { GameIcon, Tick } from "./icons.tsx";
import { useNote } from "./Note.tsx";
import { Section } from "./Section.tsx";

export const doneCount = (games: Game[]) =>
  `${games.filter((game) => game.done).length} of ${games.length} done`;

export function Play({ games }: { games: Game[] }) {
  const note = useNote();
  const next = nextGame(games);
  const open = (game: Game) => note(`${game.name} isn’t built yet.`);
  return (
    <Section
      id="play"
      name="Play"
      beside={() => <span className="now">{doneCount(games)}</span>}
    >
      {next ? (
        <button
          type="button"
          className="main-button"
          onClick={() => open(next)}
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
        {games
          .filter((game) => game !== next)
          .map((game) => (
            <button
              type="button"
              key={game.id}
              className={game.done ? "done" : undefined}
              onClick={() => open(game)}
            >
              {game.name}
              <small>
                {game.done && <Tick />}
                {game.done ? "Done" : "Not yet"}
              </small>
            </button>
          ))}
      </div>
    </Section>
  );
}
