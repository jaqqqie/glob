import { expect, type Page, test } from "@playwright/test";
import type { Page as GlobPage } from "../shared/edition.ts";
import {
  clumpsFor,
  countryFor,
  eventsFor,
  fiveFor,
  sudokuFor,
} from "../web/src/games/rules.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

// These use the real server, with the edition from seed.ts.

const today = async (page: Page) =>
  ((await (await page.request.get("/api/page")).json()) as GlobPage).today;

const openGame = (page: Page, name: string) =>
  page
    .locator("#play")
    .getByRole("button", { name: new RegExp(name) })
    .click();

test("real headlines open their source, with no sample strip", async ({
  page,
}) => {
  await page.goto("/");
  const first = page.locator("#news a.report, #news a.solo").first();
  await expect(first).toHaveAttribute("href", "https://example.com/story");
  await expect(first).toHaveAttribute("target", "_blank");
  await expect(first).toBeHidden();
  await page.locator("#news summary").first().click();
  await expect(first).toBeVisible();
  await expect(page.locator(".strip")).toHaveCount(0);
});

test("before the day's edition is made, the last one is a tap away", async ({
  page,
}) => {
  await page.route("/api/page", async (route) => {
    const body = (await (await route.fetch()).json()) as GlobPage;
    if (body.edition) body.edition.date = "2026-01-05";
    await route.fulfill({ json: body });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "isn’t ready",
  );
  await page.getByRole("button", { name: "Read Monday’s" }).click();
  await expect(page.locator("#news .story").first()).toBeVisible();
});

test("without a connection the last page still opens, and says so", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".strip")).toContainText("No connection");
  await expect(page.locator("#news .story").first()).toBeVisible();
  await openGame(page, "Clumps");
  await expect(page.locator(".words button")).toHaveCount(16);
});

test("the saved page opens when Glob is down but Tailscale isn't", async ({
  page,
  context,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // What `tailscale serve` answers when nothing is listening behind it.
  await context.route("**/*", (route) =>
    route.fulfill({ status: 502, body: "bad gateway" }),
  );
  await page.reload();
  await expect(page.locator(".strip")).toContainText("No connection");
  await expect(page.locator("#news .story").first()).toBeVisible();
  // It keeps asking, so it recovers without being reopened.
  await context.unroute("**/*");
  await page.clock.runFor(16_000);
  await expect(page.locator(".strip")).toHaveCount(0);
});

test("a sample game leaves the real one alone", async ({ page }) => {
  const cell = page.locator(".sudoku button:enabled").first();
  const put = async (n: number) => {
    await cell.click();
    await page
      .locator(".numbers button")
      .nth(n - 1)
      .click();
  };
  await page.goto("/#game-sudoku");
  await put(1);
  await page.goto("/?day=smug#game-sudoku");
  await put(2);
  await page.goto("/#game-sudoku");
  await expect(cell).toHaveText("1");
});

test("a first visit without a server says what to check", async ({ page }) => {
  await page.route("/api/page", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("Check that Tailscale is on")).toBeVisible();
  await page.unroute("/api/page");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#news .story").first()).toBeVisible();
});

test("back from a game returns to the same place", async ({ page }) => {
  await page.goto("/");
  await page.locator("#play").evaluate((el) => el.scrollIntoView());
  const before = await page.evaluate(() => scrollY);
  await openGame(page, "Mini sudoku");
  await expect(page.locator(".sudoku")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".sudoku")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
});

test("all five games can be played to the end, and count", async ({ page }) => {
  const day = await today(page);
  await page.goto("/");
  const back = page.getByRole("button", { name: "Back" });

  await openGame(page, "Clumps");
  const { clumps } = clumpsFor(day);
  const pick = async (words: string[]) => {
    for (const word of words) {
      await page.getByRole("button", { name: word, exact: true }).click();
    }
    await page.getByRole("button", { name: "Check", exact: true }).click();
  };
  const [first, second, ...others] = clumps;
  const mixed = [
    ...(first?.words.slice(0, 3) ?? []),
    ...(second?.words.slice(0, 1) ?? []),
  ];
  await pick(mixed);
  await expect(page.getByText("One away")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Mistakes left: 3")).toBeVisible();
  for (const clump of [first, second, ...others])
    await pick(clump?.words ?? []);
  await expect(page.locator(".game-over")).toContainText("1 mistake");
  await back.click();

  await openGame(page, "Five");
  await page.keyboard.type("zzzzz");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Not in the word list")).toBeVisible();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Backspace");
  for (const letter of fiveFor(day)) {
    await page.getByRole("button", { name: letter, exact: true }).click();
  }
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.locator(".game-over")).toContainText("Got it in 1");
  await back.click();

  await openGame(page, "Where on Glob");
  const { name } = countryFor(day);
  await page.getByLabel("Guess 1").fill("tuv");
  await page.getByRole("button", { name: "Tuvalu" }).click();
  await expect(page.locator(".places li")).toContainText(
    /mi (north|south|east|west)/,
  );
  await page.getByLabel("Guess 2").fill(name);
  await page.getByRole("button", { name, exact: true }).click();
  await expect(page.locator(".game-over")).toContainText(name);
  await back.click();

  await openGame(page, "Before or After");
  const order = eventsFor(day);
  const right = order.toSorted((a, b) => a.year - b.year);
  // A wrong check first: the swap that puts them right must not end the game by itself.
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Tries left: 2")).toBeVisible();
  for (const [i, event] of right.entries()) {
    const at = order.indexOf(event);
    if (at === i) continue;
    await page.locator(".events button").nth(i).click();
    await page.locator(".events button").nth(at).click();
    const moved = order[i];
    if (moved) [order[i], order[at]] = [event, moved];
  }
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator(".game-over")).toContainText("In order");
  await back.click();

  await openGame(page, "Mini sudoku");
  const { given, answer } = sudokuFor(day);
  for (const [i, value] of answer.entries()) {
    if (given[i]) continue;
    await page.locator(".sudoku button").nth(i).click();
    await page
      .locator(".numbers button")
      .nth(value - 1)
      .click();
  }
  await expect(page.locator(".game-over")).toContainText("Solved");
  await back.click();

  await expect(page.locator("#play .now")).toHaveText("5 of 5 done");
  await expect(page.locator(".say")).toContainText("1-day streak");
  // The server has them too, not only this phone.
  const saved = (await (
    await page.request.get("/api/page")
  ).json()) as GlobPage;
  expect(saved.results).toHaveLength(5);
  expect(saved.results.every((result) => result.won)).toBe(true);
});

test("every game fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const id of ["clumps", "five", "where", "order", "sudoku"]) {
    await page.goto(`/?day=smug#game-${id}`);
    await expect(page.locator(".game-body")).toBeVisible();
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll(".game :not(svg, svg *)")]
        .filter(
          (el) =>
            el.getBoundingClientRect().right >
              document.documentElement.clientWidth ||
            (el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1),
        )
        .map((el) => `${el.className} ${el.textContent}`),
    );
    expect(wide, id).toEqual([]);
  }
});
