# 002 — The daily page's look, with sample content

**Lane:** quick

## What and why

The placeholder becomes the real daily page: Glob, the overview, Play, News, Money, Tech and the end, in the
sweater look you chose. All content is invented and labelled so. This settles the look on the phone before M1
puts real headlines into it.

## Done when

- A1. The page matches `mockup.html` (version H2) at iPhone size, in light and dark, following the phone's setting.
- A2. A "Sample content" strip stays at the top of the screen, so nothing invented can pass for news.
- A3. Tapping an overview tile jumps to its section. World, US and DFW jump within News.
- A4. While scrolling, each section's knitted name stays in view with the current group beside it.
- A5. Glob's three moods (streak, heat, market drop) and the loading, not ready and offline screens can each be
  opened by address, for example `/?day=heat` or `/?state=offline`.
- A6. Nothing overflows sideways at 320 px wide, and reduced motion is respected.
- A7. The home-screen icon is Glob in his hat, replacing the green stand-in.
- A8. `scripts/verify --quick` and the page's browser tests pass.

## Out of scope

- Real sources, storage and an API: M1. Playable games and real streaks: M2.
- Detecting a real offline or not-ready state. Those screens exist here but only open by address.
- The mockup's control bar and its wide-screen layout. On a computer the page is one centred phone-width column.

## What changes

- **Screens:** the one page, split into React components. Colours and other tokens go in `web/src/tokens.css`,
  and `docs/design.md` will name that file.
- **Data:** none saved. The sample edition is one typed file, `web/src/sample.ts`. Its types are a first draft of
  what M1 will fill. Dates are fixed (Thursday, October 15), as in the mockup.
- **Taps with nowhere to go:** sample stories have no real source and the games don't exist, so tapping one shows
  a short note saying that. Real links arrive with real content.
- **Knit patterns and Glob:** drawn in code as in the mockup. No image files, no new dependencies.
- **Tests:** unit tests for the one-sided-story label, trading-day dates and the choice of next game. Browser tests
  for the jumps, the current group, each state and the fit.

## Git

Stays on `001-empty-page`, uncommitted, as you asked. The brief has its own folder.

---

<!-- Below this line is the builder's working space. The user doesn't need to review it. -->

## Work log

- [x] Tokens, sample edition and its types, logic with unit tests
- [x] Knit patterns, Glob, section components, states
- [x] Icon files from the new Glob
- [x] Browser tests; compare screenshots with the mockup in light and dark
- [x] `docs/design.md`, `docs/roadmap.md`
- [x] Quick check, browser tests, one review (one finding, fixed: the last Tech group was never named)

### Changed after approval

- 2026-12-28: two small differences from the mockup, where its wording would have been untrue. A story carried by one
  side plus an unrated outlet gets no "only left-leaning" label. The age of stale items is counted from the dates, not
  fixed at two days (on the hot day it is four).
- 2026-12-28: `biome.json` skips `specs/**/*.html`, because the mockup copy failed the quick check.

### Deferred
