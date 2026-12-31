# 009 — A daily mini crossword

**Lane:** quick

## What and why

The user wants a daily crossword like the NYT Mini. Glob gets its own: a new 5 by 5 puzzle each day, with original
grids and clues, that takes a few minutes on a phone.

## Done when

- A1. "Mini crossword" is the seventh game in Play, with a new puzzle each day. It counts toward the streak and works
  offline.
- A2. It plays like the NYT's: tap a square to select it, tap again to switch between across and down, the current word is
  highlighted, its clue sits above the keyboard with arrows to the previous and next clue, and typing moves along and
  skips to the next unfilled word. A computer keyboard works too.
- A3. A small clock runs while it is open. Check and Reveal work on a square, a word or the whole grid.
- A4. A full grid with a mistake says so without saying where. Solving it shows the time, and whether anything was revealed.
- A5. Leaving and coming back keeps the letters and the time.
- A6. 60 puzzles to start. A test proves every grid: each across and down is a listed answer with one clue, every square
  is in both an across and a down word, and no answer repeats within a puzzle.
- A7. Every clue was checked by a second Claude that saw only the clue and the crossing letters, not the answer. Clues
  it couldn't get were rewritten or the puzzle dropped.

## Out of scope

- A bigger Sunday puzzle, themes, a 15 by 15, and clues about this week's news.

## What changes

- **Data:** a new game id, `crossword`, in saved results. No table changes.
- **Content:** answers are common words from a list that is free to use (recorded in `docs/sources.md`). Code fills the
  grids; Claude writes the clues ahead of time, so no puzzle depends on the morning job.
- **Screens:** the new game, and its row and icon in Play.

---

## Work log

- [x] Word list, grid filler, 60 grids
- [x] Clues, then the blind check
- [x] Game rules and screen, with tests
- [x] Review, docs

### Changed after approval

- 2026-12-31: the clue check was stricter: the second Claude first got no crossing letters, only the length.

### Deferred

- A bigger Sunday puzzle: roadmap.
