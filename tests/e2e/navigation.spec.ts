import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const labels = ["Work", "About", "Notes", "Contact"];

test.describe("primary navigation", () => {
  test("wide screens show the links inline, with no menu button", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("button", { name: "Menu" })).toBeHidden();
    for (const label of labels) await expect(nav.getByRole("link", { name: label })).toBeVisible();
  });

  test.describe("on phones", () => {
    test.skip(({ isMobile }) => !isMobile, "phone layout only");

    test("the links fold into a menu button that opens and closes", async ({ page }) => {
      await page.goto("/about");
      const nav = page.getByRole("navigation", { name: "Primary" });
      const button = nav.getByRole("button", { name: "Menu" });

      await expect(button).toBeVisible();
      await expect(button).toHaveAttribute("aria-expanded", "false");
      for (const label of labels) await expect(nav.getByRole("link", { name: label })).toBeHidden();

      // Touch target is at least 44px.
      const box = await button.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);

      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      for (const label of labels) await expect(nav.getByRole("link", { name: label })).toBeVisible();
      await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
      // The open panel never scrolls sideways.
      const sideways = await page.evaluate(() => {
        const list = document.querySelector('nav[aria-label="Primary"] ul');
        return list ? list.scrollWidth - list.clientWidth : 0;
      });
      expect(sideways).toBeLessThanOrEqual(0);

      await page.keyboard.press("Escape");
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(button).toBeFocused();
      await expect(nav.getByRole("link", { name: "Work" })).toBeHidden();
    });

    test("choosing a link goes there and closes the menu", async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Primary" });
      const button = nav.getByRole("button", { name: "Menu" });
      await button.click();
      await nav.getByRole("link", { name: "Work" }).click();
      await expect(page).toHaveURL(/\/work$/);
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });

    test("the menu opens even after scrolling, and the page does not scroll behind it", async ({ page }) => {
      await page.goto("/work/hike-messenger");
      await page.mouse.wheel(0, 1500);
      await page.waitForFunction(() => window.scrollY > 0);
      const nav = page.getByRole("navigation", { name: "Primary" });
      const button = nav.getByRole("button", { name: "Menu" });
      await button.click();
      await expect(button).toBeInViewport();
      await expect(nav.getByRole("link", { name: "Contact" })).toBeInViewport();
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
      await button.click();
      expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
    });

    test("no page scrolls sideways", async ({ page }) => {
      for (const path of ["/", "/work", "/work/hike-messenger", "/about", "/notes", "/contact", "/system"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
    });

    test("the open menu has no automatically detectable WCAG A/AA violations", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await page.getByRole("button", { name: "Menu" }).click();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  });
});
