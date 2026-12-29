import {
  type Headline,
  type Rating,
  type Story,
  side,
} from "../shared/edition.ts";

export type NewsItem = {
  outlet: string;
  rating: Rating | null;
  section: string;
  title: string;
  summary: string;
  url: string;
  publishedAt: number;
};

const COMMON = new Set(
  `a about after again against ahead all also amid among an and any are as at back be been before being
  between both but by calls can could day days did do does down during early every first five for four from
  get gets had has have he her here him his how if in into is it its just know last latest like made make
  makes man may might more most mr much near new news no not now of off on one only or other our out over own
  people say says said saying she should since six so some still such take takes than that the their them
  then there these they this those three through time to today told two under until up us used was watch way
  we week were what when where which while who why will with woman women men would year years yet you your
  monday tuesday wednesday thursday friday saturday sunday`.split(/\s+/),
);

/** Light stemming, enough for "strikes" to meet "strike" and "killed" to meet "kills". */
const stem = (word: string) =>
  word.length > 4
    ? word.replace(/(’s|'s)$/, "").replace(/(ing|ed|es|s|e)$/, "")
    : word.replace(/(’s|'s)$/, "");

export const words = (text: string) =>
  (
    text
      .replace(/\bU\.S\./g, "US")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .match(/[\p{L}\d]+(?:['’]s)?/gu) ?? []
  )
    .filter((word) => word.length > 1 && !COMMON.has(word))
    .map(stem);

type Vector = Map<string, number>;

/** Words weighted by how rare they are today, with the headline counting more than the summary. */
function vectors(items: NewsItem[]): Vector[] {
  const counts = items.map((item) => {
    const count: Vector = new Map();
    for (const word of new Set(words(item.summary))) count.set(word, 1);
    for (const word of new Set(words(item.title))) {
      count.set(word, (count.get(word) ?? 0) + 2);
    }
    return count;
  });
  const seenIn: Vector = new Map();
  for (const count of counts) {
    for (const word of count.keys()) {
      seenIn.set(word, (seenIn.get(word) ?? 0) + 1);
    }
  }
  return counts.map((count) => {
    const vector: Vector = new Map();
    let length = 0;
    for (const [word, times] of count) {
      const weight =
        times * Math.log((items.length + 1) / (seenIn.get(word) ?? 1));
      vector.set(word, weight);
      length += weight ** 2;
    }
    const scale = Math.sqrt(length) || 1;
    for (const [word, weight] of vector) vector.set(word, weight / scale);
    return vector;
  });
}

function likeness(a: Vector, b: Vector) {
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  let sum = 0;
  for (const [word, weight] of small) sum += weight * (large.get(word) ?? 0);
  return sum;
}

/** Tuned on the feeds of 2026-12-28. Lower joins more headlines, and more wrong ones. */
export const SAME_STORY = 0.2;

/**
 * Groups items that report the same story. Groups merge while their members are alike on average, so one
 * in-between headline can't chain two different stories together.
 */
export function groupItems(
  items: NewsItem[],
  limit = SAME_STORY,
): NewsItem[][] {
  const vector = vectors(items);
  const titles = items.map((item) => new Set(words(item.title)));
  const like = vector.map((a, i) =>
    vector.map((b, j) => {
      // One shared word ("collapse") is a coincidence, however rare the word is.
      const shared = [...a.keys()].filter((word) => b.has(word)).length;
      const inTitles = titles[i]?.intersection(titles[j] ?? new Set()).size;
      return shared >= 3 && inTitles ? likeness(a, b) : 0;
    }),
  );
  let groups = items.map((_, i) => [i]);
  for (;;) {
    let best = limit;
    let pair: [number, number] | null = null;
    for (let a = 0; a < groups.length; a++) {
      for (let b = a + 1; b < groups.length; b++) {
        const left = groups[a] as number[];
        const right = groups[b] as number[];
        // `like[a][b]` holds the average likeness of groups a and b, kept up to date below.
        const average = like[a]?.[b] ?? 0;
        if (average >= best && left.length + right.length <= 40) {
          best = average;
          pair = [a, b];
        }
      }
    }
    if (!pair) break;
    const [a, b] = pair;
    const sizeA = groups[a]?.length ?? 0;
    const sizeB = groups[b]?.length ?? 0;
    const rowA = like[a] as number[];
    const rowB = like[b] as number[];
    const merged = rowA.map(
      (value, i) => (value * sizeA + (rowB[i] ?? 0) * sizeB) / (sizeA + sizeB),
    );
    like[a] = merged;
    like.forEach((row, i) => {
      row[a] = merged[i] ?? 0;
      row.splice(b, 1);
    });
    like.splice(b, 1);
    groups[a] = [...(groups[a] ?? []), ...(groups[b] ?? [])];
    groups = groups.filter((_, i) => i !== b);
  }
  return groups.map((group) =>
    group.map((i) => items[i]).filter((item) => item !== undefined),
  );
}

const outlets = (group: NewsItem[]) => new Set(group.map((i) => i.outlet));
const sides = (group: NewsItem[]) =>
  new Set(group.flatMap((i) => (i.rating ? [side(i.rating)] : [])));
const newest = (group: NewsItem[]) =>
  Math.max(...group.map((i) => i.publishedAt));

/** Most sides first, then most outlets, then newest. */
export const byBreadth = (a: NewsItem[], b: NewsItem[]) =>
  sides(b).size - sides(a).size ||
  outlets(b).size - outlets(a).size ||
  newest(b) - newest(a);

/** One headline per outlet: the one most like the rest of the story. */
export function toStory(group: NewsItem[]): Story {
  const vector = vectors(group);
  const score = (i: number) =>
    vector.reduce(
      (sum, other, j) =>
        i === j ? sum : sum + likeness(vector[i] as Vector, other),
      0,
    );
  const best = new Map<string, { score: number; headline: Headline }>();
  group.forEach(({ outlet, rating, title, url }, i) => {
    const mine = score(i);
    const current = best.get(outlet);
    if (!current || mine > current.score) {
      best.set(outlet, {
        score: mine,
        headline: { outlet, rating, text: title, url },
      });
    }
  });
  return { headlines: [...best.values()].map((b) => b.headline) };
}
