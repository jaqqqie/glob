import { expect, type Page, test } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const distanceFromTop = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => el.getBoundingClientRect().top);

const views = [
  "/",
  "/?day=heat",
  "/?day=drop",
  "/?state=loading",
  "/?state=not-ready",
  "/?state=offline",
];

for (const width of [320, 393]) {
  test(`every screen fits a phone ${width} px wide`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 700 });
    for (const view of views) {
      await page.goto(view);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Everything inside the page, because the page itself clips what sticks out.
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll(".page :not(svg, svg *)")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return (
              box.left < 0 ||
              box.right > document.documentElement.clientWidth ||
              (el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
            );
          })
          .map((el) => `${el.tagName}.${el.className}`),
      );
      expect(wide, view).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("each mood and state opens by address", async ({ page }) => {
  const glob = page.getByRole("img", { name: /Glob/ }).first();
  const expected = [
    ["/", /smug/],
    ["/?day=heat", /melting/],
    ["/?day=drop", /sweating/],
    ["/?state=loading", /asleep/],
    ["/?state=not-ready", /asleep/],
    ["/?state=offline", /puzzled/],
  ] as const;
  for (const [view, name] of expected) {
    await page.goto(view);
    await expect(glob).toHaveAccessibleName(name);
  }
});

test("tiles and region buttons jump, with the name and sample strip in view", async ({
  page,
}) => {
  await page.goto("/");
  const strip = await page.locator(".sample-strip").boundingBox();
  const stripBottom = strip?.height ?? 0;
  const tiles = page.getByRole("navigation", { name: "Sections" });
  for (const id of ["play", "news", "money", "tech"]) {
    await page.evaluate(() => scrollTo(0, 0));
    await tiles.locator(`a.${id}`).click();
    await expect
      .poll(() => distanceFromTop(page, `#${id}`))
      .toBeCloseTo(stripBottom, 0);
  }

  await page.evaluate(() => scrollTo(0, 0));
  await tiles.locator("a.news").click();
  const regions = page.getByRole("navigation", { name: "News regions" });
  for (const name of ["DFW", "World", "US"]) {
    await regions.getByRole("link", { name }).click();
    await expect(regions.locator("[aria-current]")).toHaveText(name);
    await expect(
      page.locator("#news").getByRole("heading", { name, exact: true }),
    ).toBeInViewport();
    expect(await distanceFromTop(page, "#news .tab")).toBeCloseTo(
      stripBottom,
      0,
    );
    expect(await distanceFromTop(page, ".sample-strip")).toBe(0);
  }
});

test("the current group follows the scroll", async ({ page }) => {
  await page.goto("/");
  const now = page.locator("#money .now");
  await expect(now).toHaveText("US today");
  await page.locator("#money-conditions").evaluate((el) => el.scrollIntoView());
  await expect(now).toHaveText("Conditions");
  await page.locator("#money").evaluate((el) => el.scrollIntoView());
  await expect(now).toHaveText("US today");
});

test("the last group is named at the end of the page", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");
  const now = page.locator("#tech .now");
  await page.locator("#tech").evaluate((el) => el.scrollIntoView());
  await expect(now).toHaveText("Startups and YC");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(now).toHaveText("Top forum posts");
});

test("a tap with nowhere to go says so", async ({ page }) => {
  await page.goto("/");
  const note = page.getByRole("status");
  await page.locator("#play .main-button").click();
  await expect(note).toContainText("Clumps");
  await page.locator("#news .item").first().click();
  await expect(note).toContainText("Outlet A");
});

test("it can be installed on the home screen", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await request.get(href ?? "")).json();
  expect(manifest.display).toBe("standalone");

  const touchIcon = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  const icons = manifest.icons.map((icon: { src: string }) => icon.src);
  for (const src of [touchIcon, ...icons]) {
    const res = await request.get(src);
    expect(res.status(), src).toBe(200);
    expect(res.headers()["content-type"], src).toBe("image/png");
  }
});
