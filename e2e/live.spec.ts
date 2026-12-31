import { expect, type Page, test } from "@playwright/test";
import type { Page as GlobPage } from "../shared/edition.ts";
import { crosswordFor } from "../web/src/games/crossword.ts";
import {
  clumpsFor,
  countryFor,
  eventsFor,
  fiveFor,
  sudokuFor,
} from "../web/src/games/rules.ts";
import { between, threadFor } from "../web/src/games/thread.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

// These use the real server, with the edition from seed.ts.

const today = async (page: Page) =>
  ((await (await page.request.get("/api/page")).json()) as GlobPage).today;

const openGame = (page: Page, name: string) =>
  page
    .locator("#play")
    .getByRole("button", { name: new RegExp(name) })
    .click();

/** Draws through Snag's stitches with one finger. */
async function dragOver(page: Page, stitches: number[]) {
  const patch = await page.locator(".patch").boundingBox();
  if (!patch) throw new Error("no patch");
  const size = patch.width / 5;
  for (const [i, stitch] of stitches.entries()) {
    await page.mouse.move(
      patch.x + ((stitch % 5) + 0.5) * size,
      patch.y + (Math.floor(stitch / 5) + 0.5) * size,
      // In one jump, as a quick finger does.
    );
    if (i === 0) await page.mouse.down();
  }
  await page.mouse.up();
}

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
  const cell = page.locator(".sudoku button:not(.given)").first();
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

test("all seven games can be played to the end, and count", async ({
  page,
}) => {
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

  await openGame(page, "Mini crossword");
  const crossword = crosswordFor(day);
  for (const { cells } of crossword.entries.slice(0, 5)) {
    for (const cell of cells) {
      await page
        .getByRole("button", {
          name: crossword.answer[cell] ?? "",
          exact: true,
        })
        .click();
    }
  }
  await expect(page.locator(".game-over")).toContainText(/Solved in \d+:\d\d/);
  await back.click();

  await openGame(page, "Where on Glob");
  const { name } = countryFor(day);
  await page.getByLabel("Guess 1").fill("tuv");
  await page.getByRole("button", { name: "Tuvalu" }).click();
  await expect(page.locator(".places li").first()).toContainText(
    /mi (north|south|east|west)/,
  );
  await page.getByLabel("Guess 2").fill(name);
  await page.getByRole("button", { name, exact: true }).click();
  await expect(page.locator(".game-over")).toContainText(name);
  await back.click();

  await openGame(page, "Before or After");
  const order = eventsFor(day);
  const right = order.toSorted((a, b) => a.year - b.year);
  // A wrong check first: the move that puts them right must not end the game by itself.
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Tries left: 2")).toBeVisible();
  const cards = page.locator(".events li");
  for (const [i, event] of right.entries()) {
    const from = (await cards.allTextContents()).findIndex((text) =>
      text.startsWith(event.text),
    );
    if (from === i) continue;
    const box = async (n: number) => {
      const { x, y, width, height } = (await cards
        .nth(n)
        .boundingBox()) as NonNullable<
        Awaited<ReturnType<typeof cards.boundingBox>>
      >;
      return [x + width / 2, y + height / 2] as const;
    };
    await page.mouse.move(...(await box(from)));
    await page.mouse.down();
    await page.mouse.move(...(await box(i)), { steps: 6 });
    await page.mouse.up();
    await expect(cards.nth(i)).toContainText(event.text);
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

  await openGame(page, "Snag");
  await page.locator(".patch button").nth(0).click();
  await page.locator(".patch button").nth(7).click();
  await dragOver(page, threadFor(day));
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator(".game-over")).toContainText("5 under par");
  await back.click();

  await expect(page.locator("#play .now")).toHaveText("7 of 7 done");
  await expect(page.locator(".say")).toContainText("1-day streak");
  // The server has them too, not only this phone.
  const saved = (await (
    await page.request.get("/api/page")
  ).json()) as GlobPage;
  expect(saved.results).toHaveLength(7);
  expect(saved.results.every((result) => result.won)).toBe(true);
});

test("the crossword turns, checks, reveals and keeps its place", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/?day=smug#game-crossword");
  const { answer, entries } = crosswordFor("2026-10-15");
  const [first, second] = entries;
  const [a = 0, b = 0] = first?.cells ?? [];
  const square = (i: number) =>
    page.getByRole("button", {
      name: new RegExp(`^Row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1},`),
    });
  const clue = page.locator(".clue-text");
  await expect(clue).toContainText(first?.clue ?? "");
  await square(a).click();
  await expect(clue).toContainText("down");
  await square(a).click();
  await page.keyboard.press("Enter");
  await expect(clue).toContainText(second?.clue ?? "");
  await page.getByRole("button", { name: "Previous clue" }).click();

  // One right and one wrong.
  await page.keyboard.type(`${answer[a]}${answer[b] === "z" ? "y" : "z"}`);
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await page.getByRole("button", { name: "Check word" }).click();
  await expect(square(a)).toHaveAccessibleName(/right$/);
  await expect(square(b)).toHaveAccessibleName(/wrong$/);

  await page.clock.runFor(65_000);
  await page.reload();
  await expect(page.getByRole("timer")).toHaveText(/^1:0\d$/);
  await expect(square(b)).toHaveAccessibleName(/wrong$/);

  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole("button", { name: "Reveal", exact: true }).click();
  const choices = page.locator(".helps > *");
  await expect(choices).toHaveCount(5);
  for (const choice of await choices.all()) {
    await expect(choice).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole("button", { name: "Reveal grid" }).click();
  const given = answer.filter(Boolean).length - 1;
  await expect(page.locator(".game-over")).toContainText(
    `${given} letters revealed`,
  );
});

test("a full crossword with a mistake opens again", async ({ page }) => {
  await page.goto("/?day=smug#game-crossword");
  // Its first square is black, so that isn't where to start.
  const { answer } = crosswordFor("2026-10-15");
  expect(answer[0]).toBeNull();
  await expect(page.locator(".crossword")).toBeVisible();
  await page.keyboard.type("z".repeat(answer.filter(Boolean).length));
  await expect(page.getByText("Not quite")).toBeVisible();
  await page.reload();
  await expect(page.locator(".clue-text")).toContainText("1 across");
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("button", { name: /, empty$/ })).toHaveCount(1);
});

test("a country guessed twice doesn't cost a try", async ({ page }) => {
  await page.goto("/?day=smug#game-where");
  const guess = async (name: string) => {
    await page.locator(".find input").fill(name);
    await page.keyboard.press("Enter");
  };
  await guess("niger");
  await guess("Niger");
  await expect(page.getByText("You already guessed Niger")).toBeInViewport();
  await expect(page.locator(".places .guess")).toHaveCount(1);
  await guess("xyz");
  await expect(page.getByText("No country by that name")).toBeInViewport();
});

test("a second finger leaves a dragged event alone", async ({ page }) => {
  await page.goto("/?day=smug#game-order");
  const cards = page.locator(".events li");
  const before = await cards.allTextContents();
  const list = page.locator(".events");
  const touch = { bubbles: true, button: 0, clientX: 100 };
  const at = async (n: number) => {
    const box = await cards.nth(n).boundingBox();
    return (box?.y ?? 0) + (box?.height ?? 0) / 2;
  };
  const [first, last] = [await at(0), await at(4)];
  // Made-up events have no real finger to capture.
  await list.evaluate((el) => {
    el.setPointerCapture = () => {};
  });
  const start = { ...touch, pointerId: 1, clientY: first };
  await cards.first().dispatchEvent("pointerdown", start);
  const other = { ...touch, pointerId: 2, clientY: last };
  await list.dispatchEvent("pointermove", other);
  await list.dispatchEvent("pointerup", other);
  expect(await cards.allTextContents()).toEqual(before);
  await expect(page.locator("[data-held]")).toHaveCount(1);
  await list.dispatchEvent("pointermove", { ...start, clientY: last });
  await expect(cards.last()).toHaveText(before[0] ?? "");
});

test("nothing moves in a game when the phone asks for less motion", async ({
  page,
}) => {
  await page.goto("/?day=smug#game-five");
  await page.keyboard.type("stare");
  await page.keyboard.press("Enter");
  await page.keyboard.type("abc");
  const moving = await page.evaluate(
    () =>
      [...document.querySelectorAll(".game *")].filter((el) => {
        const { animationName, transitionDuration } = getComputedStyle(el);
        return animationName !== "none" || transitionDuration !== "0s";
      }).length,
  );
  expect(moving).toBe(0);
});

test("a drawing that breaks a clue is refused, and Snag keeps its progress", async ({
  page,
}) => {
  await page.goto("/?day=smug#game-snag");
  const stitch = (n: number) => page.locator(".patch button").nth(n);
  await stitch(0).click();
  await stitch(4).click();
  await expect(page.locator(".clues button")).toHaveCount(1);
  await expect(page.getByText("Tugs left: 9")).toBeVisible();
  // The same two again are free.
  await stitch(4).click();
  await stitch(0).click();
  await expect(page.getByText("already tugged")).toBeVisible();
  await expect(page.getByText("Tugs left: 9")).toBeVisible();
  // Straight across is 4 steps. The real answer is worked out from the rules, not from the page.
  const steps = between(threadFor("2026-10-15"), [0, 4]);
  await dragOver(page, [0, 1, 2, 3, 4]);
  await expect(page.locator(".clues button")).toHaveClass(
    steps === 4 ? "fits" : "breaks",
  );
  await page.reload();
  await expect(page.locator(".clues button")).toHaveCount(1);
  await dragOver(page, [4, 3]);
  await expect(page.locator(".clues button")).toHaveClass("");
});

test("every game fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const id of [
    "clumps",
    "five",
    "crossword",
    "where",
    "order",
    "sudoku",
    "snag",
  ]) {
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
