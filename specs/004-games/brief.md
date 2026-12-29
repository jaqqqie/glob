# 004 — Five daily games and a streak

**Lane:** quick. Built on autopilot, like 003.

## What and why

The five games on the page become playable, and playing one a day keeps the streak going. Covers M2, and the three games
the roadmap had under Later.

## Done when

- A1. Clumps, Five, Where on Glob, Before or After and Mini sudoku each open from the page, with a new puzzle every day.
- A2. Leaving a game and coming back keeps your place, also after the phone closes the app.
- A3. A finished game shows as done with its result, and counts for the streak. The first result of a day stands.
- A4. Games work without a connection. Their results are sent when the server is back, up to a week late.
- A5. Every Clumps puzzle has 16 different words. Every sudoku has exactly one answer.
- A6. Hits and misses never depend on colour alone.

## Out of scope

- Playing past days, sharing results, hints and statistics.

## What changes

- **Data:** the `results` table. `POST /api/results` saves one.
- **Screens:** one screen per game, opened inside the page. Back returns to where you were.
- **Puzzles:** 30 Clumps puzzles, written for Glob, so they repeat after 30 days. Words for Five come from
  `an-array-of-english-words` (MIT); country positions from `world-countries` (ODbL).

---

## Work log

- [x] Game rules and puzzles, with tests
- [x] Game screens
- [x] Checks and review

### Choices made without asking

- Any finished game keeps the streak, also a lost one. Giving up on the sudoku counts as finished.
- Six guesses for Where on Glob, three tries for Before or After. Very small countries are never the answer.
- A game open at midnight stays open, and counts for the day it was started.

### Deferred
