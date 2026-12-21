import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("home page", () => {
  test("is the real home page: reflections, navigation and the case studies", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");

    await expect(page).toHaveTitle("Kahaan Baxi");
    await expect(page.getByRole("heading", { level: 1, name: "Arrive in the dark." })).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();
    // On phones the links sit behind the menu button.
    const menuButton = nav.getByRole("button", { name: "Menu" });
    if (await menuButton.isVisible()) await menuButton.click();
    for (const label of ["Work", "About", "Notes", "Contact"]) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(page.getByRole("heading", { level: 2, name: "Selected work" })).toBeVisible();
    await expect(page.locator('main a[href^="/work/"]')).toHaveCount(4);

    // The coming-soon pieces are gone.
    await expect(page.getByText("Coming soon.")).toHaveCount(0);
    await expect(page.getByLabel("Time until launch")).toHaveCount(0);
    await expect(page.getByLabel("Email address")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("selected work renders as an interactive deck of 12 cards", async ({ page }) => {
    await page.goto("/");
    const deck = page.getByTestId("project-deck");
    await expect(deck).toBeVisible();
    await expect(deck.locator("[data-offset]")).toHaveCount(12);

    const progress = page.getByTestId("deck-progress");
    await expect(progress).toHaveAttribute("data-complete", "false");

    const activeCard = page.getByTestId("active-deck-card");
    await expect(activeCard).toContainText("Hike Messenger: Life through Stickers");

    // Arrow keys step forward and backward through the deck.
    await deck.focus();
    await deck.dispatchEvent("keydown", { key: "ArrowRight" });
    await expect(activeCard).toContainText("Alinma Bank: The Arab Connection");

    await deck.dispatchEvent("keydown", { key: "ArrowLeft" });
    await expect(activeCard).toContainText("Hike Messenger: Life through Stickers");

    // Wrapping backward lands on the last card and hides the completed donut ring.
    await deck.dispatchEvent("keydown", { key: "ArrowLeft" });
    await expect(activeCard).toContainText("Coming soon");
    await expect(progress).toHaveAttribute("data-complete", "true");

    // Tapping the app icon & company name opens the info modal.
    await deck.dispatchEvent("keydown", { key: "ArrowRight" });
    await activeCard.getByRole("button", { name: "About Hike Messenger" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Hike Messenger");
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toHaveCount(0);

    // On mobile viewports, Expand switches to list view and swaps the donut for a back button.
    const expandButton = page.getByTestId("deck-expand-button");
    if (await expandButton.isVisible()) {
      await expandButton.click();
      await expect(deck).toHaveAttribute("data-expanded", "true");
      await expect(page.getByTestId("deck-back-button")).toBeVisible();
      await expect(page.getByTestId("deck-progress")).toHaveCount(0);
      await page.getByTestId("deck-back-button").click();
      await expect(deck).toHaveAttribute("data-expanded", "false");
      await expect(page.getByTestId("deck-progress")).toBeVisible();
    }

    // No horizontal overflow on desktop or mobile viewports.
    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noOverflow).toBe(true);

    // Navigate into the case study from the active card.
    await activeCard.getByRole("link").click();
    await expect(page).toHaveURL(/\/work\/hike-messenger$/);
  });

  test("See the work goes to the work page without a reload", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1));
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1);
  });

  test("has no automatically detectable WCAG A/AA violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("unknown routes return 404", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Not here." })).toBeVisible();
  });

  test("serves robots.txt and sitemap.xml", async ({ request }) => {
    expect((await request.get("/robots.txt")).status()).toBe(200);
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
  });
});
