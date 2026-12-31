# 008 — Tech reads like the news

**Lane:** quick

## What and why

News and Money read like a newspaper, but Tech is still a green panel of bare headlines, some of them listicles
or politics. Tech gets the same treatment: plain paper, newspaper type, and a synopsis per story.

## Done when

- A1. Tech is plain paper between its green knitted bands, matching News and Money in light and dark.
- A2. It opens with "Top stories": up to six, the first one large, each with a plain headline, a two or three sentence
  synopsis and links to the originals.
- A3. Claude chooses them in the 5:30 job from TechCrunch, The Verge, Ars Technica, MIT Technology Review and the YC
  blog: new technology, startups, AI and the big companies. No listicles, reviews, shopping, or stories already in News
  or Money.
- A4. "Launches" (Product Hunt) and "Top Hacker News" follow as short lists of links in the same type, without
  synopses: Product Hunt gives one line and Hacker News only a title, too little to summarize honestly.
- A5. If the writing fails, the outlets' own headlines show, it retries as News does, and News and Money are unaffected.
- A6. Editions made before this, and an old copy of the app on the phone, still open.

## Out of scope

- New tech sources, the YC company spotlight, reading the full articles.

## What changes

- **Data:** the edition gains optional `techStories`; `tech` keeps its shape and holds the two lists. No table changes.
- **Screens:** Tech. Political leanings aren't shown there. `docs/design.md` and `docs/vision.md` updated to match.

---

## Work log

- [x] Choices, writer and saved edition, with tests
- [x] Tech screen, with browser tests
- [x] One real writing run on a copy of the live data
- [x] Review, docs

### Changed after approval

- 2026-12-31: Tech looks back two days instead of 30 hours, because tech outlets are quiet at weekends, and leaves out
  what the last edition had.

### Deferred
