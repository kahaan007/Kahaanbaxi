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
