import { useMemo, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { type Clump, checkClump, clumpsFor } from "./rules.ts";
import { useSaved } from "./useSaved.ts";

const MISTAKES = 4;

type State = { found: string[]; mistakes: number; tried: string[] };

const mistakeWords = (n: number) =>
  n === 0 ? "No mistakes" : `${n} ${n === 1 ? "mistake" : "mistakes"}`;

export function Clumps({ day, onFinish }: GameProps) {
  const puzzle = useMemo(() => clumpsFor(day), [day]);
  const [state, save] = useSaved<State>("clumps", day, {
    found: [],
    mistakes: 0,
    tried: [],
  });
  const [words, setWords] = useState(puzzle.words);
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const { found, mistakes, tried } = state;
  const lost = mistakes >= MISTAKES;
  const over = lost || found.length === 4;
  const inOrder = (titles: string[]) =>
    titles.flatMap(
      (title) => puzzle.clumps.find((clump) => clump.title === title) ?? [],
    );
  const shown: Clump[] = [
    ...inOrder(found),
    ...(lost ? puzzle.clumps.filter((c) => !found.includes(c.title)) : []),
  ];
  const left = words.filter(
    (word) => !shown.some((clump) => clump.words.includes(word)),
  );

  const toggle = (word: string) => {
    setMessage("");
    if (picked.includes(word)) setPicked(picked.filter((w) => w !== word));
    else if (picked.length < 4) setPicked([...picked, word]);
  };

  const submit = () => {
    const key = picked.toSorted().join(" ");
    if (tried.includes(key)) {
      setMessage("You already tried those four.");
      return;
    }
    const { hit, most } = checkClump(puzzle.clumps, picked);
    if (hit) {
      const next = { ...state, found: [...found, hit.title] };
      save(next);
      setPicked([]);
      setMessage("");
      if (next.found.length === 4) onFinish(true, mistakeWords(mistakes));
      return;
    }
    const next = { ...state, mistakes: mistakes + 1, tried: [...tried, key] };
    save(next);
    setMessage(most === 3 ? "One away." : "Not a clump.");
    if (next.mistakes === MISTAKES) {
      setPicked([]);
      onFinish(false, `Found ${found.length} of 4`);
    }
  };

  return (
    <>
      <p className="how">Find four groups of four words.</p>
      {shown.map((clump) => (
        <div className="clump" key={clump.title}>
          <b>{clump.title}</b>
          <span>{clump.words.join(", ")}</span>
        </div>
      ))}
      <div className="words">
        {left.map((word) => (
          <button
            type="button"
            key={word}
            aria-pressed={picked.includes(word)}
            className={word.length > 7 ? "long" : undefined}
            onClick={() => toggle(word)}
          >
            {word}
          </button>
        ))}
      </div>
      {over ? (
        <GameOver>
          <b>{lost ? "Out of mistakes" : "All four found"}</b>
          {mistakeWords(mistakes)}
        </GameOver>
      ) : (
        <>
          <p className="message" role="status">
            {message || `Mistakes left: ${MISTAKES - mistakes}`}
          </p>
          <div className="actions">
            <button
              type="button"
              onClick={() =>
                setWords(
                  words
                    .map((word) => ({ word, at: Math.random() }))
                    .sort((a, b) => a.at - b.at)
                    .map(({ word }) => word),
                )
              }
            >
              Shuffle
            </button>
            <button
              type="button"
              className="go-button"
              disabled={picked.length !== 4}
              onClick={submit}
            >
              Check
            </button>
          </div>
        </>
      )}
    </>
  );
}
