import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import { pause, useNudge } from "./motion.ts";
import { fiveFor, type Mark, markGuess } from "./rules.ts";
import { useToast } from "./Toast.tsx";
import { useSaved } from "./useSaved.ts";
import { ALLOWED } from "./words.ts";

const TRIES = 6;
/** Until the last letter of a row has turned over; the times are in style.css. */
const FLIP = 5 * 220 + 300;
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
  const [flipping, setFlipping] = useState(false);
  const [toast, say] = useToast();
  const [board, shake] = useNudge<HTMLOListElement>();

  const won = guesses.at(-1) === answer;
  const over = won || guesses.length === TRIES;
  const marks = guesses.map((guess) => markGuess(guess, answer));

  const best = new Map<string, Mark>();
  // The keys take their colours once the row is open.
  guesses.slice(0, flipping ? -1 : undefined).forEach((guess, row) => {
    [...guess].forEach((letter, i) => {
      const mark = marks[row]?.[i] ?? "miss";
      const known = best.get(letter);
      if (mark === "hit" || !known || known === "miss") best.set(letter, mark);
    });
  });

  const press = useCallback(
    (key: string) => {
      if (over || flipping) return;
      const refuse = (why: string) => {
        shake(".typing");
        say(why);
      };
      if (key === "back") setTyped(typed.slice(0, -1));
      else if (key !== "enter") setTyped((typed + key).slice(0, 5));
      else if (typed.length < 5) refuse("Five letters, please");
      else if (!ALLOWED.has(typed)) refuse("Not in the word list");
      else {
        const next = [...guesses, typed];
        save(next);
        setTyped("");
        if (typed === answer) onFinish(true, `Got it in ${next.length}`);
        else if (next.length === TRIES) onFinish(false, `It was ${answer}`);
        setFlipping(true);
        pause(FLIP).then(() => setFlipping(false));
      }
    },
    [over, flipping, typed, guesses, answer, save, onFinish, say, shake],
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
      {toast}
      <p className="how marks">
        <span className="letter hit">A</span> right place
        <span className="letter near">B</span> wrong place
        <span className="letter miss">C</span> not there
      </p>
      <ol className="guesses" aria-label="Guesses" ref={board}>
        {Array.from({ length: TRIES }, (_, row) => {
          const guess = guesses[row];
          const text = guess ?? (row === guesses.length ? typed : "");
          const label = guess
            ? [...guess]
                .map((l, i) => `${l} ${MARK_NAMES[marks[row]?.[i] ?? "miss"]}`)
                .join(", ")
            : text || "empty";
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: the six rows never move
              key={row}
              className={[
                row === guesses.length && "typing",
                flipping && row === guesses.length - 1 && "flip",
                won && !flipping && row === guesses.length - 1 && "dance",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="hidden-name">{label}</span>
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`letter ${marks[row]?.[i] ?? (text[i] ? "typed" : "")}`}
                  style={{ "--turn": i } as CSSProperties}
                >
                  {text[i]}
                </span>
              ))}
            </li>
          );
        })}
      </ol>
      {over && !flipping ? (
        <GameOver>
          <b>{won ? `Got it in ${guesses.length}` : "Not this time"}</b>
          The word was {answer.toUpperCase()}.
        </GameOver>
      ) : (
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
                  <svg
                    width="26"
                    height="20"
                    viewBox="0 0 26 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M8 2h16v16H8L2 10zM12 7l7 6M19 7l-7 6" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
