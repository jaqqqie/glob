import type { Edition, GameId, Page } from "../../shared/edition.ts";
import { Hello } from "./Hello.tsx";
import { ARGYLE, Band, KnitHeading, Rib } from "./knit.tsx";
import { Money } from "./Money.tsx";
import { News } from "./News.tsx";
import { Play } from "./Play.tsx";
import { Tech } from "./Tech.tsx";

type Props = {
  page: Page;
  edition: Edition;
  onOpen: (game: GameId) => void;
};

export function DailyPage({ page, edition, onOpen }: Props) {
  return (
    <>
      <Hello page={page} edition={edition} />
      <Play results={page.results} onOpen={onOpen} />
      <News regions={edition.news} date={edition.date} today={page.today} />
      <Money money={page.money} business={edition.business} />
      <Tech
        top={edition.techStories}
        groups={edition.tech}
        today={edition.date}
      />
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
