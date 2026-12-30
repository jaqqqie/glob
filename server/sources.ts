import type { Rating } from "../shared/edition.ts";
import type { FeedItem } from "./feed.ts";

export type Section =
  | "World"
  | "US"
  | "DFW"
  | "Texas"
  | "Startups and YC"
  | "Launches"
  | "Emerging tech"
  | "Business";

export type Source = {
  id: string;
  outlet: string;
  section: Section;
  url: string;
  /** Keep only what belongs here. */
  keep?: (item: FeedItem) => boolean;
  /** For feeds whose dates aren't about when an item was listed. */
  undated?: boolean;
  /** The items need their summary beside the name to make sense. */
  withSummary?: boolean;
};

/**
 * AllSides Media Bias Ratings (allsides.com/media-bias), for online news and not opinion, looked up on
 * 2026-12-28. AllSides has low confidence in Al Jazeera, Deutsche Welle and Texas Tribune. It doesn't
 * rate the Dallas TV stations, so they aren't rated here either.
 */
export const RATINGS: Record<string, Rating> = {
  "Al Jazeera": "lean-left",
  BBC: "center",
  "CBS News": "lean-left",
  CNBC: "lean-left",
  DW: "center",
  "Fox News": "right",
  NPR: "lean-left",
  "New York Post": "right",
  "New York Times": "lean-left",
  "PBS NewsHour": "lean-left",
  "Texas Tribune": "lean-left",
  "The Hill": "center",
  "Wall Street Journal": "center",
  "Washington Examiner": "lean-right",
};

const feed = (
  id: string,
  outlet: string,
  section: Section,
  url: string,
  more: Partial<Source> = {},
): Source => ({ id, outlet, section, url, ...more });

/** Fox puts a columnist's name in capitals first: "JANE DOE: Why…". */
const notColumnist = ({ title }: FeedItem) =>
  !/^[A-Z][A-Z.'’-]+( [A-Z][A-Z.'’-]+){1,3}: /.test(title) ||
  /^[^:]*\b(BREAKING|NEWS|LIVE|FOX|EXCLUSIVE|WATCH|UPDATE)\b/.test(title);

const notShopping = (item: FeedItem) =>
  !item.categories.some((c) => /deals|shopping|gift/i.test(c));

export const SOURCES: Source[] = [
  feed(
    "bbc-world",
    "BBC",
    "World",
    "https://feeds.bbci.co.uk/news/world/rss.xml",
  ),
  feed("npr-world", "NPR", "World", "https://feeds.npr.org/1004/rss.xml"),
  feed(
    "pbs-world",
    "PBS NewsHour",
    "World",
    "https://www.pbs.org/newshour/feeds/rss/world",
  ),
  feed(
    "cbs-world",
    "CBS News",
    "World",
    "https://www.cbsnews.com/latest/rss/world",
  ),
  feed(
    "aljazeera",
    "Al Jazeera",
    "World",
    "https://www.aljazeera.com/xml/rss/all.xml",
  ),
  feed("dw", "DW", "World", "https://rss.dw.com/rdf/rss-en-world"),
  feed(
    "wsj-world",
    "Wall Street Journal",
    "World",
    "https://feeds.content.dowjones.io/public/rss/RSSWorldNews",
  ),
  feed(
    "fox-world",
    "Fox News",
    "World",
    "https://moxie.foxnews.com/google-publisher/world.xml",
    { keep: notColumnist },
  ),
  feed(
    "nypost-world",
    "New York Post",
    "World",
    "https://nypost.com/world-news/feed/",
  ),

  feed(
    "bbc-us",
    "BBC",
    "US",
    "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml",
  ),
  feed("npr-us", "NPR", "US", "https://feeds.npr.org/1003/rss.xml"),
  feed(
    "pbs-us",
    "PBS NewsHour",
    "US",
    "https://www.pbs.org/newshour/feeds/rss/nation",
  ),
  feed("cbs-us", "CBS News", "US", "https://www.cbsnews.com/latest/rss/us"),
  feed("thehill", "The Hill", "US", "https://thehill.com/homenews/feed/"),
  feed(
    "wsj-us",
    "Wall Street Journal",
    "US",
    "https://feeds.content.dowjones.io/public/rss/RSSUSnews",
  ),
  feed(
    "fox-us",
    "Fox News",
    "US",
    "https://moxie.foxnews.com/google-publisher/us.xml",
    { keep: notColumnist },
  ),
  feed(
    "fox-politics",
    "Fox News",
    "US",
    "https://moxie.foxnews.com/google-publisher/politics.xml",
    { keep: notColumnist },
  ),
  feed("nypost-us", "New York Post", "US", "https://nypost.com/us-news/feed/"),
  feed(
    "washex",
    "Washington Examiner",
    "US",
    "https://www.washingtonexaminer.com/feed",
  ),

  feed(
    "wfaa",
    "WFAA",
    "DFW",
    "https://www.wfaa.com/feeds/syndication/rss/news/local",
    {
      keep: (item) =>
        !/\/(nation-world|national[\w-]*|politics|sports|life|entertainment)\//.test(
          item.url,
        ),
    },
  ),
  feed(
    "fox4",
    "Fox 4",
    "DFW",
    "https://www.fox4news.com/rss/category/local-news",
  ),
  // Statewide, so it only joins a DFW story that a local station also has.
  feed(
    "texastribune",
    "Texas Tribune",
    "Texas",
    "https://www.texastribune.org/feeds/main/",
  ),

  feed(
    "tc-startups",
    "TechCrunch",
    "Startups and YC",
    "https://techcrunch.com/category/startups/feed/",
  ),
  feed(
    "ycblog",
    "YC blog",
    "Startups and YC",
    "https://www.ycombinator.com/blog/rss",
  ),
  feed(
    "producthunt",
    "Product Hunt",
    "Launches",
    "https://www.producthunt.com/feed",
    { undated: true, withSummary: true },
  ),
  feed(
    "mittr",
    "MIT Technology Review",
    "Emerging tech",
    "https://www.technologyreview.com/feed/",
  ),
  feed(
    "ars",
    "Ars Technica",
    "Emerging tech",
    "https://feeds.arstechnica.com/arstechnica/index",
    { keep: notShopping },
  ),
  feed(
    "verge",
    "The Verge",
    "Emerging tech",
    "https://www.theverge.com/rss/index.xml",
    { keep: notShopping },
  ),

  feed(
    "cnbc",
    "CNBC",
    "Business",
    "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664",
  ),
  feed(
    "wsj-markets",
    "Wall Street Journal",
    "Business",
    "https://feeds.content.dowjones.io/public/rss/RSSMarketsMain",
  ),
  feed(
    "wsj-business",
    "Wall Street Journal",
    "Business",
    "https://feeds.content.dowjones.io/public/rss/WSJcomUSBusiness",
  ),
  feed(
    "wsj-economy",
    "Wall Street Journal",
    "Business",
    "https://feeds.content.dowjones.io/public/rss/socialeconomyfeed",
  ),
  feed(
    "nyt-business",
    "New York Times",
    "Business",
    "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
  ),
  feed(
    "nyt-economy",
    "New York Times",
    "Business",
    "https://rss.nytimes.com/services/xml/rss/nyt/Economy.xml",
  ),
  feed(
    "cnbc-economy",
    "CNBC",
    "Business",
    "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258",
  ),
  feed(
    "bbc-business",
    "BBC",
    "Business",
    "https://feeds.bbci.co.uk/news/business/rss.xml",
  ),
  feed("npr-business", "NPR", "Business", "https://feeds.npr.org/1017/rss.xml"),
];

const OPINION_LINK =
  /\/(opinions?|editorials?|commentary|columns?|op-ed)(\/|$)/i;
const OPINION_TITLE =
  /^(opinion|editorial|commentary|analysis|column)\b\s*[:|]/i;

export const isOpinion = (item: FeedItem) =>
  OPINION_LINK.test(new URL(item.url).pathname) ||
  OPINION_TITLE.test(item.title) ||
  item.categories.some((c) => /^(opinions?|editorials?|commentary)$/i.test(c));

/** Round-ups and streams mention many stories, so they would glue unrelated ones together. */
export const isRoundup = (item: FeedItem) =>
  /top headlines|\. And, |news wrap|week in (pictures|review)|morning (briefing|newsletter)|live updates|^watch( live)?:|quiz\b|market talk|photos of the/i.test(
    item.title,
  );
