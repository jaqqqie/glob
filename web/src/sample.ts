import { addWeekdays } from "../../shared/dates.ts";
import type {
  Headline,
  Item,
  Page,
  Quote,
  Rating,
  Region,
  Story,
} from "../../shared/edition.ts";
import type { Mood } from "./view.ts";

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

const RATINGS: Record<string, Rating> = {
  "Outlet A": "left",
  "Outlet B": "lean-left",
  "Outlet C": "center",
  "Outlet D": "center",
  "Outlet E": "lean-right",
  "Outlet F": "right",
};

const story = (
  headlines: Record<string, string>,
  [headline, synopsis, differ = null]: [string, string, (string | null)?],
): Story => ({
  written: { headline, synopsis, differ },
  headlines: Object.entries(headlines).map(
    ([outlet, text]): Headline => ({
      outlet,
      rating: RATINGS[outlet] ?? null,
      text,
      url: "",
    }),
  ),
});

const NEWS: Region[] = [
  {
    name: "World",
    missing: [],
    stories: [
      story(
        {
          "Outlet A":
            "Fishing deal signed as campaigners warn quotas are still too high",
          "Outlet C":
            "Eleven coastal nations agree to shared fishing limits after two years of talks",
          "Outlet D":
            "Fishing-limits treaty signed; enforcement starts in spring",
          "Outlet E":
            "Fishing boats face new limits under eleven-nation treaty",
        },
        [
          "Eleven nations agree to shared fishing limits",
          "Eleven coastal nations signed a treaty setting shared limits on fishing after two years of talks. Enforcement starts in spring. Campaigners say the quotas are still too high.",
        ],
      ),
      story(
        {
          "Outlet B":
            "Island ferry returns after six months, with fares up a third",
          "Outlet C":
            "Ferry between two island capitals restarts after six-month shutdown",
          "Outlet F": "Island ferry back in service after safety overhaul",
        },
        [
          "Ferry between island capitals restarts after six months",
          "The ferry linking two island capitals is running again after a safety overhaul. Fares are up by a third.",
        ],
      ),
      story(
        {
          "Outlet A": "Turnout hits record in northern regional vote",
          "Outlet D":
            "Northern regional election draws record turnout, officials say",
          "Outlet E": "Record numbers vote in northern region; count continues",
        },
        [
          "Record turnout in northern regional election",
          "Officials say a record share of voters took part in the northern regional election. Counting continues.",
        ],
      ),
      story(
        {
          "Outlet E": "Farm levy protest blocks port roads for a third day",
          "Outlet F": "Farmers vow to stay at port gates until levy is dropped",
        },
        [
          "Farmers block port roads over levy for third day",
          "Farmers are blocking roads to the port for a third day. They say they will stay until a farm levy is dropped.",
        ],
      ),
      story(
        {
          "Outlet A": "Museum returns carved doors taken a century ago",
          "Outlet B": "After a century, carved doors go home",
        },
        [
          "Museum returns carved doors after a century",
          "A museum has returned a pair of carved doors that were taken about a century ago.",
        ],
      ),
    ],
  },
  {
    name: "US",
    missing: [],
    stories: [
      story(
        {
          "Outlet A": "Rail safety bill moves ahead after years of delay",
          "Outlet C":
            "Senate panel sends rail safety bill to a full vote, 14 to 9",
          "Outlet D": "Rail safety bill clears committee",
          "Outlet E":
            "Rail safety bill advances; freight companies warn of higher costs",
          "Outlet F": "Panel passes rail bill over cost objections",
        },
        [
          "Rail safety bill clears Senate panel",
          "A Senate panel voted to send a rail safety bill to a full vote after years of delay. Freight companies warn that it would raise costs.",
          "Outlet C reports the vote as 14 to 9, while Outlet F says it was 13 to 10.",
        ],
      ),
      story(
        {
          "Outlet B": "Residents press court to keep limits on drone flights",
          "Outlet D":
            "Court hears arguments over state limits on drone flights",
          "Outlet E": "Drone operators ask court to strike down state limits",
        },
        [
          "Court hears challenge to state drone limits",
          "A court heard arguments over state limits on drone flights. Drone operators want the limits struck down, and residents want them kept.",
        ],
      ),
      story(
        {
          "Outlet A": "Outdoor workers gain smoke protections in three states",
          "Outlet C":
            "Wildfire smoke rules for outdoor workers take effect in three states",
          "Outlet F": "New smoke rules hit builders and farms in three states",
        },
        [
          "Smoke rules for outdoor workers begin in three states",
          "New rules protecting outdoor workers from wildfire smoke took effect in three states. They cover builders and farms.",
        ],
      ),
      story(
        {
          "Outlet C": "National parks to test timed entry at six more sites",
          "Outlet E": "Six more national parks will require timed entry",
        },
        [
          "Six more national parks to require timed entry",
          "Visitors to six more national parks will need a timed entry slot as part of a test.",
        ],
      ),
      story(
        {
          "Outlet F":
            "Audit finds gaps in how federal offices track lease spending",
        },
        [
          "Audit finds gaps in federal lease tracking",
          "An audit found gaps in how federal offices track what they spend on leases.",
        ],
      ),
    ],
  },
  {
    name: "DFW",
    missing: [],
    stories: [
      story(
        {
          "Local 1":
            "Rail extension will open two weeks early, transit agency says",
          "Local 2": "New rail stations to open ahead of schedule",
        },
        [
          "Rail extension to open two weeks early",
          "New rail stations will open two weeks ahead of schedule, the transit agency says.",
        ],
      ),
      story(
        {
          "Local 1":
            "Three cities move to twice-weekly watering as lake levels drop",
          "Local 2": "Watering limits begin Monday in three cities",
        },
        [
          "Three cities limit watering as lakes drop",
          "Three cities are moving to twice-weekly watering as lake levels fall. The limits begin Monday.",
        ],
      ),
      story(
        {
          "Local 1":
            "School district weighs later start time for middle schools",
        },
        [
          "District considers later start for middle schools",
          "A school district is considering a later start time for its middle schools.",
        ],
      ),
      story(
        {
          "Local 2": "Overnight interchange closures planned through Friday",
        },
        [
          "Overnight interchange closures through Friday",
          "An interchange will be closed overnight through Friday.",
        ],
      ),
      story(
        {
          "Local 1": "Century-old theater reopens with pay-what-you-can week",
        },
        [
          "Century-old theater reopens",
          "A century-old theater has reopened with a week of pay-what-you-can tickets.",
        ],
      ),
    ],
  },
];

const BUSINESS: Story[] = [
  story(
    {
      "Outlet C": "Hiring slows for a third month",
      "Outlet G": "Employers add fewer jobs than expected",
    },
    [
      "Hiring slows for a third month",
      "Employers added fewer jobs than economists expected, the third slower month in a row. Wages rose at the same pace as before.",
    ],
  ),
  story({ "Outlet H": "Shipping group says new route cuts costs by a tenth" }, [
    "Shipping group cuts costs with new route",
    "A shipping group says a new route has lowered its costs by a tenth.",
  ]),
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

const UPCOMING = [
  ["Jobs report", "How many people were hired", 4],
  ["Inflation", "How fast prices are rising", 8],
  ["Fed meeting", "Interest rate decision", 10],
  ["GDP", "How much the economy grew", 12],
] as const;

const TECH: Story[] = [
  story(
    {
      "Outlet L": "Lab prints a working battery on ordinary paper",
      "Outlet M": "A battery you can print, fold and recycle",
    },
    [
      "Researchers print a working battery on ordinary paper",
      "A university lab printed a battery on office paper that ran a small sensor for nine days. The team says it can be folded and recycled, but it holds far less energy than a coin cell. A larger trial is planned for spring.",
    ],
  ),
  story(
    {
      "Outlet J": "Two-person startup sells soil sensors to city parks",
    },
    [
      "Soil sensor startup signs up 40 city park systems",
      "A company with two employees now supplies moisture sensors to parks in 40 cities. The founders say the sensors cut watering by a fifth, a figure that comes from their own tests.",
    ],
  ),
  story({ "Outlet M": "Robot arm learns to fold laundry from ten examples" }, [
    "Robot arm learns to fold laundry after ten demonstrations",
    "Engineers taught a robot arm to fold shirts by showing it the task ten times. Earlier systems needed thousands of examples.",
  ]),
];

const items = (...list: [text: string, source: string, detail?: string][]) =>
  list.map(
    ([text, source, detail]): Item => ({
      text,
      source,
      url: "",
      ...(detail && { detail }),
    }),
  );

export function samplePage(mood: Mood): Page {
  const { date, weather, us, vix, world } = DAYS[mood];
  const quote = (name: string, change = 0, ago = 1, value = ""): Quote => ({
    name,
    value,
    change,
    day: addWeekdays(date, -ago),
    open: false,
    old: false,
    url: "",
  });
  return {
    today: date,
    weather: { ...weather, oldSince: null },
    streak: 12,
    lastPlayed: date,
    results: [{ game: "five", day: date, won: true, detail: "" }],
    refreshing: false,
    money: {
      us: US.map(([name, value], i) => quote(name, us[i], 1, value)),
      vix: { ...vix, day: date, old: false, url: "" },
      world: WORLD.map(([name, ago], i) => quote(name, world[i], ago)),
      conditions: CONDITIONS.map((each) => ({
        ...each,
        day: date,
        old: false,
        url: "",
      })),
      staleSince: null,
      upcoming: UPCOMING.map(([name, about, ahead]) => ({
        name,
        about,
        on: addWeekdays(date, ahead),
        url: "",
      })),
    },
    edition: {
      date,
      news: NEWS,
      business: { name: "Top stories", stories: BUSINESS, missing: [] },
      techStories: { name: "Top stories", stories: TECH, missing: [] },
      tech: [
        {
          name: "Launches",
          stale: [{ source: "Launch site", from: addWeekdays(date, -2) }],
          items: items(
            [
              "Pocket scanner that turns receipts into a spreadsheet",
              "Launch site",
            ],
            ["A calendar that only shows free time", "Launch site"],
          ),
        },
        {
          name: "Top Hacker News",
          stale: [],
          items: items(
            [
              "Show: I built a weather station from a broken fan",
              "Forum",
              "412 points · 188 comments",
            ],
            [
              "Why my database is just a text file",
              "Forum",
              "350 points · 241 comments",
            ],
          ),
        },
      ],
    },
  };
}
