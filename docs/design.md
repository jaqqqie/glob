# Design

How Glob looks and behaves, so new screens match the old ones. Only what was decided. Values live in
code; this says what they are for. Keep it under 500 words.

## Who it is for

One person on an iPhone, in the morning, who wants to catch up, play a game and be done.

## Look

A loud golf sweater on a calm page.

- **Tokens:** every colour is in `web/src/tokens.css`. Knit patterns are in `web/src/knit.tsx`, Glob in `web/src/Glob.tsx`.
- **Knit:** patterns are for bands and edges. Text always sits on flat colour, never on a pattern.
- **Section colours:** Play yellow, News blue, Money pink, Tech green. Each also has its own knit pattern,
  used on its overview tile and its band. Don't use a section's colour as another section's background.
- **Colour is never the only signal:** ups, downs and political leanings also have words or shapes.
- **Golf stays in the clothes and colours:** no course scenes, no real brands, no jokes in the news.
- **Light and dark:** both are full designs. Check every screen in both.

## Patterns

- **Overview:** four tiles under the greeting, one per section, each with its key fact. Tapping one jumps there.
- **Sections:** Play is a rounded coloured panel. News, Money and Tech are for reading: plain paper between knitted
  bands, newspaper type, no cards. In every section the knitted name stays at the top while scrolling,
  with the current group beside it (for News, buttons for World, US and DFW).
- **Games:** they look and move like the game they are based on, in Glob's colours: solid tiles on the page's background,
  under Play's band and knitted name. A guess is answered with movement first, then colour, and marks also differ by
  shape. Remarks float over the game for two seconds. Nothing moves when the phone asks for less motion.
- **Stories:** a headline and a synopsis; the first in each group is large. Outlets, leanings (not in Tech) and links are one tap away.
  The page says once per section that AI wrote the synopses.
- **Stale data:** a note inside the section says what is old, how old, and that the source didn't answer.
- **Loading, not ready, offline:** the argyle band, Glob, one plain sentence, and at most one button.

## Glob

Orange, small on the page, in a knit hat and argyle sweater. His clothes and face follow the day: smug on a
streak, melting with the sweater off in the heat, collar up and sweating when markets drop. Asleep while
loading or not ready, puzzled when offline.

## Decided

- 2026-12-28: the sweater look, version H2, chosen from four rounds of mockups.
- 2026-12-30: News and Money as a newspaper front page, because text on coloured cards was hard to read. Tech too, a day later.
