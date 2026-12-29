import { XMLParser } from "fast-xml-parser";

export type FeedItem = {
  url: string;
  title: string;
  summary: string;
  /** Milliseconds, or null when the feed gives no usable date. */
  publishedAt: number | null;
  categories: string[];
  detail?: string;
};

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

const decode = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? whole;
    const hex = code[1]?.toLowerCase() === "x";
    const point = Number.parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
  });

/** Feed text can be HTML, sometimes escaped twice. The page only ever shows plain text. */
export const plainText = (html: string) =>
  decode(decode(html).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  isArray: (name) => ["item", "entry", "link", "category"].includes(name),
});

type Node = Record<string, unknown>;

const text = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return text(value[0]);
  if (value && typeof value === "object") return text((value as Node)["#text"]);
  return "";
};

/** Only web links: a feed must not be able to put a script behind a headline. */
export function webUrl(value: string): string | null {
  const url = URL.parse(value.trim());
  return url && /^https?:$/.test(url.protocol) ? url.href : null;
}

function link(node: Node): string | null {
  for (const each of (node.link as unknown[] | undefined) ?? []) {
    const attributes = each as Node;
    const rel = typeof each === "object" ? attributes["@rel"] : undefined;
    if (rel && rel !== "alternate") continue;
    const url = webUrl(decode(text(each) || text(attributes?.["@href"])));
    if (url) return url;
  }
  return null;
}

/** Reads RSS, Atom and RDF. Entries without a title or web link are skipped. */
export function parseFeed(xml: string): FeedItem[] {
  const root = parser.parse(xml) as Node;
  const feed = (root.rss ?? root.RDF ?? root.feed) as Node | undefined;
  if (!feed) throw new Error("not a feed");
  const channel = feed.channel as Node | undefined;
  const nodes = (channel?.item ?? feed.item ?? feed.entry ?? []) as Node[];
  return nodes.flatMap((node): FeedItem[] => {
    const title = plainText(text(node.title));
    const url = link(node);
    if (!title || !url) return [];
    const date = Date.parse(
      text(node.pubDate) ||
        text(node.published) ||
        text(node.date) ||
        text(node.updated),
    );
    return [
      {
        url,
        title,
        summary: plainText(
          text(node.description) || text(node.summary) || text(node.content),
        ).slice(0, 400),
        publishedAt: Number.isNaN(date) ? null : date,
        categories: ((node.category as unknown[]) ?? []).map(
          (c) => text(c) || text((c as Node)["@term"]),
        ),
      },
    ];
  });
}
