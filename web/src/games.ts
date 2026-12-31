import type { GameId, Result } from "../../shared/edition.ts";

export type Game = { id: GameId; name: string; about: string };

export const GAMES: Game[] = [
  { id: "clumps", name: "Clumps", about: "16 words, 4 hidden groups" },
  { id: "five", name: "Five", about: "Guess the word in six" },
  { id: "crossword", name: "Mini crossword", about: "5 by 5, new clues daily" },
  { id: "where", name: "Where on Glob", about: "Find the country" },
  { id: "order", name: "Before or After", about: "Put events in order" },
  { id: "sudoku", name: "Mini sudoku", about: "6 by 6" },
  { id: "snag", name: "Snag", about: "Find the hidden thread" },
];

export const isDone = (game: Game, results: Result[]) =>
  results.some((result) => result.game === game.id);

export const nextGame = (results: Result[]) =>
  GAMES.find((game) => !isDone(game, results));

export const doneCount = (results: Result[]) =>
  `${GAMES.filter((game) => isDone(game, results)).length} of ${GAMES.length} done`;
