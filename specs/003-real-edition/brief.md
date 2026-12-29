# 003 — The first real edition, with stories grouped across outlets

**Lane:** quick. Built on autopilot: the user asked for as much of the roadmap as possible, and will look afterwards.

## What and why

Glob shows real news, tech and weather, made into one edition each morning. Covers M1, M3 and
M4 on the roadmap: the page was designed around grouped stories and prices, so they come together.

## Done when

- A1. After 5:30 each morning there is an edition for the day, also if the server was off at 5:30.
- A2. World, US and DFW show up to 5 stories each, ranked by how many sides, then how many outlets, carry them.
- A3. Every headline opens its source. Leanings are AllSides ratings, recorded with their date in `server/sources.ts`.
- A4. A source that fails doesn't stop the others. Its section says so, with the age of what is shown.
- A5. Opinion pieces are left out where the feed or link marks them.
- A6. Before the day's edition exists, the page says so and offers the last one.
- A7. Prices and weather refresh when the page is opened. Each market shows its own last close.
- A8. Without a connection, the last page opens from the phone with a note saying how old it is.

## Out of scope

- IPOs, which still have no source.
- AI summaries. Outlets that refused automated requests (AP, KERA, Guardian).

## What changes

- **Data:** a new SQLite file, `~/.local/share/glob/glob.sqlite`, with tables for items, sources, editions, weather and quotes.
- **API:** `GET /api/page` returns everything the page shows, read only from SQLite.
- **Screens:** the page reads the API. The sample content stays at `/?day=smug|heat|drop`, for checking the look.
- **New dependency:** `fast-xml-parser`, for the feeds.

---

## Work log

- [x] Storage, feeds, collecting, grouping, edition, schedule, with tests
- [x] Page on real data, not-ready and offline
- [x] Checks and review

### Choices made without asking

- At most two of five stories share a subject while there are others, so one event can't fill the page.
- Stories only one outlet has are picked by turns. Newest first favoured whoever posts the most.
- Outlets AllSides rates "Right" or "Left" say that, not "Leans right" or "Leans left".
- Weather is for DFW Airport. The place is at the top of `server/weather.ts`.
- Glob's market mood starts at a 1.5% fall of the S&P 500; his heat mood at a high of 100°.
- An edition is only made when at least a third of the news feeds answered; otherwise it tries again every ten minutes.

### Deferred
