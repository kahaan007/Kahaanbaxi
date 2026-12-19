import { test, expect, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const css = (locator: Locator, property: string) =>
  locator.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property);

// Guards the coming-soon look: the design system was extracted from it and
// must not restyle it. Values come from docs/design/reference/coming-soon.dc.html.
test.describe("coming-soon page keeps its original look", () => {
  test("components render with the reference values", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const kicker = page.getByText("Coming soon.", { exact: true });
    expect(await css(kicker, "color")).toBe("rgb(255, 138, 80)");
    expect(await css(kicker, "font-weight")).toBe("600");

    // The headline rotates; each line carries the display gradient itself.
    const heading = page.getByRole("heading", { level: 1 });
    expect(await css(heading, "font-weight")).toBe("600");
    const line = heading.locator('[data-state="active"]');
    expect(await css(line, "color")).toBe("rgba(0, 0, 0, 0)");
    expect(await css(line, "background-image")).toContain("linear-gradient");

    const button = page.getByRole("button", { name: "Notify me" });
    expect(await css(button, "background-color")).toBe("rgb(0, 113, 227)");
    expect(await css(button, "border-radius")).toBe("980px");
    expect(await css(button, "height")).toBe("48px");

    const input = page.getByLabel("Email address");
    expect(await css(input, "background-color")).toBe("rgb(29, 29, 31)");
    expect(await css(input, "border-radius")).toBe("12px");
    expect(await css(input, "height")).toBe("48px");

    const panel = page.getByLabel("Time until launch");
    expect(await css(panel, "border-radius")).toBe("28px");
    expect(await css(panel, "padding")).toBe("24px 8px");
    expect(await css(panel, "background-color")).toBe("rgb(29, 29, 31)");

    expect(await css(page.locator("main"), "padding-top")).toBe("96px");
  });

  test("the coming-soon page shows no navigation header", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toHaveCount(0);
  });
});

test.describe("design system reference page", () => {
  test("renders tokens and components and is not indexed", async ({ page }) => {
    await page.goto("/system");
    await expect(page).toHaveTitle("Design system | Kahaan Baxi");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    for (const name of ["Colour", "Space, shape, motion", "Components", "Site structure"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.getByRole("heading", { level: 2, name: /^Type/ })).toBeVisible();
    await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
  });

  test("has no automatically detectable WCAG A/AA violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/system");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("is left out of the sitemap", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).not.toContain("/system");
  });
});
