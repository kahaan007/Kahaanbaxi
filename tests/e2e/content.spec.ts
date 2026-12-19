import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const caseStudies = [
  { slug: "hike-messenger", title: "Hike Messenger: Life through Stickers" },
  { slug: "alinma-bank", title: "Alinma Bank: The Arab Connection" },
  { slug: "reliablii", title: "Reliablii: Practice management for dental clinics" },
  { slug: "persuasion-without-manipulation", title: "Persuasion without manipulation" },
];

const routes = ["/work", ...caseStudies.map((c) => `/work/${c.slug}`), "/about", "/notes", "/contact"];

test.describe("content pages", () => {
  test("work lists every case study and links to it", async ({ page }) => {
    await page.goto("/work");
    await expect(page).toHaveTitle("Work | Kahaan Baxi");
    await expect(page.getByRole("heading", { level: 1, name: "Selected work." })).toBeVisible();
    for (const { slug, title } of caseStudies) {
      await expect(page.locator(`a[href="/work/${slug}"]`)).toContainText(title);
    }
    await page.locator('a[href="/work/hike-messenger"]').click();
    await expect(page).toHaveURL(/\/work\/hike-messenger$/);
  });

  for (const { slug, title } of caseStudies) {
    test(`case study ${slug} renders with its own canonical URL`, async ({ page }) => {
      await page.goto(`/work/${slug}`);
      await expect(page).toHaveTitle(`${title} | Kahaan Baxi`);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://kahaanbaxi.com/work/${slug}`);
      await expect(page.getByRole("navigation", { name: "Next case study" })).toBeVisible();
      await expect(page.locator('nav[aria-label="Primary"] a[aria-current="page"]')).toHaveText("Work");
    });
  }

  test("an unknown case study is a 404", async ({ page }) => {
    const response = await page.goto("/work/not-a-project");
    expect(response?.status()).toBe(404);
  });

  test("about, notes and contact render", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1, name: "Hi there." })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Education" })).toBeVisible();
    await page.goto("/notes");
    await expect(page.getByRole("heading", { level: 1, name: "Notes are on their way." })).toBeVisible();
    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1, name: "Say hello soon." })).toBeVisible();
  });

  test("no contact address is published", async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
      expect(await page.locator("body").innerText()).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    }
  });

  test("sitemap lists work, case studies and about, not notes or contact", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/work", "/about", ...caseStudies.map((c) => `/work/${c.slug}`)]) {
      expect(xml).toContain(`https://kahaanbaxi.com${path}<`);
    }
    expect(xml).not.toContain("/notes");
    expect(xml).not.toContain("/contact");
  });

  for (const route of routes) {
    test(`${route} has no automatically detectable WCAG A/AA violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});
