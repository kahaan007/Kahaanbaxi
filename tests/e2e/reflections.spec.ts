import { test, expect } from "@playwright/test";
import { reflections } from "../../src/content/reflections";

const lines = reflections.filter((r) => r.enabled !== false);
const active = '[data-testid="rotating-headline"] [data-state="active"]';

test.describe("rotating home headline", () => {
  test("starts on the first reflection and moves on every 10 seconds", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveAccessibleName(lines[0].text);
    await expect(page.locator(active)).toHaveText(lines[0].text);

    await page.clock.fastForward(9_000);
    await expect(page.locator(active)).toHaveText(lines[0].text);
    await page.clock.fastForward(1_100);
    await expect(page.locator(active)).toHaveText(lines[1].text);
    await expect(heading).toHaveAccessibleName(lines[1].text);
    await page.clock.fastForward(10_100);
    await expect(page.locator(active)).toHaveText(lines[2].text);
  });

  test("keeps the same height whichever line is showing", async ({ page }) => {
    // Reduced motion turns off the page's entrance animation, which would move the heading while we measure.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/");
    const heading = page.getByRole("heading", { level: 1 });
    const first = await heading.boundingBox();
    for (let i = 1; i < Math.min(lines.length, 5); i++) {
      await page.clock.fastForward(10_100);
      await expect(page.locator(active)).toHaveText(lines[i].text);
      const box = await heading.boundingBox();
      expect(box?.height).toBeCloseTo(first?.height ?? 0, 1);
      expect(box?.y).toBeCloseTo(first?.y ?? 0, 1);
    }
  });

  test("the pause button stops the rotation", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Pause reflections" });
    await toggle.click();
    await expect(page.getByRole("button", { name: "Play reflections" })).toHaveAttribute("aria-pressed", "true");
    // Move the pointer and focus away, so only the pause button holds the rotation.
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.clock.fastForward(30_000);
    await expect(page.locator(active)).toHaveText(lines[0].text);
  });

  test("blurs lines in and out, and drops the blur for reduced motion", async ({ page }) => {
    await page.goto("/");
    const idle = page.locator('[data-testid="rotating-headline"] [data-state="idle"]').first();
    expect(await idle.evaluate((el) => getComputedStyle(el).filter)).toContain("blur");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await idle.evaluate((el) => getComputedStyle(el).filter)).toBe("none");
  });
});
