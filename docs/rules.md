# Project rules

Rules that must never break, whichever lane the work is on. Keep each to one or two lines. A rule
that a check can enforce belongs in `scripts/verify`, with a pointer here at most.

## Risky areas

A change that touches any of these goes through the full lane (`/leanflow:feature`): a plan, tests
written first by a separate agent, a security review and the full check.

- Making Glob reachable beyond the Tailscale network. There is no login. Routine `tailscale serve` setup doesn't count.
- Deleting or restructuring saved data (streaks, results, unseen puzzles). Adding a new table doesn't count.

Revisit this list if Glob ever becomes public or gets other users.

## Rules

Taken from the vision, sources and ADR 001, which have the reasons.

1. The app listens on 127.0.0.1 only. Nothing is opened to the internet.
2. The page reads only from SQLite, never directly from a source.
3. A source adapter fails alone: its section shows the last good data and its age.
4. Every item links to its source. Headlines and short summaries only, never full articles.
5. Jokes never touch the wording of news.
6. If a site refuses automated requests, don't disguise the request to get around it.
7. Keys live in the ignored `.env`, never in the repo.

## Changing this file

Changes need the user's approval. The retro proposes them; see `.leanflow/budgets` for this file's
word limit.
