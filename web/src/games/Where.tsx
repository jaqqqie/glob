import { useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import {
  ALL_COUNTRIES,
  type Country,
  countryFor,
  simple,
  wayName,
  wayTo,
} from "./rules.ts";
import { useSaved } from "./useSaved.ts";

const TRIES = 6;

const find = (name: string) =>
  ALL_COUNTRIES.find((country) => country.name === name);

function matches(typed: string, guessed: string[]) {
  const text = simple(typed.trim());
  if (!text) return [];
  const rank = ({ search }: Country) =>
    search.startsWith(text) ? 0 : search.includes(` ${text}`) ? 1 : 2;
  return ALL_COUNTRIES.filter(
    (country) =>
      country.search.includes(text) && !guessed.includes(country.name),
  )
    .toSorted((a, b) => rank(a) - rank(b))
    .slice(0, 5);
}

export function Where({ day, onFinish }: GameProps) {
  const answer = countryFor(day);
  const [guesses, save] = useSaved<string[]>("where", day, []);
  const [typed, setTyped] = useState("");
  const won = guesses.at(-1) === answer.name;
  const over = won || guesses.length === TRIES;

  const guess = (name: string) => {
    const next = [...guesses, name];
    save(next);
    setTyped("");
    if (name === answer.name) onFinish(true, `Got it in ${next.length}`);
    else if (next.length === TRIES) onFinish(false, `It was ${answer.name}`);
  };

  return (
    <>
      <p className="how">
        Guess today’s country. Each guess shows how far off you are and which
        way to go.
      </p>
      <ol className="places">
        {guesses.map((name) => {
          const from = find(name);
          if (!from) return null;
          const { miles, degrees } = wayTo(from, answer);
          const right = name === answer.name;
          return (
            <li key={name} className={right ? "right" : undefined}>
              <b>{name}</b>
              {right ? (
                <span>That’s it</span>
              ) : (
                <span>
                  {miles.toLocaleString("en-US")} mi {wayName(degrees)}
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    aria-hidden="true"
                    style={{ transform: `rotate(${degrees}deg)` }}
                  >
                    <path
                      d="M11 2L18 19L11 15L4 19Z"
                      fill="currentColor"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {over ? (
        <GameOver>
          <b>{won ? `Got it in ${guesses.length}` : "Not this time"}</b>
          It was {answer.name}.
        </GameOver>
      ) : (
        <div className="find">
          <label htmlFor="country">
            Guess {guesses.length + 1} of {TRIES}
          </label>
          <input
            id="country"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type a country"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
          {matches(typed, guesses).map(({ name }) => (
            <button type="button" key={name} onClick={() => guess(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
