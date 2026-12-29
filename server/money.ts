import type { DatabaseSync } from "node:sqlite";
import { dayIn } from "../shared/dates.ts";
import type { Money, Quote } from "../shared/edition.ts";
import { upcoming } from "./calendar.ts";
import { attempt, type Get, get } from "./collect.ts";

const US = [
  ["^GSPC", "S&P 500"],
  ["^IXIC", "Nasdaq"],
  ["^DJI", "Dow"],
  ["^RUT", "Small companies"],
] as const;
const VIX = "^VIX";
const WORLD = [
  ["^STOXX", "Europe"],
  ["^FTSE", "UK"],
  ["^N225", "Japan"],
  ["^HSI", "Hong Kong"],
  ["000001.SS", "China"],
  ["^BSESN", "India"],
  ["^GSPTSE", "Canada"],
  ["^BVSP", "Brazil"],
] as const;

const plain = (price: number, digits: number) =>
  price.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const CONDITIONS = [
  {
    symbol: "^TNX",
    name: "10-year Treasury",
    about: "What the US pays to borrow for ten years",
    show: (price: number) => `${plain(price, 2)}%`,
  },
  {
    symbol: "CL=F",
    name: "Oil",
    about: "One barrel of US crude",
    show: (price: number) => `$${plain(price, 2)}`,
  },
  {
    symbol: "GC=F",
    name: "Gold",
    about: "One ounce",
    show: (price: number) => `$${plain(price, 0)}`,
  },
  {
    symbol: "EURUSD=X",
    name: "Euro",
    about: "What one euro costs in dollars",
    show: (price: number) => `$${plain(price, 2)}`,
  },
  {
    symbol: "BTC-USD",
    name: "Bitcoin",
    about: "One bitcoin",
    show: (price: number) => `$${plain(price, 0)}`,
  },
];

const SYMBOLS = [
  ...US.map(([symbol]) => symbol),
  VIX,
  ...WORLD.map(([symbol]) => symbol),
  ...CONDITIONS.map(({ symbol }) => symbol),
];

export const QUOTES = "quotes";
const OLD = 24 * 3600_000;

const pageFor = (symbol: string) =>
  `https://finance.yahoo.com/quote/${encodeURIComponent(symbol)}`;

/** Yahoo's chart answer, unofficial, so everything used from it is checked. */
export function readChart(body: string, now: number) {
  const meta = JSON.parse(body).chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const percent = meta?.regularMarketChangePercent;
  const time = meta?.regularMarketTime;
  if (![price, percent, time].every(Number.isFinite) || percent <= -100) {
    throw new Error("the answer has changed shape");
  }
  const { start, end } = meta.currentTradingPeriod?.regular ?? {};
  return {
    price: Number(price),
    before: price / (1 + percent / 100),
    day: dayIn(new Date(time * 1000), meta.exchangeTimezoneName),
    open: time >= start && now / 1000 < end,
  };
}

export const collectQuotes = (
  db: DatabaseSync,
  now: number,
  fetcher: Get = get,
) =>
  attempt(db, QUOTES, now, async () => {
    const save = db.prepare(
      "INSERT OR REPLACE INTO quotes (symbol, price, before, day, open, fetched_at) VALUES (?, ?, ?, ?, ?, ?)",
    );
    const tries = await Promise.allSettled(
      SYMBOLS.map(async (symbol) => {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1d`;
        const quote = readChart(await fetcher(url), now);
        save.run(
          symbol,
          quote.price,
          quote.before,
          quote.day,
          quote.open ? 1 : 0,
          now,
        );
      }),
    );
    const failed = tries.filter((each) => each.status === "rejected");
    for (const { reason } of failed) console.warn(`quotes: ${reason}`);
    if (failed.length > SYMBOLS.length / 2) {
      throw new Error(`${failed.length} of ${SYMBOLS.length} prices failed`);
    }
  });

export function readMoney(db: DatabaseSync, now: number): Money {
  const find = db.prepare("SELECT * FROM quotes WHERE symbol = ?");
  const tried = db
    .prepare("SELECT tried_at, ok_at, error FROM sources WHERE id = ?")
    .get(QUOTES);
  // Rows are saved with the time of their run, which is recorded only once the run is over.
  const lastDone = Number(tried?.tried_at ?? 0);
  const isOld = (row: { fetched_at?: unknown }) =>
    Number(row.fetched_at) < lastDone;
  const quote = (symbol: string, name: string): Quote[] => {
    const row = find.get(symbol);
    if (!row) return [];
    const price = Number(row.price);
    return [
      {
        name,
        value: plain(price, 2),
        change: (price / Number(row.before) - 1) * 100,
        day: String(row.day),
        open: row.open === 1 && !isOld(row),
        old: isOld(row),
        url: pageFor(symbol),
      },
    ];
  };
  const vix = find.get(VIX);
  const okAt = tried?.ok_at ? Number(tried.ok_at) : null;
  const old = okAt !== null && (tried?.error || now - okAt > OLD);
  return {
    us: US.flatMap(([symbol, name]) => quote(symbol, name)),
    vix: vix
      ? {
          now: Number(vix.price),
          before: Number(vix.before),
          day: String(vix.day),
          old: isOld(vix),
          url: pageFor(VIX),
        }
      : null,
    world: WORLD.flatMap(([symbol, name]) => quote(symbol, name)),
    conditions: CONDITIONS.flatMap(({ symbol, name, about, show }) => {
      const row = find.get(symbol);
      if (!row) return [];
      return [
        {
          name,
          about,
          value: show(Number(row.price)),
          day: String(row.day),
          old: isOld(row),
          url: pageFor(symbol),
        },
      ];
    }),
    staleSince: old ? new Date(okAt).toISOString() : null,
    upcoming: upcoming(now),
  };
}
