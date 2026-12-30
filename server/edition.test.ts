import type { DatabaseSync } from "node:sqlite";
import { beforeEach, expect, test } from "vitest";
import { collectItems, HACKER_NEWS } from "./collect.ts";
import { openDb } from "./db.ts";
import { parseFeed, plainText } from "./feed.ts";
import { groupItems, type NewsItem } from "./group.ts";
import { latestEdition, makeEdition, pick } from "./make-edition.ts";
import { Schedule } from "./schedule.ts";
import { isOpinion, SOURCES } from "./sources.ts";

const MORNING = new Date(2026, 11, 29, 6, 0);
const now = MORNING.getTime();

/** Stands in for Claude, which no test may call. */
const silent = async () => {
  throw new Error("no writer");
};

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

const rss = (...items: string[]) =>
  `<rss><channel>${items.join("")}</channel></rss>`;
const item = (title: string, link: string, date = new Date(now - 3600_000)) =>
  `<item><title>${title}</title><link>${link}</link><pubDate>${date.toUTCString()}</pubDate></item>`;

/** Every feed answers with one item of its own, except where a test says otherwise. */
const feeds =
  (answers: Record<string, string | Error> = {}) =>
  async (url: string) => {
    const source = SOURCES.find((each) => each.url === url);
    const answer = source && answers[source.id];
    if (answer instanceof Error) throw answer;
    if (answer) return answer;
    if (source) {
      return rss(
        item(`Story of ${source.id}`, `https://x.test/news/local/${source.id}`),
      );
    }
    throw new Error("not in this test");
  };

test("reads RSS, Atom and RDF, and leaves out what can't be linked", () => {
  const atom = `<feed><entry><title type="html"><![CDATA[Tom &amp;#8217; <b>Jerry</b>]]></title>
    <link rel="self" href="https://x.test/self"/><link rel="alternate" href="https://x.test/a"/>
    <updated>2026-12-28T10:00:00Z</updated></entry></feed>`;
  expect(parseFeed(atom)[0]).toMatchObject({
    url: "https://x.test/a",
    title: "Tom ’ Jerry",
    publishedAt: Date.parse("2026-12-28T10:00:00Z"),
  });
  const rdf = `<rdf:RDF xmlns:rdf="r"><item><title>One</title><link>https://x.test/1?a=1&amp;b=2</link>
    <dc:date>2026-12-28T10:00:00Z</dc:date></item></rdf:RDF>`;
  expect(parseFeed(rdf)[0]?.url).toBe("https://x.test/1?a=1&b=2");
  expect(
    parseFeed(
      rss(item("Bad", "javascript:alert(1)"), item("", "https://x.test")),
    ),
  ).toEqual([]);
  expect(() => parseFeed("<html></html>")).toThrow();
});

test("escaped markup ends up as plain text", () => {
  expect(plainText("&lt;p&gt;Fish &amp;amp; chips&lt;/p&gt;")).toBe(
    "Fish & chips",
  );
});

test("opinion is recognised by link or label", () => {
  const with_ = (
    url: string,
    title = "A headline",
    categories: string[] = [],
  ) => isOpinion({ url, title, categories, summary: "", publishedAt: null });
  expect(with_("https://x.test/opinion/why")).toBe(true);
  expect(with_("https://x.test/a", "Opinion: why")).toBe(true);
  expect(with_("https://x.test/a", "BREAKING NEWS: Tornado hits")).toBe(false);
  expect(with_("https://x.test/a", "Why", ["Opinion"])).toBe(true);
  expect(with_("https://x.test/us/opinion-polls-close")).toBe(false);
  expect(with_("https://x.test/a", "NATO: allies meet")).toBe(false);
});

const news = (
  outlet: string,
  title: string,
  rating: NewsItem["rating"] = "center",
  publishedAt = now,
): NewsItem => ({
  outlet,
  rating,
  title,
  section: "US",
  summary: "",
  url: `https://x.test/${outlet}`,
  publishedAt,
});

test("the same event is one story, a shared word is not", () => {
  const groups = groupItems([
    news(
      "A",
      "Singapore charges Megaspeed over illegal transfers of Nvidia chips",
    ),
    news("B", "Megaspeed charged with illegal transfers of Nvidia chips"),
    news("C", "Two dead in western Germany building collapse"),
    news("D", "Why the island’s economy is close to collapse"),
    news("E", "Heavy snow strands drivers on the coast"),
  ]);
  expect(groups.map((g) => g.map((i) => i.outlet).join(""))).toContain("AB");
  expect(groups).toHaveLength(4);
});

test("stories rank by sides, then outlets, not by age", () => {
  const old = now - 9e6;
  const oneSide = [
    news("A", "apple", "left"),
    news("B", "apple", "lean-left"),
    news("C", "apple", "left"),
  ];
  const twoSides = [
    news("A", "pear", "left", old),
    news("D", "pear", "right", old),
  ];
  const single = [news("E", "plum")];
  expect(pick([single, oneSide, twoSides], 3)).toEqual([
    twoSides,
    oneSide,
    single,
  ]);
});

test("one event can't fill the page, and one outlet can't fill the gaps", () => {
  const pair = (word: string) => [
    news("A", `Harbor ${word}`, "left"),
    news("B", `Harbor ${word}`, "right"),
  ];
  const harbor = [pair("fire"), pair("rescue"), pair("inquiry")];
  const busy = ["one", "two", "three"].map((w) => [
    news("Busy", w, "center", now),
  ]);
  const quiet = [news("Quiet", "four", "center", now - 9e6)];
  const picked = pick([...harbor, ...busy, quiet], 4);
  expect(picked.filter((g) => g[0]?.title.startsWith("Harbor"))).toHaveLength(
    2,
  );
  expect(picked).toContain(quiet);
  // With nothing else to show, the third is better than a gap.
  expect(pick(harbor, 3)).toHaveLength(3);
});

test("a source that fails leaves the others alone and is named", async () => {
  const failure = new Error("HTTP 503");
  await collectItems(
    db,
    now - 86_400_000,
    feeds({
      producthunt: rss(
        item("Old launch", "https://x.test/p", new Date(now - 90_000_000)),
      ),
    }),
  );
  await collectItems(
    db,
    now,
    feeds({ producthunt: failure, aljazeera: failure, "bbc-us": failure }),
  );
  const { news, tech } = makeEdition(db, now);
  const [world, us] = news;
  expect(world?.missing).toEqual([
    { source: "Al Jazeera", from: "2026-12-28" },
  ]);
  expect(world?.stories.length).toBeGreaterThan(0);
  expect(us?.missing).toEqual([{ source: "BBC", from: "2026-12-28" }]);
  const launches = tech.find((group) => group.name === "Launches");
  expect(launches?.items[0]?.text).toBe("Old launch");
  expect(launches?.stale).toEqual([
    { source: "Product Hunt", from: "2026-12-28" },
  ]);
  expect(tech.at(-1)?.stale).toEqual([{ source: "Hacker News", from: null }]);
});

test("Hacker News items link to the article, or to the talk when there is none", async () => {
  const story = { type: "story", time: now / 1000, score: 5, descendants: 2 };
  await collectItems(db, now, async (url) => {
    if (url.endsWith("topstories.json")) return "[1,2]";
    if (url.endsWith("item/1.json"))
      return JSON.stringify({
        ...story,
        id: 1,
        title: "A",
        url: "https://x.test/a",
      });
    if (url.endsWith("item/2.json"))
      return JSON.stringify({
        ...story,
        id: 2,
        title: "B",
        url: "javascript:x",
      });
    throw new Error("not in this test");
  });
  const saved = db
    .prepare("SELECT url FROM items WHERE source = ? ORDER BY position")
    .all(HACKER_NEWS);
  expect(saved.map((row) => row.url)).toEqual([
    "https://x.test/a",
    "https://news.ycombinator.com/item?id=2",
  ]);
});

test("the edition is made once, after 5:30, and doesn't change", async () => {
  const schedule = new Schedule(db, feeds(), silent);
  await schedule.tick(new Date(2026, 11, 29, 4, 0));
  expect(latestEdition(db)).toBeNull();
  await schedule.tick(new Date(2026, 11, 29, 5, 31));
  const first = latestEdition(db);
  expect(first?.date).toBe("2026-12-29");
  await schedule.tick(new Date(2026, 11, 29, 12, 0));
  expect(latestEdition(db)).toEqual(first);
});

test("with no connection it tries again later instead of saving an empty edition", async () => {
  let online = false;
  const schedule = new Schedule(
    db,
    async (url) => {
      if (!online) throw new Error("offline");
      return feeds()(url);
    },
    silent,
  );
  await schedule.tick(MORNING);
  expect(latestEdition(db)).toBeNull();
  online = true;
  await schedule.tick(new Date(now + 60_000));
  expect(latestEdition(db)).toBeNull();
  await schedule.tick(new Date(now + 11 * 60_000));
  expect(latestEdition(db)?.date).toBe("2026-12-29");
});

test("a columnist's name in capitals is opinion on Fox only", () => {
  const keeps = (id: string, title: string, url = "https://x.test/news/a") =>
    SOURCES.find((source) => source.id === id)?.keep?.({
      url,
      title,
      summary: "",
      publishedAt: null,
      categories: [],
    });
  const fox = SOURCES.filter((source) => source.outlet === "Fox News");
  expect(fox.length).toBeGreaterThan(0);
  for (const { id } of fox) {
    expect(keeps(id, "JANE DOE: Why it matters")).toBe(false);
    expect(keeps(id, "FIRST ON FOX: Senator resigns")).toBe(true);
    expect(keeps(id, "NATO: allies meet")).toBe(true);
  }
  expect(keeps("wfaa", "FORT WORTH: Road closes")).toBe(true);
  expect(keeps("wfaa", "A", "https://x.test/news/crime/a")).toBe(true);
  expect(keeps("wfaa", "A", "https://x.test/news/nation-world/a")).toBe(false);
});

test("a ranked list leaves out what has dropped off it", async () => {
  const launches = (...names: string[]) =>
    feeds({
      producthunt: rss(...names.map((n) => item(n, `https://x.test/${n}`))),
    });
  await collectItems(db, now - 4 * 3600_000, launches("Gone", "Stays"));
  await collectItems(db, now, launches("New", "Stays"));
  const { tech } = makeEdition(db, now);
  const group = tech.find((each) => each.name === "Launches");
  expect(group?.items.map((each) => each.text)).toEqual(["New", "Stays"]);
});

test("a connection lost at 5:30 doesn't turn yesterday's news into today's", async () => {
  let online = true;
  const schedule = new Schedule(
    db,
    async (url) => {
      if (!online) throw new Error("offline");
      return feeds()(url);
    },
    silent,
  );
  await schedule.tick(new Date(2026, 11, 29, 1, 0));
  online = false;
  await schedule.tick(new Date(2026, 11, 29, 5, 31));
  expect(latestEdition(db)).toBeNull();
  online = true;
  await schedule.tick(new Date(2026, 11, 29, 5, 42));
  expect(latestEdition(db)?.news[0]?.missing).toEqual([]);
});
