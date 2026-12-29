# Sources

Each was requested once from this server on 2026-12-28. "Works" means it returned current data that day, not
that it is guaranteed. Exact URLs go in the adapters.

## Works, no key

| Section | Sources | Notes |
|---|---|---|
| World and US | BBC, NPR, PBS, CBS, Al Jazeera, DW, The Hill, WSJ World, Fox, NY Post, Washington Examiner | RSS |
| World and US | Reuters | Only through a Google News search feed; links pass through Google |
| DFW | WFAA, Fox 4 | RSS |
| Texas | Texas Tribune | RSS; newest item was 4 days old (holiday week) |
| Money | CNBC, MarketWatch headlines | RSS |
| Money | Yahoo Finance: 14 US and world indexes, 10-year yield, oil, gold, EUR/USD, Bitcoin | Unofficial; can change without notice. All 19 returned a price |
| Money | Federal Reserve press releases (RSS) and meeting calendar (web page) | Calendar must be read from the page |
| Money | BEA release schedule (GDP and others) | Web page, must be read from the page |
| Tech | Hacker News, TechCrunch, The Verge, Ars Technica, MIT Technology Review, Product Hunt, YC blog | API / RSS |
| Tech | yc-oss (YC company list) | Community-run; only its index file was tested |
| Weather | National Weather Service | Tested one DFW-area grid point; set the right one later |

## Problems

| Source | Result | What to do |
|---|---|---|
| AP, KERA | Refused (403) | Leave out unless they offer a permitted route |
| Guardian | Refused (403) | Look into their developer API (key) |
| Dallas Morning News | 404 at the address tried | Look for a current feed |
| NBC DFW | Loads, but newest item checked was from November | Leave out unless a fresher feed turns up |
| SEC filings (new S-1s) | Refused (403) | SEC asks automated clients to give a contact; owner decides which address to use |
| Nasdaq IPO calendar | No response in 20 s | Find another IPO source, probably one with a free key |
| BLS release calendar (inflation, jobs) | Refused (403) | Dates are published ahead; enter them by hand from the BLS site |
| FRED economic data | No response in 15 s | Retry; look into their API (key) |
| arXiv cs.AI | Loads, but empty that day | Retest on a weekday outside the holidays |

## Gaps to close

- **DFW is thin**: two working outlets, so side-by-side comparison will be weak there.
- **IPOs have no working source yet.**

## Rules

- Fetch politely: a few times a day for news, more often only for market prices while the page is open.
- If a site refuses automated requests, don't disguise the request to get around it.
- Keys live in an ignored `.env`, never in the repo.
