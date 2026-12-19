import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("home page", () => {
  test("renders the coming-soon page", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");

    await expect(page).toHaveTitle("Kahaan Baxi");
    await expect(page.getByRole("heading", { level: 1, name: "Arrive in the dark." })).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByRole("button", { name: "Notify me" })).toBeVisible();
    for (const label of ["Days", "Hours", "Minutes"]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    // The countdown fills in on the client after hydration.
    await expect(page.getByText("--")).toHaveCount(0);
    expect(errors).toEqual([]);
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
