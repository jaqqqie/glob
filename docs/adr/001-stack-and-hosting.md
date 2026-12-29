# ADR 001: stack and hosting

Status: accepted 2026-12-28 (Tailscale-only hosting, and the stack).

## Hosting

Run on this server, reachable only over the existing Tailscale network, which the phone and Mac are already on.

- `tailscale serve` gives an HTTPS address inside the tailnet. HTTPS is needed for home-screen install and
  offline use. It may need HTTPS certificates switched on once in the Tailscale admin page.
- The app listens on 127.0.0.1 only. Nothing is opened to the internet, so there is no login to build.
- A systemd user service starts it at boot (lingering is already on for this account).
- Trade-off: the phone must have Tailscale connected, and the server must be on. The last edition is cached
  on the phone for when it isn't.

## Stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript on Node 24, pnpm | Already installed; one language throughout |
| Server | Hono | Small; serves the API and the built page from one process |
| Page | React + Vite, installable as a web app | Games need real interactivity |
| Storage | SQLite, one file | One user; a backup is a file copy |
| Fetching | Scheduled inside the server process | No queue or second service to run |
| Checks | Biome, Vitest, Playwright at phone size | Behind `scripts/verify` |

Considered: Flutter (used in Playcloud; heavy for a text page) and Supabase (used in sports-mgmt; multi-user
features Glob doesn't need).

## Shape

Each source is an adapter: fetch, turn into a common item, save. Adapters fail alone. The page reads only from
SQLite, never directly from a source, so opening it is fast and doesn't depend on anyone else's site being up.
