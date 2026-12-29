# Glob

A private, phone-first daily page (games, news, markets, tech) for one user, served from the home
server over Tailscale. What it is and isn't: `docs/vision.md`. What's next: `docs/roadmap.md`.
Stack and shape: `docs/adr/001-stack-and-hosting.md`. Which feeds work: `docs/sources.md`.

TypeScript on Node 24, with pnpm.

## How work flows here

This project uses the leanflow plugin.

- **Trivial changes:** done directly, no paperwork.
- **Most changes:** `/leanflow:quick <description>` — a one-page brief you approve (`specs/NNN-name/brief.md`), built by one agent with its tests, the quick check, one review.
- **Risky changes** (the areas listed in `docs/rules.md`): `/leanflow:feature <description>` — adds a plan, tests written first by a separate agent, a security review and the full check.
- **Rules that must never break:** `docs/rules.md`. Decisions that outlive a feature: `docs/adr/`.
- **Things that went wrong:** one line in `docs/lessons.md`. `/leanflow:retro` turns repeats into rules or checks, within the word limits in `.leanflow/budgets`.
- One brief per session: start a new session for each new brief.

## Checks

`scripts/verify` is the only definition of passing.

- `scripts/verify --fast <files>` — after every edit (hook). Biome format and lint.
- `scripts/verify --quick` — before a turn ends with code changes (hook), and before any agent reports. Word limits, Biome, types, unit tests.
- `scripts/verify` — the full check, once per full-lane feature, after review fixes. Exits 3 until browser tests exist.
- Slower tests for a quick-lane change: none exist yet. Once Playwright is added, a change to a screen runs that screen's test file with `pnpm exec playwright test <file>`; changes to adapters or storage need only the unit tests.

## Git

- One branch per brief, named like its folder (`NNN-short-name`).
- Never commit or push unless the user asks.
