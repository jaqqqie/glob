import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { beforeEach, expect, test, vi } from "vitest";
import { collectItems } from "./collect.ts";
import { openDb } from "./db.ts";
import { latestEdition, makeEdition } from "./make-edition.ts";
import { Schedule } from "./schedule.ts";
import { SOURCES } from "./sources.ts";
import { type Ask, askClaude, isWritten, WRITER, write } from "./writer.ts";

const now = new Date(2026, 11, 29, 5, 31).getTime();
const MINUTE = 60_000;

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

/** Every feed has one story of its own. One word each, so that none are taken for the same event. */
const feeds = async (url: string) => {
  const source = SOURCES.find((each) => each.url === url);
  if (!source) throw new Error("not in this test");
  const date = new Date(now - 60 * MINUTE).toUTCString();
  return `<rss><channel><item><title>${source.id.replaceAll("-", "")}</title><description>Blurb ${source.id}</description>
    <link>https://x.test/news/local/${source.id}</link><pubDate>${date}</pubDate></item></channel></rss>`;
};

type Asked = { id: number; reports: { headline: string; blurb: string }[] };
const parse = (request: string) =>
  JSON.parse(request) as { news: Asked[]; business: Asked[] };
const text = (id: number, headline = `Written ${id}`) => ({
  id,
  headline,
  synopsis: "What happened.",
  differ: null,
});
const good: Ask = async (request) => {
  const { news, business } = parse(request);
  return {
    news: news.map(({ id }) => text(id)),
    business: business.map(({ id }) => text(id)).reverse(),
  };
};

const error = () =>
  db.prepare("SELECT error FROM sources WHERE id = ?").get(WRITER)?.error;

test("each synopsis lands on the story it was written from", async () => {
  await collectItems(db, now, feeds);
  const asked: Asked[] = [];
  const made = makeEdition(db, now);
  const edition = await write(db, made, now, now, async (request) => {
    const { news, business } = parse(request);
    asked.push(...news);
    const named = ({ id, reports }: Asked) =>
      text(id, `About ${reports[0]?.headline}`);
    return {
      news: news.map(named).reverse(),
      business: [...business.map(named).reverse(), text(999)],
    };
  });
  expect(asked[0]?.reports[0]?.blurb).toMatch(/^Blurb /);
  expect(isWritten(edition)).toBe(true);
  const business = edition.business?.stories ?? [];
  for (const story of [
    ...edition.news.flatMap((r) => r.stories),
    ...business,
  ]) {
    expect(story.written?.headline).toBe(`About ${story.headlines[0]?.text}`);
  }
  // The writer's order, no more than fit, and nothing it made up.
  expect(business).toHaveLength(6);
  expect(error()).toBeNull();
});

test("a bad answer changes nothing and is noted", async () => {
  await collectItems(db, now, feeds);
  const made = makeEdition(db, now);
  const blank = [0, 1].map((id) => ({ ...text(id), synopsis: " " }));
  for (const answer of [null, {}, { news: "x" }, { news: [null, ...blank] }]) {
    expect(await write(db, made, now, now, async () => answer)).toBe(made);
    expect(error()).toMatch(/came back empty/);
  }
});

test("what came back is kept, and the next try asks only for the rest", async () => {
  await collectItems(db, now, feeds);
  const made = makeEdition(db, now);
  const some = await write(db, made, now, now, async (request) => ({
    news: parse(request)
      .news.slice(1)
      .map(({ id }) => text(id)),
    business: [],
  }));
  expect(some.news[0]?.stories[0]?.written).toBeUndefined();
  expect(some.news[0]?.stories[1]?.written).toBeDefined();
  expect(error()).toMatch(/^1 of /);

  let asked = 0;
  const onlyNews: Ask = async (request) => {
    const { news } = parse(request);
    asked = news.length;
    return { news: news.map(({ id }) => text(id)), business: [] };
  };
  const more = await write(db, some, now, now, onlyNews);
  expect(asked).toBe(1);
  // Business stories count too.
  expect(isWritten(more)).toBe(false);
  expect(error()).toMatch(/business/);
  expect(isWritten(await write(db, more, now, now, good))).toBe(true);
});

test("a claude that never ends is given up on, and one that fails says why", async () => {
  const dir = mkdtempSync(join(tmpdir(), "glob-"));
  const as = (script: string) => {
    const path = join(dir, "claude");
    writeFileSync(path, `#!/bin/sh\n${script}\n`, { mode: 0o755 });
    vi.stubEnv("GLOB_CLAUDE", path);
  };
  try {
    // The child keeps the pipes open after its parent is gone.
    as("trap '' TERM; sleep 3 & sleep 3");
    await expect(askClaude("{}", 200)).rejects.toThrow(/took over/);
    as("echo 'not signed in' >&2; exit 1");
    await expect(askClaude("{}")).rejects.toThrow(/1: not signed in/);
    as(`echo '{"is_error":false,"structured_output":{"news":[]}}'`);
    expect(await askClaude("{}")).toEqual({ news: [] });
  } finally {
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true });
  }
});

test("when writing fails the edition still comes out, and is completed later", async () => {
  let tries = 0;
  const schedule = new Schedule(db, feeds, async (request) => {
    tries++;
    if (tries < 3) throw new Error("no answer");
    return good(request);
  });
  const at = (minutes: number) =>
    schedule.tick(new Date(now + minutes * MINUTE));
  const urls = () =>
    latestEdition(db)?.news.map((r) => r.stories.map((s) => s.headlines));

  await at(0);
  const first = urls();
  expect(first?.flat().length).toBeGreaterThan(0);
  await at(5);
  expect(tries).toBe(1);
  await at(16);
  expect(tries).toBe(2);
  await at(32);
  const edition = latestEdition(db);
  expect(edition && isWritten(edition)).toBe(true);
  expect(urls()).toEqual(first);
  await at(60);
  expect(tries).toBe(3);
});

test("it stops trying after three hours", async () => {
  let tries = 0;
  const schedule = new Schedule(db, feeds, async () => {
    tries++;
    throw new Error("no answer");
  });
  await schedule.tick(new Date(now));
  await schedule.tick(new Date(now + 181 * MINUTE));
  expect(tries).toBe(1);
});
