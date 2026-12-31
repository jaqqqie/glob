import type { ReactNode } from "react";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

type Props = {
  onLetter: (letter: string) => void;
  onBack: () => void;
  /** Without it there is no Enter key. */
  onEnter?: () => void;
  /** What is known about a letter: its colour, and the same in words. */
  known?: (letter: string) => { look: string; says: string } | undefined;
};

/** The letters on the screen, laid out like the phone's own. */
export function Keyboard({ onLetter, onBack, onEnter, known }: Props) {
  const wide = (name: string, onClick: () => void, shows: ReactNode) => (
    <button type="button" className="wide" aria-label={name} onClick={onClick}>
      {shows}
    </button>
  );
  return (
    <div className="keyboard">
      {ROWS.map((row, i) => (
        <div key={row}>
          {i === 2 && onEnter && wide("Enter", onEnter, "Enter")}
          {[...row].map((letter) => {
            const fact = known?.(letter);
            return (
              <button
                type="button"
                key={letter}
                className={fact?.look}
                aria-label={fact ? `${letter}, ${fact.says}` : letter}
                onClick={() => onLetter(letter)}
              >
                {letter}
              </button>
            );
          })}
          {i === 2 &&
            wide(
              "Delete",
              onBack,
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
              </svg>,
            )}
        </div>
      ))}
    </div>
  );
}
