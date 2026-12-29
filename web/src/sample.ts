import { addWeekdays } from "./dates.ts";
import type { Edition, Headline, Item, Lean, Region } from "./edition.ts";

// Everything here is invented. The page says so at the top of the screen.

const DAYS = {
  smug: {
    date: "2026-10-15",
    weather: { now: 61, high: 78, sky: "Clear" },
    us: [0.42, 0.61, 0.18, -0.23],
    vix: { now: 14.2, before: 14.9 },
    world: [0.31, 0.12, -0.44, 0.87, 0.05, 0.26, 0.33, -0.71],
  },
  heat: {
    date: "2026-08-11",
    weather: { now: 88, high: 104, sky: "Heat advisory" },
    us: [0.11, -0.08, 0.24, 0.09],
    vix: { now: 15.1, before: 15.3 },
    world: [0.15, -0.06, 0.52, -0.31, 0.11, 0.4, 0.08, 0.22],
  },
  drop: {
    date: "2026-11-18",
    weather: { now: 52, high: 66, sky: "Cloudy" },
    us: [-2.41, -3.18, -1.76, -2.93],
    vix: { now: 27.8, before: 18.4 },
    world: [-1.62, -1.08, -2.77, -2.15, -0.64, -0.92, -1.71, -2.04],
  },
};

const LEANS: Record<string, Lean> = {
  "Outlet A": "left",
  "Outlet B": "left",
  "Outlet C": "center",
  "Outlet D": "center",
  "Outlet E": "right",
  "Outlet F": "right",
};

const story = (headlines: Record<string, string>) => ({
  headlines: Object.entries(headlines).map(
    ([outlet, text]): Headline => ({
      outlet,
      lean: LEANS[outlet] ?? null,
      text,
    }),
  ),
});

const NEWS: Region[] = [
  {
    name: "World",
    stories: [
      story({
        "Outlet A":
          "Fishing deal signed as campaigners warn quotas are still too high",
        "Outlet C":
          "Eleven coastal nations agree to shared fishing limits after two years of talks",
        "Outlet D":
          "Fishing-limits treaty signed; enforcement starts in spring",
        "Outlet E": "Fishing boats face new limits under eleven-nation treaty",
      }),
      story({
        "Outlet B":
          "Island ferry returns after six months, with fares up a third",
        "Outlet C":
          "Ferry between two island capitals restarts after six-month shutdown",
        "Outlet F": "Island ferry back in service after safety overhaul",
      }),
      story({
        "Outlet A": "Turnout hits record in northern regional vote",
        "Outlet D":
          "Northern regional election draws record turnout, officials say",
        "Outlet E": "Record numbers vote in northern region; count continues",
      }),
      story({
        "Outlet E": "Farm levy protest blocks port roads for a third day",
        "Outlet F": "Farmers vow to stay at port gates until levy is dropped",
      }),
      story({
        "Outlet A": "Museum returns carved doors taken a century ago",
        "Outlet B": "After a century, carved doors go home",
      }),
    ],
  },
  {
    name: "US",
    stories: [
      story({
        "Outlet A": "Rail safety bill moves ahead after years of delay",
        "Outlet C":
          "Senate panel sends rail safety bill to a full vote, 14 to 9",
        "Outlet D": "Rail safety bill clears committee",
        "Outlet E":
          "Rail safety bill advances; freight companies warn of higher costs",
        "Outlet F": "Panel passes rail bill over cost objections",
      }),
      story({
        "Outlet B": "Residents press court to keep limits on drone flights",
        "Outlet D": "Court hears arguments over state limits on drone flights",
        "Outlet E": "Drone operators ask court to strike down state limits",
      }),
      story({
        "Outlet A": "Outdoor workers gain smoke protections in three states",
        "Outlet C":
          "Wildfire smoke rules for outdoor workers take effect in three states",
        "Outlet F": "New smoke rules hit builders and farms in three states",
      }),
      story({
        "Outlet C": "National parks to test timed entry at six more sites",
        "Outlet E": "Six more national parks will require timed entry",
      }),
      story({
        "Outlet F":
          "Audit finds gaps in how federal offices track lease spending",
      }),
    ],
  },
  {
    name: "DFW",
    stories: [
      story({
        "Local 1":
          "Rail extension will open two weeks early, transit agency says",
        "Local 2": "New rail stations to open ahead of schedule",
      }),
      story({
        "Local 1":
          "Three cities move to twice-weekly watering as lake levels drop",
        "Local 2": "Watering limits begin Monday in three cities",
      }),
      story({
        "Local 1": "School district weighs later start time for middle schools",
      }),
      story({
        "Local 2": "Overnight interchange closures planned through Friday",
      }),
      story({
        "Local 1": "Century-old theater reopens with pay-what-you-can week",
      }),
    ],
  },
];

const US = [
  ["S&P 500", "6,842.10"],
  ["Nasdaq", "23,107.55"],
  ["Dow", "47,310.88"],
  ["Small companies", "2,518.04"],
] as const;

/** Each market, and how many weekdays before the edition it last closed. */
const WORLD = [
  ["Europe", 1],
  ["UK", 1],
  ["Japan", 0],
  ["Hong Kong", 0],
  ["China", 0],
  ["India", 2],
  ["Canada", 1],
  ["Brazil", 1],
] as const;

const CONDITIONS = [
  {
    name: "10-year Treasury",
    value: "4.12%",
    about: "What the US pays to borrow for ten years",
  },
  { name: "Oil", value: "$68.40", about: "One barrel of US crude" },
  { name: "Gold", value: "$3,890", about: "One ounce" },
  { name: "Euro", value: "$1.16", about: "What one euro costs in dollars" },
  { name: "Bitcoin", value: "$104,250", about: "One bitcoin" },
];

const CALENDAR = "Release calendar";
const UPCOMING = [
  ["Jobs report", "How many people were hired", 4, CALENDAR],
  ["Inflation", "How fast prices are rising", 8, CALENDAR],
  ["Fed meeting", "Interest rate decision", 10, CALENDAR],
  ["GDP", "How much the economy grew", 12, CALENDAR],
  ["IPO: Sample Robotics", "First day of trading", 6, null],
] as const;

const MARKET_HEADLINES: Item[] = [
  {
    text: "Bond yields little changed ahead of jobs data",
    source: "Outlet G",
  },
  {
    text: "Shipping group says a new route cut costs by a tenth",
    source: "Outlet H",
  },
];

export function sampleEdition(mood: Edition["mood"]): Edition {
  const { date, weather, us, vix, world } = DAYS[mood];
  return {
    date,
    mood,
    weather,
    streak: 12,
    games: [
      {
        id: "clumps",
        name: "Clumps",
        about: "16 words, 4 hidden groups",
        done: false,
      },
      { id: "five", name: "Five", about: "Guess the word in six", done: true },
      {
        id: "where",
        name: "Where on Glob",
        about: "Find the country",
        done: false,
      },
      {
        id: "order",
        name: "Before or After",
        about: "Put events in order",
        done: false,
      },
      { id: "sudoku", name: "Mini sudoku", about: "6 by 6", done: false },
    ],
    news: NEWS,
    money: {
      us: US.map(([name, close], i) => ({ name, close, change: us[i] ?? 0 })),
      usClosedOn: addWeekdays(date, -1),
      vix,
      world: WORLD.map(([name, ago], i) => ({
        name,
        change: world[i] ?? 0,
        closedOn: addWeekdays(date, -ago),
      })),
      conditions: CONDITIONS,
      upcoming: UPCOMING.map(([name, about, ahead, source]) => ({
        name,
        about,
        on: addWeekdays(date, ahead),
        source,
      })),
      headlines: MARKET_HEADLINES,
    },
    tech: [
      {
        name: "Startups and YC",
        items: [
          {
            text: "Two-person startup sells soil sensors to city parks",
            source: "Outlet J",
          },
          {
            text: "Sample batch: 40 new companies, a third in health",
            source: "Outlet K",
          },
        ],
      },
      {
        name: "Launches",
        stale: {
          what: "launches",
          from: addWeekdays(date, -2),
          reason: "The launch site didn’t answer today.",
        },
        items: [
          {
            text: "Pocket scanner that turns receipts into a spreadsheet",
            source: "Launch site",
          },
          {
            text: "A calendar that only shows free time",
            source: "Launch site",
          },
        ],
      },
      {
        name: "Emerging tech",
        items: [
          {
            text: "Lab prints a working battery on ordinary paper",
            source: "Outlet L",
          },
          {
            text: "Robot arm learns to fold laundry from ten examples",
            source: "Outlet M",
          },
        ],
      },
      {
        name: "Top forum posts",
        items: [
          {
            text: "Show: I built a weather station from a broken fan",
            source: "Forum",
            detail: "412 points · 188 comments",
          },
          {
            text: "Why my database is just a text file",
            source: "Forum",
            detail: "350 points · 241 comments",
          },
        ],
      },
    ],
  };
}
