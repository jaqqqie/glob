import { Hello } from "./Hello.tsx";
import { ARGYLE, Band, KnitHeading, Rib } from "./knit.tsx";
import { Money } from "./Money.tsx";
import { News } from "./News.tsx";
import { NoteProvider } from "./Note.tsx";
import { Play } from "./Play.tsx";
import { sampleEdition } from "./sample.ts";
import { Tech } from "./Tech.tsx";
import { type View, viewFrom } from "./view.ts";
import { Waiting } from "./Waiting.tsx";

function DailyPage({ day }: { day: View["day"] }) {
  const edition = sampleEdition(day);
  return (
    <>
      <Hello edition={edition} />
      <Play games={edition.games} />
      <News regions={edition.news} />
      <Money money={edition.money} />
      <Tech groups={edition.tech} today={edition.date} />
      <footer className="foot">
        <div className="end">
          <KnitHeading text="The end" />
          <p>Next edition tomorrow morning.</p>
        </div>
        <Rib color="var(--yarn-yellow)" />
        <Band of={ARGYLE} height={ARGYLE.height} />
      </footer>
    </>
  );
}

export function App() {
  const { day, state } = viewFrom(location.search);
  return (
    <NoteProvider>
      <main className="page">
        <p className="sample-strip">
          Sample content. Every headline and price is invented.
        </p>
        {state === "edition" ? (
          <DailyPage day={day} />
        ) : (
          <Waiting state={state} />
        )}
      </main>
    </NoteProvider>
  );
}
