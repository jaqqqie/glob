# Sources

Each was requested once from this server on 2026-12-28. "Works" means it returned current data that day, not
that it is guaranteed. Exact URLs are in `server/sources.ts`, `money.ts` and `weather.ts`.

## Works, no key

| Section | Sources | Notes |
|---|---|---|
| World and US | BBC, NPR, PBS, CBS, Al Jazeera, DW, The Hill, WSJ World, Fox, NY Post, Washington Examiner | RSS |
| World and US | Reuters | Only through a Google News search feed; links pass through Google |
| DFW | WFAA, Fox 4 | RSS |
| Texas | Texas Tribune | RSS; newest item was 4 days old (holiday week) |
| Money | CNBC, Wall Street Journal, New York Times, BBC and NPR business and economy headlines | RSS. MarketWatch works too, but is mostly personal finance advice |
| Money | Yahoo Finance: 14 US and world indexes, 10-year yield, oil, gold, EUR/USD, Bitcoin | Unofficial; can change without notice. All 19 returned a price |
| Money | Federal Reserve meeting calendar | Web page; entered by hand, same file |
| Money | White House schedule of 2027 economic releases (jobs, inflation, GDP) | PDF, once a year; entered by hand in `server/calendar.ts` |
| Tech | Hacker News, TechCrunch, The Verge, Ars Technica, MIT Technology Review, Product Hunt, YC blog | API / RSS |
| Tech | yc-oss (YC company list) | Community-run; only its index file was tested |
| Weather | National Weather Service | Tested one DFW-area grid point; set the right one later |

Crossword answers come from SCOWL's common words (wordlist.aspell.net, through the npm package `wordlist-english`
1.2.1), free to use with its notice: Copyright 2000-2016 by Kevin Atkinson. The list itself isn't in Glob.

## Problems

| Source | Result | What to do |
|---|---|---|
| AP, KERA | Refused (403) | Leave out unless they offer a permitted route |
| Guardian | Refused (403) | Look into their developer API (key) |
| Dallas Morning News | 404 at the address tried | Look for a current feed |
| NBC DFW | Loads, but newest item checked was from November | Leave out unless a fresher feed turns up |
| SEC filings (new S-1s) | Refused (403) | SEC asks automated clients to give a contact; owner decides which address to use |
| Nasdaq IPO calendar | No response in 20 s | Find another IPO source, probably one with a free key |
| FRED economic data | No response in 15 s | Retry; look into their API (key) |
| arXiv cs.AI | Loads, but empty that day | Retest on a weekday outside the holidays |

## Leanings

AllSides ratings, looked up on 2026-12-28 and recorded in `server/sources.ts`. Its site refuses automated requests, so
check them by hand now and then. It doesn’t rate WFAA or Fox 4; they show as "Not rated".

## Gaps to close

- **DFW is thin**: two working outlets, so side-by-side comparison will be weak there.
- **IPOs have no working source yet.**

## Rules

- Fetch politely: a few times a day for news, more often only for market prices while the page is open.
- If a site refuses automated requests, don't disguise the request to get around it.
- Keys live in an ignored `.env`, never in the repo.
