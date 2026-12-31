# Glob: vision

Status: direction agreed, 2026-12-28.

## What it is

A private, phone-first daily page: a few brain games, news, markets and tech. One user, served
from the home server, opened from an icon on the phone's home screen.

## Principles

1. **An edition, not a feed.** Glob publishes one edition each morning and it has an end. When you reach
   the bottom, you're done. Market prices refresh when you open the page; the news doesn't churn.
2. **Show the spread, don't claim neutrality.** See "News" below.
3. **Every item links to its source.** Glob shows headlines and short summaries, never copied full articles.
4. **A broken source never breaks the page.** Its section shows the last good data and how old it is.
5. **Goofy frame, serious content.** Jokes live in the mascot, games, empty states and loading screens.
   They never touch the wording of news.

## Sections, in page order

| Section | What it shows |
|---|---|
| Hello | Glob the mascot, date, weather, today's streak |
| Play | Today's games and which are done |
| News | World, US, DFW: about 5 stories each |
| Money | What is happening in the economy, then prices and dates (see below) |
| Tech | About six stories with synopses, then launches and top Hacker News as links |
| The end | A sign-off. No infinite scroll |

## News: what "unbiased" means here

No outlet, and no AI summary, is completely unbiased: choosing which stories to run is already a judgment.
Glob makes bias visible instead of promising it is gone:

- The same story is grouped across outlets with different leanings, and says how many lean each way.
- Stories rank by how many outlets *across the spread* cover them, not by clicks or by one editor's pick.
- A story carried by only one side says so instead of being hidden.
- Opinion pieces are filtered out where the feed identifies them.
- Leanings come from a published media-bias rating, recorded with its source, not from Glob's own opinion.

Each story has a short synopsis, written each morning by Claude from the outlets' headlines and blurbs only. It
attributes claims, uses neutral words, and adds a line where outlets' facts conflict. The page says that AI wrote
it, and every outlet's own headline and link stays one tap away, so it can be checked.

## Money: the overall picture

The economy first, prices second. Not a stock tracker. In order:

- **Top stories**: about six business and economy stories, chosen by Claude for the overall picture, with synopses.
- **Prices**: S&P 500, Nasdaq, Dow, small companies and the VIX (how nervous the market is); 10-year Treasury
  yield, oil, gold, the euro and Bitcoin. Eight markets around the world are folded, each with its last close.
- **Coming up**: Fed meetings, inflation, jobs and GDP release dates.

It says what moved. It says why only when a linked source does.

## Games

Own names, own puzzles, same kind of fun. No copying of another site's daily puzzles.

- **Clumps**: 16 words, 4 hidden groups of 4, four mistakes allowed (the Connections idea).
- **Five**: guess the five-letter word in six tries.
- **Mini crossword**: 5x5, original grids and clues, with a clock (the NYT Mini idea).
- **Where on Glob**: guess the country from its outline, with distance and direction hints.
- **Before or After**: put five events in order.
- **Mini sudoku**: 6x6.
- **Snag**: Glob's own. One hidden thread runs through every stitch of a 5x5 patch. Tug two stitches to learn how much
  thread is between them, and draw it in as few tugs as you can. Par is 6.

Crossword clues are written ahead of time by Claude and solved blind by a second Claude before they are used.

Clumps is the hard one: a good puzzle needs red herrings but only one valid answer. Puzzles are written in
batches ahead of time, checked for duplicates and ambiguity, and stored unseen, so you can play them fresh.

Playing one game a day keeps the streak going.

## Look and feel

Glob is a round blob whose mood follows the day: smug on a streak, melting in Texas heat, sweating when
markets drop. Big thumb targets, light and dark modes. The look is a loud golf sweater on a calm page:
see `design.md`.

## Not doing

Sports for now (maybe a future edition), a personal stock watchlist, accounts, other users, public access, comments, push notifications, trading or investment advice.
