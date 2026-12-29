import { useCallback, useEffect, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { fiveFor, type Mark, markGuess } from "./rules.ts";
import { useSaved } from "./useSaved.ts";
import { ALLOWED } from "./words.ts";

const TRIES = 6;
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const MARK_NAMES: Record<Mark, string> = {
  hit: "right place",
  near: "wrong place",
  miss: "not in the word",
};

export function Five({ day, onFinish }: GameProps) {
  const answer = fiveFor(day);
  const [guesses, save] = useSaved<string[]>("five", day, []);
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState("");

  const won = guesses.at(-1) === answer;
  const over = won || guesses.length === TRIES;
  const marks = guesses.map((guess) => markGuess(guess, answer));

  const best = new Map<string, Mark>();
  guesses.forEach((guess, row) => {
    [...guess].forEach((letter, i) => {
      const mark = marks[row]?.[i] ?? "miss";
      const known = best.get(letter);
      if (mark === "hit" || !known || known === "miss") best.set(letter, mark);
    });
  });

  const press = useCallback(
    (key: string) => {
      if (over) return;
      setMessage("");
      if (key === "back") setTyped(typed.slice(0, -1));
      else if (key !== "enter") setTyped((typed + key).slice(0, 5));
      else if (typed.length < 5) setMessage("Five letters, please.");
      else if (!ALLOWED.has(typed)) setMessage("Not in the word list.");
      else {
        const next = [...guesses, typed];
        save(next);
        setTyped("");
        if (typed === answer) onFinish(true, `Got it in ${next.length}`);
        else if (next.length === TRIES) onFinish(false, `It was ${answer}`);
      }
    },
    [over, typed, guesses, answer, save, onFinish],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // Enter on a focused button already presses that button.
      if (event.key === "Enter" && event.target instanceof HTMLButtonElement) {
        return;
      }
      if (event.key === "Enter") press("enter");
      else if (event.key === "Backspace") press("back");
      else if (/^[a-z]$/i.test(event.key)) press(event.key.toLowerCase());
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <>
      <p className="how">
        <span className="key-mark hit">A</span> right place,{" "}
        <span className="key-mark near">B</span> wrong place
      </p>
      <ol className="guesses" aria-label="Guesses">
        {Array.from({ length: TRIES }, (_, row) => {
          const guess = guesses[row];
          const text = guess ?? (row === guesses.length ? typed : "");
          const label = guess
            ? [...guess]
                .map((l, i) => `${l} ${MARK_NAMES[marks[row]?.[i] ?? "miss"]}`)
                .join(", ")
            : text || "empty";
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: the six rows never move
            <li key={row}>
              <span className="hidden-name">{label}</span>
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`letter ${marks[row]?.[i] ?? ""}`}
                >
                  {text[i]}
                </span>
              ))}
            </li>
          );
        })}
      </ol>
      {over ? (
        <GameOver>
          <b>{won ? `Got it in ${guesses.length}` : "Not this time"}</b>
          The word was {answer.toUpperCase()}.
        </GameOver>
      ) : (
        <>
          <p className="message" role="status">
            {message}
          </p>
          <div className="keyboard">
            {ROWS.map((row, i) => (
              <div key={row}>
                {i === 2 && (
                  <button
                    type="button"
                    className="wide"
                    onClick={() => press("enter")}
                  >
                    Enter
                  </button>
                )}
                {[...row].map((letter) => {
                  const mark = best.get(letter);
                  return (
                    <button
                      type="button"
                      key={letter}
                      className={mark}
                      aria-label={
                        mark ? `${letter}, ${MARK_NAMES[mark]}` : letter
                      }
                      onClick={() => press(letter)}
                    >
                      {letter}
                    </button>
                  );
                })}
                {i === 2 && (
                  <button
                    type="button"
                    className="wide"
                    aria-label="Delete"
                    onClick={() => press("back")}
                  >
                    Del
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
