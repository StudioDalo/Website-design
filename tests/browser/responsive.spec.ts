import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test(`the opening caption and reel fit a ${viewport.width}×${viewport.height} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const hero = page.locator(".cinema-hero");
    await expect(hero).toHaveAttribute("data-enhanced", "true");
    await hero.evaluate((element) => {
      const stage = element.querySelector(".cinema-stage")!;
      const distance = element.clientHeight - stage.clientHeight;
      window.scrollTo(0, distance * 0.9);
    });
    await expect(hero).toHaveAttribute("data-phase", "scene");
    const title = page.locator(".cinema-statement h2");
    const utility = page.locator(".cinema-utility");
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(utility).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".studio-offer")).toHaveText(
      "Architecture and technical design for hospitality, refurbishment, and private residences.",
    );
    await expect(page.locator(".studio-offer")).toBeVisible();
    expect(
      (await title.boundingBox())!.y + (await title.boundingBox())!.height,
    ).toBeLessThanOrEqual((await utility.boundingBox())!.y);
    await expect(
      page.getByRole("link", { name: "View selected work", exact: true }),
    ).toBeInViewport({ ratio: 1 });
  });
}

test("portrait tablets use the available width for photos and enquiry fields", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/work/courtyard-study");
  const columns = (selector: string) =>
    page
      .locator(selector)
      .evaluate(
        (node) => getComputedStyle(node).gridTemplateColumns.split(" ").length,
      );
  expect(await columns(".story-gallery")).toBe(2);
  await page.goto("/contact");
  await expect(
    page.getByRole("form", { name: "Prepare a project enquiry" }),
  ).toBeVisible();
  expect(await columns(".enquiry-fields:first-child")).toBe(2);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await columns(".enquiry-fields:first-child")).toBe(1);
  await page.goto("/work/courtyard-study");
  expect(await columns(".story-gallery")).toBe(1);
});

test("the founder bio and credited journal drawings fit mobile, tablet and desktop", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText("Darlington Ugochukwu Orji", { exact: false })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Selected experience" })).toHaveCount(0);
  await expect(page.getByText("ReardonSmith Architects", { exact: false })).toHaveCount(0);
  await page.getByRole("link", { name: "Read the journal" }).click();
  await expect(page.getByRole("heading", { name: "Why I started Studio Da’lo" })).toBeVisible();
  await page.getByRole("link", { name: /What an entrance has to do/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What an entrance has to do");
  await expect(page.locator("figcaption").filter({ hasText: "ReardonSmith Architects" })).toHaveCount(2);
  await expect(page.locator("article .image-signature")).toHaveCount(0);
  for (const [width, height] of [[320, 568], [390, 844], [667, 375], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    const drawing = page.getByRole("img", { name: /section through.*Admiralty Arch/ });
    await drawing.scrollIntoViewIfNeeded();
    await expect.poll(() => drawing.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(drawing).toHaveCSS("object-fit", "contain");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.locator("main").getByRole("link", { name: "Discuss your project" }).click();
  await expect(page.getByRole("form", { name: "Prepare a project enquiry" })).toBeVisible();
});

test("public information pages and question disclosure fit the viewport", async ({
  page,
}) => {
  for (const [path, status] of [
    ["/about", 200],
    ["/journal", 200],
    ["/privacy", 200],
    ["/brand", 200],
    ["/missing-page", 404],
  ] as const) {
    expect((await page.goto(path))?.status()).toBe(status);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/#questions-heading");
  const questions = page.locator(".questions-list details");
  await expect(questions.first()).toHaveAttribute("open", "");
  await questions.nth(1).locator("summary").click();
  await expect(questions.nth(1).locator("p")).toBeVisible();
  await expect(questions.first()).not.toHaveAttribute("open", "");
});
