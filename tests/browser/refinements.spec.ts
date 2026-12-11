import { test, expect } from "@playwright/test";

for (const width of [320, 390, 430, 900, 1440]) {
  test(`editorial navigation and project stack at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    const header = page.locator(".site-header");
    const bounds = await header.boundingBox();
    expect(bounds!.width).toBe(width);
    expect(bounds!.height).toBe(68);
    await expect(header.getByRole("button", { name: "Open navigation" })).toBeVisible();
    if (width <= 809) {
      await expect(header.locator(".desktop-nav")).toBeHidden();
    } else {
      await expect(header.locator(".desktop-nav")).toBeVisible();
    }
    await page.getByRole("link", { name: "View selected work", exact: true }).click();
    await expect(page.locator("#work-title")).toBeInViewport();
    const cards = page.locator(".project-card");
    const first = cards.first();
    await first.evaluate(node => {
      window.scrollBy(0, node.getBoundingClientRect().top + node.clientHeight / 2 - 68);
    });
    await expect(first).toHaveCSS("position", "sticky");
    await expect.poll(async () => (await first.boundingBox())!.y).toBe(0);
    const second = (await cards.nth(1).boundingBox())!;
    expect(second.y).toBeGreaterThan(0);
    expect(second.y).toBeLessThan((await first.boundingBox())!.height);
    expect(second.width).toBe(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("navigation adapts to service and image sections, then returns to paper", async ({
  page,
}) => {
  await page.goto("/");
  const header = page.locator(".site-header");
  await expect(header).toHaveAttribute("data-tone", "light");
  for (const selector of ["#approach", ".material-interlude"]) {
    await page.locator(selector).evaluate((node) =>
      window.scrollTo({
        top: node.getBoundingClientRect().top + scrollY - 10,
        behavior: "instant",
      }),
    );
    await expect(header).toHaveAttribute("data-tone", "dark");
  }
  await page.locator("#about").evaluate((node) =>
    window.scrollTo({
      top: node.getBoundingClientRect().top + scrollY - 10,
      behavior: "instant",
    }),
  );
  await expect(header).toHaveAttribute("data-tone", "light");
});

test("reel cadence survives continuous scrolling and holds when the caption arrives", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".cinema-slide img")).toHaveCount(3);
  await expect
    .poll(() =>
      page
        .locator(".cinema-slide img")
        .evaluateAll((nodes) =>
          nodes.every(
            (node) =>
              (node as HTMLImageElement).complete &&
              (node as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await page.clock.install();
  await page
    .getByRole("button", { name: "Pause image reel", exact: true })
    .click();
  await expect(page.locator(".cinema-hero")).toHaveAttribute(
    "data-playing",
    "false",
  );
  await page
    .getByRole("button", { name: "Play image reel", exact: true })
    .click();
  for (let i = 1; i <= 4; i++) {
    await page.evaluate(
      (top) => window.scrollTo({ top, behavior: "instant" }),
      i * 12,
    );
    await page.clock.runFor(1000);
  }
  await expect(page.locator(".reel-controls")).toContainText(
    "Visual study 02 / 03",
  );
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>(".cinema-hero")!;
    const stage = hero.querySelector<HTMLElement>(".cinema-stage")!;
    window.scrollTo({
      top: (hero.offsetHeight - stage.offsetHeight) * 0.85,
      behavior: "instant",
    });
  });
  await page.clock.runFor(100);
  await expect(page.locator(".cinema-hero")).toHaveAttribute(
    "data-reel-pace",
    "held",
  );
  const before = await page.locator(".reel-controls > span").textContent();
  await page.clock.runFor(6000);
  expect(await page.locator(".reel-controls > span").textContent()).toBe(
    before,
  );
});

test("back and forward navigate between the collection and the full project page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#work");
  const card = page.locator(".project-card").first();
  await card.click();
  await expect(page.locator(".project-page")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/#work$/);
  await expect(card).toBeAttached();
  await page.goForward();
  await expect(page.locator(".project-page")).toBeVisible();
});

test("the approved Instagram profile is linked from the footer and mobile menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const expected = "https://www.instagram.com/studiodalo_london/";
  const footer = page
    .locator("footer")
    .getByRole("link", { name: /@studiodalo_london/ });
  await expect(footer).toHaveAttribute("href", expected);
  await expect(footer).toHaveAttribute("rel", "noopener noreferrer");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: /@studiodalo_london/ }),
  ).toHaveAttribute("href", expected);
});

test("drawer links draw an underline without moving the label", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const menu = page.getByRole("dialog");
  const about = menu.getByRole("link", { name: "About", exact: true });
  const project = menu.getByRole("link", { name: "Project", exact: true });
  const label = project.locator(".menu-link-label");
  const line = () => label.evaluate(node =>
    new DOMMatrixReadOnly(getComputedStyle(node, "::after").transform).a,
  );

  await expect(about).toHaveAttribute("aria-current", "page");
  await menu.evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished)));
  await expect.poll(line).toBe(0);
  const before = await label.boundingBox();
  await project.hover();
  await expect.poll(line).toBe(1);
  expect(await label.boundingBox()).toEqual(before);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(0, 0);
  await menu.getByRole("button", { name: "Close navigation" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(project).toBeFocused();
  expect(await line()).toBe(1);
  await expect(label).toHaveCSS("transform", "none");
});

test("the header follows scroll direction and returns on keyboard focus", async ({ page }) => {
  await page.goto("/");
  const header = page.locator(".site-header");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("style", /--header-offset:/);
  await page.evaluate(() => scrollTo(0, 380));
  await expect(root).toHaveAttribute("data-header-hidden", "true");
  await expect.poll(async () => (await header.boundingBox())!.y).toBe(-68);
  await page.evaluate(() => scrollBy(0, -36));
  await expect(root).not.toHaveAttribute("data-header-hidden", "true");
  await page.evaluate(() => scrollBy(0, 120));
  await expect(root).toHaveAttribute("data-header-hidden", "true");
  await header.getByRole("button", { name: "Open navigation" }).focus();
  await expect(root).not.toHaveAttribute("data-header-hidden", "true");
  await expect.poll(async () => (await header.boundingBox())!.y).toBe(0);
});

test("the middle process card rises into line only on wide screens with motion", async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/");
  const grid = page.locator(".approach-grid");
  const middle = grid.locator("article").nth(1);
  const positionGrid = (top: number) => grid.evaluate((node, offset) =>
    window.scrollTo(0, node.getBoundingClientRect().top + scrollY - offset), top);
  await positionGrid(920);
  await expect.poll(() => middle.evaluate(card => {
    const section = card.closest(".approach-section")!;
    return section.getBoundingClientRect().bottom - card.getBoundingClientRect().bottom;
  })).toBeGreaterThan(15);
  await positionGrid(620);
  await expect.poll(() => middle.evaluate(node => parseFloat(getComputedStyle(node).translate.split(" ")[1]))).toBeGreaterThan(50);
  await positionGrid(140);
  await expect(middle).toHaveCSS("translate", "0px");
  await positionGrid(620);
  await page.emulateMedia({reducedMotion: "reduce"});
  await expect(middle).toHaveCSS("translate", "none");
  await page.emulateMedia({reducedMotion: "no-preference"});
  await page.setViewportSize({width: 390, height: 844});
  await expect(middle).toHaveCSS("translate", "none");
});

test("process cards grow and shrink together when a description changes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const cards = page.locator(".approach-grid article");
  await expect(cards).toHaveCount(3);
  const measure = () => cards.evaluateAll(elements =>
    elements.map(element => {
      const { width, height } = element.getBoundingClientRect();
      return { width, height };
    }),
  );
  const description = cards.nth(1).locator("p");

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const before = await measure();
    for (const card of before) {
      expect(card.width).toBeCloseTo(before[0].width, 0);
      expect(card.height).toBe(before[0].height);
    }

    const original = await description.textContent();
    await description.evaluate(element => {
      element.textContent = (element.textContent + " ").repeat(5).trim();
    });
    const after = await measure();
    for (const card of after) {
      expect(card.height).toBeGreaterThan(before[0].height);
      expect(card.height).toBe(after[0].height);
    }

    await description.evaluate((element, text) => { element.textContent = text; }, original);
    expect(await measure()).toEqual(before);
  }
});
