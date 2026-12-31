import type { DatabaseSync } from "node:sqlite";
import { type Day, dayIn } from "../shared/dates.ts";
import type {
  Edition,
  Item,
  ItemGroup,
  Region,
  Stale,
  Story,
} from "../shared/edition.ts";
import { HACKER_NEWS } from "./collect.ts";
import {
  byBreadth,
  groupItems,
  type NewsItem,
  toStory,
  words,
} from "./group.ts";
import { RATINGS, type Section, SOURCES, type Source } from "./sources.ts";

const HOUR = 3600_000;
const STORIES = 5;
/** How many business or tech stories to show when there is no writer to choose them. */
const FALLBACK = 6;

type Row = {
  url: string;
  title: string;
  summary: string;
  detail: string | null;
  published_at: number;
};

const inSection = (...sections: Section[]) =>
  SOURCES.filter((source) => sections.includes(source.section));

function status(db: DatabaseSync, id: string) {
  const row = db
    .prepare("SELECT ok_at, error FROM sources WHERE id = ?")
    .get(id);
  return {
    failed: !row || row.error !== null,
    okAt: row?.ok_at ? Number(row.ok_at) : null,
  };
}

function rows(db: DatabaseSync, source: string, since: number, now: number) {
  return db
    .prepare(
      `SELECT url, title, summary, detail, published_at FROM items
       WHERE source = ? AND published_at > ? AND published_at <= ?
       ORDER BY published_at DESC, position`,
    )
    .all(source, since, now) as Row[];
}

/** A ranked list as it was at its last good fetch, without what has dropped off it since. */
function ranking(db: DatabaseSync, source: string) {
  return db
    .prepare(
      `SELECT url, title, summary, detail, published_at FROM items
       WHERE source = ? AND seen_at = (SELECT ok_at FROM sources WHERE id = source)
       ORDER BY position`,
    )
    .all(source) as Row[];
}

function newsItems(
  db: DatabaseSync,
  sources: Source[],
  now: number,
  hours = 30,
): NewsItem[] {
  const found = new Map<string, NewsItem>();
  for (const { id, outlet, section } of sources) {
    for (const row of rows(db, id, now - hours * HOUR, now)) {
      const item: NewsItem = {
        outlet,
        section,
        rating: RATINGS[outlet] ?? null,
        title: row.title,
        summary: row.summary,
        url: row.url,
        publishedAt: row.published_at,
      };
      // An outlet lists some stories in both its World and US feeds.
      const key = `${outlet} ${row.title}`;
      if (!found.has(key)) found.set(key, item);
    }
  }
  return [...found.values()];
}

/** Too common in US politics to say what a story is about. */
const NOT_A_SUBJECT = new Set(words("Trump US president America American"));

/** What a story is about: words most of its headlines share. */
function subjects(group: NewsItem[]) {
  const count = new Map<string, number>();
  for (const item of group) {
    for (const word of new Set(words(item.title))) {
      count.set(word, (count.get(word) ?? 0) + 1);
    }
  }
  return [...count]
    .filter(([word, n]) => n > group.length / 2 && !NOT_A_SUBJECT.has(word))
    .map(([word]) => word);
}

/**
 * The broadest stories first, with two corrections:
 * - At most two share a subject while there are others. On a big news day one event would otherwise fill the
 *   page with its side stories.
 * - Among stories only one outlet has, outlets take turns. Newest-first would favour whoever posts the most.
 */
export function pick(groups: NewsItem[][], count = STORIES): NewsItem[][] {
  const used = new Map<string, number>();
  const alone = new Map<string, number>();
  const chosen: NewsItem[][] = [];
  let left = groups.toSorted(byBreadth);

  const outletAlone = (group: NewsItem[]) => {
    const names = new Set(group.map((item) => item.outlet));
    return names.size === 1 ? group[0]?.outlet : undefined;
  };
  const turnsTaken = (group: NewsItem[]) => {
    const outlet = outletAlone(group);
    return outlet ? (alone.get(outlet) ?? 0) : 0;
  };
  const repeats = (group: NewsItem[]) =>
    subjects(group).some((word) => (used.get(word) ?? 0) >= 2) ? 1 : 0;

  while (chosen.length < count && left.length > 0) {
    const [next] = left.toSorted(
      (a, b) =>
        repeats(a) - repeats(b) ||
        Number(!!outletAlone(a)) - Number(!!outletAlone(b)) ||
        turnsTaken(a) - turnsTaken(b),
    );
    if (!next) break;
    chosen.push(next);
    left = left.filter((group) => group !== next);
    const outlet = outletAlone(next);
    if (outlet) alone.set(outlet, (alone.get(outlet) ?? 0) + 1);
    for (const word of subjects(next)) {
      used.set(word, (used.get(word) ?? 0) + 1);
    }
  }
  return chosen;
}

function region(
  db: DatabaseSync,
  name: Region["name"],
  sources: Source[],
  groups: NewsItem[][],
): Region {
  // An outlet with two feeds is only missing when both failed.
  const outlets = Map.groupBy(sources, (source) => source.outlet);
  const missing = [...outlets].flatMap(([source, feeds]): Stale[] => {
    const states = feeds.map((feed) => status(db, feed.id));
    if (!states.every((state) => state.failed)) return [];
    const okAt = Math.max(...states.map((state) => state.okAt ?? 0));
    return [{ source, from: okAt ? dayIn(new Date(okAt)) : null }];
  });
  return { name, stories: pick(groups).map(toStory), missing };
}

function news(db: DatabaseSync, now: number): Region[] {
  const national = inSection("World", "US");
  const isWorld = (group: NewsItem[]) =>
    group.filter((i) => i.section === "World").length >= group.length / 2;
  const groups = groupItems(newsItems(db, national, now));
  const local = groupItems(
    newsItems(db, inSection("DFW", "Texas"), now),
  ).filter((group) => group.some((item) => item.section === "DFW"));
  return [
    region(db, "World", inSection("World"), groups.filter(isWorld)),
    region(
      db,
      "US",
      inSection("US"),
      groups.filter((group) => !isWorld(group)),
    ),
    region(db, "DFW", inSection("DFW"), local),
  ];
}

/** More than the page has room for: which matter to the economy is a judgment, made by the writer. */
export const businessChoices = (db: DatabaseSync, now: number): Story[] =>
  pick(groupItems(newsItems(db, inSection("Business"), now)), 24).map(toStory);

/** What the latest edition before this day had in Tech. */
function techBefore(db: DatabaseSync, date: Day) {
  const row = db
    .prepare(
      "SELECT body FROM editions WHERE date < ? ORDER BY date DESC LIMIT 1",
    )
    .get(date);
  const before = row && (JSON.parse(String(row.body)) as Edition);
  const stories = before?.techStories?.stories ?? [];
  return new Set(stories.flatMap((s) => s.headlines.map((h) => h.url)));
}

/** Two days' worth, because tech outlets are quiet at weekends, without what the last edition had. */
export function techChoices(db: DatabaseSync, now: number): Story[] {
  const seen = techBefore(db, dayIn(new Date(now)));
  const items = newsItems(db, inSection("Tech"), now, 48);
  return pick(groupItems(items.filter((i) => !seen.has(i.url))), 24).map(
    toStory,
  );
}

type Listed = { id: string; outlet: string; withSummary?: boolean };

/** The highest ranked few items, taking turns between outlets so a busy one doesn't fill the list. */
function itemGroup(
  db: DatabaseSync,
  name: string,
  sources: Listed[],
  count: number,
): ItemGroup {
  const stale: Stale[] = [];
  const lists = sources.map(({ id, outlet, withSummary }) => {
    const { failed, okAt } = status(db, id);
    if (failed) {
      stale.push({ source: outlet, from: okAt ? dayIn(new Date(okAt)) : null });
    }
    return ranking(db, id).map((row): Item => {
      const summary = withSummary
        ? row.summary.replace(/\s*Discussion\s*\|.*$/, "")
        : "";
      return {
        text: summary ? `${row.title}: ${summary}` : row.title,
        source: outlet,
        url: row.url,
        ...(row.detail && { detail: row.detail }),
      };
    });
  });
  const items: Item[] = [];
  const longest = Math.max(...lists.map((list) => list.length));
  for (let turn = 0; turn < longest; turn++) {
    for (const list of lists) {
      if (list[turn]) items.push(list[turn] as Item);
    }
  }
  return { name, items: items.slice(0, count), stale };
}

export function makeEdition(db: DatabaseSync, now: number): Edition {
  const listed = (section: Section, count: number) =>
    itemGroup(db, section, inSection(section), count);
  return {
    date: dayIn(new Date(now)),
    news: news(db, now),
    tech: [
      listed("Launches", 4),
      itemGroup(
        db,
        "Top Hacker News",
        [{ id: HACKER_NEWS, outlet: "Hacker News" }],
        5,
      ),
    ],
    business: {
      ...region(db, "Top stories", inSection("Business"), []),
      stories: businessChoices(db, now).slice(0, FALLBACK),
    },
    techStories: {
      ...region(db, "Top stories", inSection("Tech"), []),
      stories: techChoices(db, now).slice(0, FALLBACK),
    },
  };
}

/** Whether enough news outlets answered the fetch at `time` for a fair edition. If not, the connection is down. */
export function newsArrived(db: DatabaseSync, time: number) {
  const feeds = inSection("World", "US", "DFW");
  const row = db
    .prepare(
      `SELECT count(*) AS n FROM sources WHERE ok_at = ?
       AND id IN (SELECT value FROM json_each(?))`,
    )
    .get(time, JSON.stringify(feeds.map((feed) => feed.id)));
  return Number(row?.n) >= feeds.length / 3;
}

export function saveEdition(db: DatabaseSync, edition: Edition, now: number) {
  db.prepare(
    "INSERT OR IGNORE INTO editions (date, made_at, body) VALUES (?, ?, ?)",
  ).run(edition.date, now, JSON.stringify(edition));
}

/** Only adds what was written. Which stories an edition has never changes. */
export function updateEdition(db: DatabaseSync, edition: Edition) {
  db.prepare("UPDATE editions SET body = ? WHERE date = ?").run(
    JSON.stringify(edition),
    edition.date,
  );
}

export function editionOf(db: DatabaseSync, date: Day) {
  const row = db
    .prepare("SELECT made_at, body FROM editions WHERE date = ?")
    .get(date);
  if (!row) return null;
  return {
    madeAt: Number(row.made_at),
    edition: JSON.parse(String(row.body)) as Edition,
  };
}

export function latestEdition(db: DatabaseSync): Edition | null {
  const row = db
    .prepare("SELECT body FROM editions ORDER BY date DESC LIMIT 1")
    .get();
  return row ? (JSON.parse(String(row.body)) as Edition) : null;
}
