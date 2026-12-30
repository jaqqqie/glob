import { type CSSProperties, useMemo, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { pause, useGlide, useNudge } from "./motion.ts";
import { type Clump, checkClump, clumpsFor } from "./rules.ts";
import { Dots, useToast } from "./Toast.tsx";
import { useSaved } from "./useSaved.ts";

const MISTAKES = 4;

type State = { found: string[]; mistakes: number; tried: string[] };

const mistakeWords = (n: number) =>
  n === 0 ? "No mistakes" : `${n} ${n === 1 ? "mistake" : "mistakes"}`;

/** Every clump to show in the end: the found ones in the order they were found, then what was missed. */
function solved(clumps: Clump[], { found, mistakes }: State) {
  const missed = clumps.filter((clump) => !found.includes(clump.title));
  return [
    ...found.flatMap((title) => clumps.find((c) => c.title === title) ?? []),
    ...(mistakes >= MISTAKES ? missed : []),
  ];
}

export function Clumps({ day, onFinish }: GameProps) {
  const puzzle = useMemo(() => clumpsFor(day), [day]);
  const [state, save] = useSaved<State>("clumps", day, {
    found: [],
    mistakes: 0,
    tried: [],
  });
  const [words, setWords] = useState(puzzle.words);
  const [picked, setPicked] = useState<string[]>([]);
  // A guess is saved at once. What the screen shows of it follows the animation.
  const [bars, setBars] = useState(() => solved(puzzle.clumps, state).length);
  const [dots, setDots] = useState(MISTAKES - state.mistakes);
  const [hopping, setHopping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, say] = useToast();
  const [board, shake] = useNudge<HTMLDivElement>();
  useGlide(board);

  const { found, mistakes, tried } = state;
  const lost = mistakes >= MISTAKES;
  const shown = solved(puzzle.clumps, state).slice(0, bars);
  const left = words.filter(
    (word) => !shown.some((clump) => clump.words.includes(word)),
  );

  const toggle = (word: string) => {
    if (busy) return;
    if (picked.includes(word)) setPicked(picked.filter((w) => w !== word));
    else if (picked.length < 4) setPicked([...picked, word]);
  };

  /** Brings a clump's words together at the top, then turns them into a bar. */
  const gather = async (clump: Clump) => {
    setWords((all) => [
      ...clump.words,
      ...all.filter((word) => !clump.words.includes(word)),
    ]);
    await pause(380);
    setPicked([]);
    setBars((n) => n + 1);
  };

  const submit = async () => {
    if (busy) return;
    const key = picked.toSorted().join(" ");
    if (tried.includes(key)) {
      shake("[aria-pressed=true]");
      say("You already tried those four");
      return;
    }
    const { hit, most } = checkClump(puzzle.clumps, picked);
    const next: State = hit
      ? { ...state, found: [...found, hit.title] }
      : { ...state, mistakes: mistakes + 1, tried: [...tried, key] };
    save(next);
    if (next.found.length === 4) onFinish(true, mistakeWords(mistakes));
    if (next.mistakes === MISTAKES) {
      onFinish(false, `Found ${found.length} of 4`);
    }

    setBusy(true);
    setHopping(true);
    await pause(620);
    setHopping(false);
    if (hit) await gather(hit);
    else {
      shake("[aria-pressed=true]");
      setDots(MISTAKES - next.mistakes);
      say(most === 3 ? "One away" : "Not a clump");
      if (next.mistakes === MISTAKES) {
        await pause(900);
        setPicked([]);
        for (const clump of solved(puzzle.clumps, next).slice(found.length)) {
          await gather(clump);
          await pause(350);
        }
      }
    }
    setBusy(false);
  };

  const shuffleWords = () =>
    setWords(
      words
        .map((word) => ({ word, at: Math.random() }))
        .sort((a, b) => a.at - b.at)
        .map(({ word }) => word),
    );

  return (
    <>
      {toast}
      <p className="how">Find four groups of four words.</p>
      <div className="board" ref={board}>
        {shown.map((clump) => (
          <div
            className={`clump level-${puzzle.clumps.indexOf(clump) + 1}`}
            key={clump.title}
          >
            <b>{clump.title}</b>
            <span>{clump.words.join(", ")}</span>
          </div>
        ))}
        <div className="words">
          {left.map((word) => (
            <button
              type="button"
              key={word}
              data-glide={word}
              aria-pressed={picked.includes(word)}
              className={[
                word.length > 7 && "long",
                hopping && picked.includes(word) && "hop",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--turn": left.indexOf(word) % 4 } as CSSProperties}
              onClick={() => toggle(word)}
            >
              {word}
            </button>
          ))}
        </div>
      </div>
      {bars === 4 ? (
        <GameOver>
          <b>{lost ? "Out of mistakes" : "All four found"}</b>
          {mistakeWords(mistakes)}
        </GameOver>
      ) : (
        <>
          <Dots name="Mistakes left" left={dots} of={MISTAKES} />
          <div className="actions">
            <button type="button" disabled={busy} onClick={shuffleWords}>
              Shuffle
            </button>
            <button
              type="button"
              disabled={busy || picked.length === 0}
              onClick={() => setPicked([])}
            >
              Deselect
            </button>
            <button
              type="button"
              className="go-button"
              disabled={busy || picked.length !== 4}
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
