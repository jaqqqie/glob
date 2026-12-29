import type { DatabaseSync } from "node:sqlite";
import { type FeedItem, parseFeed, plainText, webUrl } from "./feed.ts";
import { isOpinion, isRoundup, SOURCES } from "./sources.ts";

/** Gets a web address as text. Tests pass their own. */
export type Get = (url: string) => Promise<string>;

export const get: Get = async (url) => {
  const res = await fetch(url, {
    headers: { "User-Agent": "personal-feed-reader/1.0" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};

export const HACKER_NEWS = "hackernews";
const HN = "https://hacker-news.firebaseio.com/v0";

async function hackerNews(get: Get): Promise<FeedItem[]> {
  const ids = JSON.parse(await get(`${HN}/topstories.json`)) as number[];
  const stories = await Promise.all(
    ids
      .slice(0, 12)
      .map(async (id) => JSON.parse(await get(`${HN}/item/${id}.json`))),
  );
  return stories.flatMap((story): FeedItem[] => {
    if (story?.type !== "story" || typeof story.title !== "string") return [];
    const talk = `https://news.ycombinator.com/item?id=${Number(story.id)}`;
    return [
      {
        url: (typeof story.url === "string" && webUrl(story.url)) || talk,
        title: plainText(story.title),
        summary: "",
        publishedAt: Number(story.time) * 1000,
        categories: [],
        detail: `${Number(story.score)} points · ${Number(story.descendants ?? 0)} comments`,
      },
    ];
  });
}

/** Runs one source's work and records how it went. A failure stays with that source. */
export async function attempt(
  db: DatabaseSync,
  id: string,
  now: number,
  work: () => Promise<void>,
): Promise<boolean> {
  let error: string | null = null;
  try {
    await work();
  } catch (cause) {
    error = cause instanceof Error ? cause.message : String(cause);
    console.warn(`${id}: ${error}`);
  }
  db.prepare(
    `INSERT INTO sources (id, tried_at, ok_at, error) VALUES (?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET tried_at = excluded.tried_at,
       ok_at = coalesce(excluded.ok_at, ok_at), error = excluded.error`,
  ).run(id, now, error === null ? now : null, error);
  return error === null;
}

function save(
  db: DatabaseSync,
  source: string,
  items: FeedItem[],
  now: number,
  undated = false,
) {
  // Keeps the first date for undated items, so one can't look new every day it stays listed.
  const insert = db.prepare(
    `INSERT INTO items (source, url, title, summary, detail, published_at, seen_at, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (source, url) DO UPDATE SET title = excluded.title, summary = excluded.summary,
       detail = excluded.detail, seen_at = excluded.seen_at, position = excluded.position`,
  );
  items.forEach((item, position) => {
    // A date in the future would pin an item to the top.
    const published = undated ? now : Math.min(item.publishedAt ?? now, now);
    insert.run(
      source,
      item.url,
      item.title,
      item.summary,
      item.detail ?? null,
      published,
      now,
      position,
    );
  });
}

/** Asks every news and tech source once, all at the same time. */
export async function collectItems(
  db: DatabaseSync,
  now: number,
  fetcher: Get = get,
) {
  await Promise.all([
    ...SOURCES.map((source) =>
      attempt(db, source.id, now, async () => {
        const items = parseFeed(await fetcher(source.url));
        if (items.length === 0) throw new Error("the feed was empty");
        const kept = items.filter(
          (item) =>
            !isOpinion(item) &&
            !isRoundup(item) &&
            (source.keep?.(item) ?? true),
        );
        save(db, source.id, kept, now, source.undated);
      }),
    ),
    attempt(db, HACKER_NEWS, now, async () => {
      const items = await hackerNews(fetcher);
      if (items.length === 0) throw new Error("no stories");
      save(db, HACKER_NEWS, items, now);
    }),
  ]);
}
