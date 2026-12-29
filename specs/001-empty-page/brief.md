# 001 — Empty page on the phone

**Lane:** quick

## What and why

Glob gets an icon on the iPhone's home screen that opens a placeholder page served by this server over
Tailscale. There is no content yet. This proves the whole path (build, server, HTTPS, phone, reboot) before
anything is built on it.

## Done when

- A1. `https://jaqqqie-dev.tail837e57.ts.net` opens the page on the iPhone, with no certificate warning.
- A2. Added to the home screen, it has a Glob icon and name, and opens full screen without Safari's bars.
- A3. The app listens on 127.0.0.1 only, and Tailscale Funnel (public access) is off.
- A4. After a server reboot, the page comes back without anyone logging in.
- A5. If the app crashes, it restarts by itself.
- A6. `scripts/verify` passes in full, including a browser test at phone size.

## Out of scope

- The real look and the mascot: next brief. The page and icon here are plain stand-ins.
- Opening without a connection: comes with the first edition, when there is something to cache.
- SQLite, sources and scheduling.

## What changes

- **Screens:** one page: the name "Glob", and a line saying the first edition isn't here yet. Follows the
  phone's light or dark mode.
- **App:** React + Vite page, served by Hono on `127.0.0.1:4600` (free today), as in ADR 001.
- **Server setup:** a systemd user service, `glob.service`, kept in the repo and installed by a script;
  `tailscale serve` passes HTTPS to the app. `scripts/deploy` rebuilds and restarts.
- **Checks:** Playwright added, using the Chrome already installed here. `scripts/verify` stops exiting 3,
  and `CLAUDE.md` is updated to match.

## Needs you

These need your admin login or password, or your phone:

1. Turn on HTTPS certificates in the Tailscale admin page (DNS section). They are off now. This puts the name
   `jaqqqie-dev.tail837e57.ts.net` in a public certificate log. The page itself stays private.
2. Run `sudo tailscale set --operator=$USER` once, so Glob's setup can run `tailscale serve` without sudo.
3. At the end: add it to the home screen, and reboot the server when it suits you. A2 and A4 stay unconfirmed
   until then.

## Open questions

- The repo has no commits, so there is no `main` to branch from. OK to commit the already-staged setup files
  to `main` first, then branch `001-empty-page`?

---

<!-- Below this line is the builder's working space. The user doesn't need to review it. -->

## Work log

- [x] Initial commit on `main`, branch `001-empty-page`
- [x] Page, manifest, placeholder icon
- [x] Server and its tests
- [x] Service file, `scripts/install-server`, `scripts/deploy`
- [x] Playwright, `scripts/verify`, `CLAUDE.md`
- [x] Service installed and enabled; A3 and A5 checked (killed it, came back within 7 s; loopback only; no Funnel)
- [x] Review: five findings, all fixed; each failure case re-tested
- [x] User: certificates on, operator set, then `scripts/install-server` again (A1)
- [x] User: add to home screen (A2)
- [ ] User: reboot (A4)

### Changed after approval

- 2026-12-28: `scripts/deploy` makes a separate release in `~/.local/share/glob` and switches to it, instead of
  rebuilding in this folder. The review showed that a branch switch or a failed build could break the live page.

### Deferred
