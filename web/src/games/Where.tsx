import { type FormEvent, useState } from "react";
import { GameOver } from "./GameOver.tsx";
import type { GameProps } from "./GameScreen.tsx";
import {
  ALL_COUNTRIES,
  type Country,
  closeness,
  countryFor,
  simple,
  wayName,
  wayTo,
} from "./rules.ts";
import { SHAPES } from "./shapes.ts";
import { useToast } from "./Toast.tsx";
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

function Guess({ name, answer }: { name: string; answer: Country }) {
  const from = find(name);
  if (!from) return null;
  const { miles, degrees } = wayTo(from, answer);
  const right = name === answer.name;
  return (
    <li className={right ? "right" : "guess"}>
      <b>{name}</b>
      {right ? (
        <span>That’s it</span>
      ) : (
        <>
          <span>
            {miles.toLocaleString("en-US")} mi{" "}
            <span className="hidden-name">{wayName(degrees)}</span>
          </span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 22 22"
            aria-hidden="true"
            style={{ transform: `rotate(${degrees}deg)` }}
          >
            <path d="M11 2L18 19L11 15L4 19Z" fill="currentColor" />
          </svg>
        </>
      )}
      <span className="close-by">{right ? 100 : closeness(miles)}%</span>
    </li>
  );
}

export function Where({ day, onFinish }: GameProps) {
  const answer = countryFor(day);
  const [guesses, save] = useSaved<string[]>("where", day, []);
  const [typed, setTyped] = useState("");
  const [toast, say] = useToast();
  const won = guesses.at(-1) === answer.name;
  const over = won || guesses.length === TRIES;
  const options = matches(typed, guesses);

  const guess = (name: string) => {
    const next = [...guesses, name];
    save(next);
    setTyped("");
    if (name === answer.name) onFinish(true, `Got it in ${next.length}`);
    else if (next.length === TRIES) onFinish(false, `It was ${answer.name}`);
  };

  const enter = (event: FormEvent) => {
    event.preventDefault();
    const [first] = options;
    const text = simple(typed.trim());
    const again =
      guesses.find((name) => simple(name) === text) ??
      (first ? undefined : matches(typed, [])[0]?.name);
    if (again) say(`You already guessed ${again}`);
    else if (first) guess(first.name);
    else if (text) say("No country by that name");
  };

  return (
    <>
      <p className="how">Which country is this? The arrow points the way.</p>
      <svg
        className="shape"
        viewBox="-4 -4 208 208"
        role="img"
        aria-label="The outline of today’s country"
      >
        <path d={SHAPES[answer.name]} fillRule="evenodd" />
      </svg>
      <ol className="places">
        {Array.from({ length: TRIES }, (_, i) => {
          const name = guesses[i];
          return name ? (
            <Guess key={name} name={name} answer={answer} />
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: an empty place is only its number
            <li key={i} className="empty-place" aria-hidden="true" />
          );
        })}
      </ol>
      {over ? (
        <GameOver>
          <b>{won ? `Got it in ${guesses.length}` : "Not this time"}</b>
          It was {answer.name}.
        </GameOver>
      ) : (
        <form className="find" onSubmit={enter}>
          {toast}
          {options.length > 0 && (
            <div className="options">
              {options.map(({ name }) => (
                <button type="button" key={name} onClick={() => guess(name)}>
                  {name}
                </button>
              ))}
            </div>
          )}
          <input
            type="text"
            aria-label={`Guess ${guesses.length + 1}`}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={`Guess ${guesses.length + 1} of ${TRIES}`}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </form>
      )}
    </>
  );
}
