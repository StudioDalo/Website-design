import { test, expect } from "@playwright/test";

test("wordmark opens through a native scroll scene and the collection shortcut stays usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator(".cinema-hero");
  await expect(hero).toHaveAttribute("data-enhanced", "true");
  await expect(hero).toHaveAttribute("data-phase", "wordmark");
  await expect(hero.locator("circle")).toHaveAttribute("r", "0.00");
  await expect(
    page.getByRole("link", { name: "View selected work", exact: true }),
  ).toBeInViewport();
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>(".cinema-hero")!;
    const stage = hero.querySelector<HTMLElement>(".cinema-stage")!;
    window.scrollTo({
      top: hero.offsetTop + (hero.offsetHeight - stage.offsetHeight) * 0.85,
      behavior: "instant",
    });
  });
  await expect(hero).toHaveAttribute("data-phase", "scene");
  await expect(page.locator(".cinema-statement")).toHaveCSS("opacity", "1");
  expect(
    Number(await hero.locator("circle").getAttribute("r")),
  ).toBeGreaterThan(500);
  await expect(page.locator("html")).toHaveAttribute("data-hero-tone", "dark");
  await page
    .getByRole("link", { name: "View selected work", exact: true })
    .click();
  await expect(page.locator("#work-title")).toBeInViewport();
  await expect(page.locator("html")).toHaveAttribute("data-hero-tone", "light");
});

test("hero reel has usable pause and next controls and pauses offscreen or on hidden pages", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.locator(".cinema-hero");
  await page
    .getByRole("button", { name: "Pause image reel", exact: true })
    .click();
  await expect(hero).toHaveAttribute("data-playing", "false");
  await page
    .getByRole("button", { name: "Next hero image", exact: true })
    .click();
  await expect(page.locator(".reel-controls")).toContainText(
    "Visual study 02 / 03",
  );
  await expect(hero).toHaveAttribute("data-playing", "false");
  await page
    .getByRole("button", { name: "Play image reel", exact: true })
    .click();
  await expect(hero).toHaveAttribute("data-playing", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(hero).toHaveAttribute("data-playing", "false");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: false,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(hero).toHaveAttribute("data-playing", "true");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute("data-playing", "false");
});

test("reduced motion collapses the scroll scene and leaves the portfolio directly reachable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator(".cinema-hero");
  await expect(hero).toHaveAttribute("data-static", "true");
  const size = await hero.boundingBox();
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  expect(size?.height).toBeLessThanOrEqual(viewportHeight);
  await expect(hero.locator("circle")).toHaveAttribute("r", "0.00");
  await expect(
    page.getByRole("button", { name: "Pause image reel", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".cinema-slide.is-current img")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page
    .getByRole("link", { name: "View selected work", exact: true })
    .click();
  await expect(page.locator("#work-title")).toBeInViewport();
  await page.getByRole("button", { name: /^Interiors/ }).click();
  await expect(page.locator(".project-card")).toHaveCount(3);
  expect(
    await page
      .locator(".project-card")
      .evaluateAll(
        (nodes) => nodes.flatMap((node) => node.getAnimations()).length,
      ),
  ).toBe(0);
});

test("collection reflow animates and full case studies show the cover below their heading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /^Architecture/ }).click();
  await expect(page.locator(".project-card")).toHaveCount(3);
  expect(
    await page
      .locator(".project-card")
      .evaluateAll((nodes) =>
        nodes.some((node) =>
          node.getAnimations().some((a) => a.playState === "running"),
        ),
      ),
  ).toBe(true);
  await page.locator(".project-card").first().click();
  const story = page.locator(".project-page");
  await expect(story).toBeVisible();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const title = (await story.locator("#project-title").boundingBox())!;
    const cover = (await story.locator(".story-hero").boundingBox())!;
    const facts = (await story.locator(".story-facts").boundingBox())!;
    expect(cover.y).toBeGreaterThan(title.y + title.height);
    expect(facts.y).toBeGreaterThanOrEqual(cover.y + cover.height);
  }
  await expect(story.getByRole("button", { name: /^Enlarge image:/ }).first()).toBeVisible();

});

test("without JavaScript the static wordmark, project links and direct contact remain available", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3100",
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Studio Da'lo.",
  );
  await expect(page.locator("#contact form")).toHaveCount(0);
  await expect(page.locator("#contact a[href^='https://www.instagram.com/']")).toHaveCount(1);
  await page
    .getByRole("link", { name: "View selected work", exact: true })
    .click();
  await expect(page.locator("#work-title")).toBeInViewport();
  await page.locator(".project-card").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Courtyard — Placeholder 01",
  );
  await expect(page.locator(".project-credits")).toContainText(
    "Role & attribution",
  );
  await context.close();
});
