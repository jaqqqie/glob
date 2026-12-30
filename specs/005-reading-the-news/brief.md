# 005 — News and money you can read

**Lane:** quick. Scope and look agreed in chat on 2026-12-30; design option A, "Front page".

## What and why

The news was hard to read on coloured cards and gave headlines without saying what happened. News and Money become
plain newspaper pages: each story has a neutral headline and a short synopsis, and Money leads with business and
economy stories instead of prices.

## Done when

- A1. After the morning's stories are gathered, Claude Code writes a headline and a 2–3 sentence synopsis for each.
- A2. It works only from the outlets' headlines and blurbs, with no tools, files or web. The page says so.
- A3. Where outlets state conflicting facts, one line says how. Otherwise there is no such line.
- A4. Money opens with up to six stories chosen for the overall picture of the economy. Prices and dates follow.
- A5. Every outlet's own headline, leaning and link is one tap away; a story from one outlet links directly.
- A6. If the writing fails, the edition still appears with an outlet's own headline, says so, and tries again for 3 hours.
- A7. News and Money are plain paper between knitted bands, in light and dark, down to 320 px wide.

## Out of scope

- The games (next brief). Tech keeps its look. Reading full articles.

## What changes

- **Data:** stories in an edition can carry what was written about them; an edition has business stories. No table changes.
- **Service:** runs `claude -p` on the owner's own login. An optional one-year token goes in the ignored env file.

---

## Work log

- [x] Business sources, the writer, schedule, with tests
- [x] News and Money pages
- [x] Checks and review: 4 findings, all fixed

### Changed after approval

### Deferred
- A one-year sign-in token (`claude setup-token`); the current sign-in ends around 2027-01-15.
