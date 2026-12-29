import { type Day, weekday } from "../../shared/dates.ts";
import { Glob } from "./Glob.tsx";
import { TopBand } from "./Hello.tsx";
import { Band, PATTERNS, type SectionId } from "./knit.tsx";
import { useNote } from "./Note.tsx";
import type { WaitingState } from "./view.ts";

type Screen = { title: string; text: string; button?: string };

function screen(state: WaitingState, lastDay?: Day): Screen {
  switch (state) {
    case "loading":
      return {
        title: "Getting this morning’s edition",
        text: "It should take a second or two.",
      };
    case "not-ready":
      return {
        title: "Today’s edition isn’t ready",
        text: "It’s made once each morning, soon after 5:30.",
        ...(lastDay && { button: `Read ${weekday(lastDay)}’s` }),
      };
    case "offline":
      return {
        title: "Can’t reach your home server",
        text: "Check that Tailscale is on, then try again.",
        button: "Try again",
      };
  }
}

function LooseYarn() {
  return (
    <svg
      className="loose-yarn"
      width="230"
      height="70"
      viewBox="0 0 230 70"
      aria-hidden="true"
    >
      <path
        d="M20 0C20 34 60 10 56 34S14 46 34 28 92 20 104 40 150 52 142 30 116 30 128 46 176 52 190 38"
        fill="none"
        stroke="var(--yarn-yellow)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Props = {
  state: WaitingState;
  /** The newest edition there is, if any. */
  lastDay?: Day | undefined;
  onAction?: () => void;
};

/** The screens shown when there is no edition to read. */
export function Waiting({ state, lastDay, onAction }: Props) {
  const note = useNote();
  const { title, text, button } = screen(state, lastDay);
  return (
    <>
      <TopBand />
      <div className="waiting">
        {state === "offline" && <LooseYarn />}
        <Glob mood={state === "offline" ? "puzzled" : "asleep"} width={132} />
        <h1>{title}</h1>
        <p>{text}</p>
        {button && (
          <button
            type="button"
            className="main-button"
            onClick={
              onAction ?? (() => note("Sample screen: this does nothing."))
            }
          >
            {button}
          </button>
        )}
      </div>
      {state === "loading" && (
        <>
          <div className="knitting">
            <Band of={PATTERNS.play} height={PATTERNS.play.height} />
          </div>
          <div className="blank" aria-hidden="true">
            {(Object.keys(PATTERNS) as SectionId[]).map((id) => (
              <span key={id} className={id} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
