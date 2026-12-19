import { test, expect } from "@playwright/test";

// Netlify Forms only exists on Netlify, so these tests stand in for it by
// intercepting the POST to /__forms.html and checking what the page sends.
test.describe("launch list signup on Contact", () => {
  test("posts the email to Netlify Forms and confirms", async ({ page }) => {
    const posts: URLSearchParams[] = [];
    await page.route("**/__forms.html", async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      posts.push(new URLSearchParams(route.request().postData() ?? ""));
      await route.fulfill({ status: 200, body: "" });
    });

    await page.goto("/contact");
    await page.getByLabel("Email address").fill("reader@example.com");
    await page.getByRole("button", { name: "Notify me" }).click();

    await expect(page.getByRole("status")).toHaveText("You are on the list.");
    expect(posts).toHaveLength(1);
    expect(posts[0].get("form-name")).toBe("launch-list");
    expect(posts[0].get("email")).toBe("reader@example.com");
    expect(posts[0].get("company")).toBe("");
  });

  test("shows an error and keeps the form when the submission fails", async ({ page }) => {
    await page.route("**/__forms.html", (route) =>
      route.request().method() === "POST" ? route.fulfill({ status: 500, body: "" }) : route.continue(),
    );

    await page.goto("/contact");
    await page.getByLabel("Email address").fill("reader@example.com");
    await page.getByRole("button", { name: "Notify me" }).click();

    // Next.js adds its own empty role="alert" route announcer, so match by text.
    await expect(page.getByRole("alert").filter({ hasText: "didn't go through" })).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
  });

  test("the form definition Netlify reads is deployed", async ({ request }) => {
    const response = await request.get("/__forms.html");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('name="launch-list"');
    expect(html).toContain('name="email"');
  });
});
