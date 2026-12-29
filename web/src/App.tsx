import { type ReactNode, useState } from "react";
import { type Day, dayIn } from "../../shared/dates.ts";
import { DailyPage } from "./DailyPage.tsx";
import { GameScreen } from "./games/GameScreen.tsx";
import { useOpenGame } from "./games/useOpenGame.ts";
import { NoteProvider } from "./Note.tsx";
import { samplePage } from "./sample.ts";
import { usePage } from "./usePage.ts";
import { sampleFrom } from "./view.ts";
import { Waiting } from "./Waiting.tsx";

function Frame({ strip, children }: { strip?: string; children: ReactNode }) {
  return (
    <main className={strip ? "page with-strip" : "page"}>
      {strip && <p className="strip">{strip}</p>}
      {children}
    </main>
  );
}

const clock = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

function LivePage() {
  const { page, offlineSince, loading, reload, addResult } = usePage(true);
  const [readOldOn, setReadOldOn] = useState<Day | null>(null);
  const { game, open, close } = useOpenGame(page?.today ?? dayIn(new Date()));

  if (game) {
    return (
      <Frame>
        <GameScreen
          key={game.id + game.day}
          {...game}
          onClose={close}
          addResult={addResult}
        />
      </Frame>
    );
  }
  if (!page) {
    return (
      <Frame>
        {loading ? (
          <Waiting state="loading" />
        ) : (
          <Waiting state="offline" onAction={reload} />
        )}
      </Frame>
    );
  }
  const { edition, today } = page;
  const isOld = edition?.date !== today;
  if (!edition || (isOld && readOldOn !== today && !offlineSince)) {
    return (
      <Frame>
        {loading ? (
          <Waiting state="loading" />
        ) : (
          <Waiting
            state="not-ready"
            lastDay={edition?.date}
            onAction={() => setReadOldOn(today)}
          />
        )}
      </Frame>
    );
  }
  return (
    <Frame
      {...(offlineSince && {
        strip: `No connection. Saved ${clock.format(offlineSince)}.`,
      })}
    >
      <DailyPage page={page} edition={edition} onOpen={open} />
    </Frame>
  );
}

function SamplePage({ sample }: { sample: ReturnType<typeof sampleFrom> }) {
  const [page, setPage] = useState(() =>
    samplePage(sample && "day" in sample ? sample.day : "smug"),
  );
  const { game, open, close } = useOpenGame(page.today);
  const content = () => {
    if (game) {
      return (
        <GameScreen
          key={game.id}
          {...game}
          onClose={close}
          addResult={(result) =>
            setPage({ ...page, results: [...page.results, result] })
          }
        />
      );
    }
    if (sample && "state" in sample) {
      return <Waiting state={sample.state} lastDay="2026-10-14" />;
    }
    return (
      page.edition && (
        <DailyPage page={page} edition={page.edition} onOpen={open} />
      )
    );
  };
  return (
    <Frame strip="Sample content. Every headline and price is invented.">
      {content()}
    </Frame>
  );
}

export function App() {
  const [sample] = useState(() => sampleFrom(location.search));
  return (
    <NoteProvider>
      {sample ? <SamplePage sample={sample} /> : <LivePage />}
    </NoteProvider>
  );
}
