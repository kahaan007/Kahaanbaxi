import { test, expect, type Page } from "@playwright/test";

// GA4 loads only when the build had NEXT_PUBLIC_GA_MEASUREMENT_ID. The main CI job builds
// without it and checks that nothing loads; the "analytics" CI job builds with a test ID
// and runs the rest against a stand-in for gtag.js, so no test ever sends data to Google.
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim().toUpperCase();
const GOOGLE = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;

type Command = unknown[];

async function stubGtag(page: Page) {
  const loads: string[] = [];
  await page.route(/^https:\/\/www\.googletagmanager\.com\/gtag\/js/, (route) => {
    loads.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "window.__gtagLoaded = true;" });
  });
  // Anything else bound for Google is refused, so nothing real is ever sent.
  await page.route(GOOGLE, (route) => (/gtag\/js/.test(route.request().url()) ? route.fallback() : route.abort()));
  return loads;
}

async function commands(page: Page): Promise<Command[]> {
  return page.evaluate(() =>
    ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? []).map((args) => JSON.parse(JSON.stringify(Array.from(args)))),
  );
}

/** gtag.js loads after hydration, so once it has, the click and scroll listeners are attached. */
async function ready(page: Page) {
  await expect.poll(() => page.evaluate(() => (window as unknown as { __gtagLoaded?: boolean }).__gtagLoaded)).toBe(true);
}

async function events(page: Page, name: string) {
  return (await commands(page)).filter((c) => c[0] === "event" && c[1] === name).map((c) => c[2] as Record<string, unknown>);
}

test.describe("analytics without a measurement ID", () => {
  test.skip(!!GA_ID, "build has a measurement ID");

  test("loads nothing from Google and sends nothing", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (req) => {
      if (GOOGLE.test(req.url())) calls.push(req.url());
    });
    await page.goto("/");
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await page.waitForLoadState("networkidle");
    expect(calls).toEqual([]);
    expect(await page.evaluate(() => "dataLayer" in window || "gtag" in window)).toBe(false);
  });
});

test.describe("analytics with a measurement ID", () => {
  test.skip(!GA_ID, "build has no measurement ID");

  test("sets consent defaults before the config, then loads the tag once", async ({ page }) => {
    const loads = await stubGtag(page);
    await page.goto("/");
    await expect.poll(() => page.evaluate(() => (window as unknown as { __gtagLoaded?: boolean }).__gtagLoaded)).toBe(true);

    const all = await commands(page);
    const consentAt = all.findIndex((c) => c[0] === "consent" && c[1] === "default");
    const configAt = all.findIndex((c) => c[0] === "config");
    expect(consentAt).toBeGreaterThanOrEqual(0);
    expect(consentAt).toBeLessThan(configAt);

    const defaults = all.filter((c) => c[0] === "consent" && c[1] === "default").map((c) => c[2] as Record<string, unknown>);
    for (const d of defaults) {
      expect(d).toMatchObject({ ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    }
    expect(defaults.find((d) => !d.region)?.analytics_storage).toBe("granted");
    const regional = defaults.find((d) => Array.isArray(d.region));
    expect(regional?.analytics_storage).toBe("denied");
    expect(regional?.region).toEqual(expect.arrayContaining(["DE", "FR", "GB"]));

    expect(all.filter((c) => c[0] === "config")).toEqual([
      ["config", GA_ID, expect.objectContaining({ allow_google_signals: false, deploy_context: expect.any(String) })],
    ]);
    expect(loads).toHaveLength(1);
  });

  test("route changes keep one tag and send no extra page_view of their own", async ({ page }) => {
    const loads = await stubGtag(page);
    await page.goto("/");
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await page.getByRole("link", { name: /Alinma/ }).first().click();
    await expect(page).toHaveURL(/\/work\/alinma-bank$/);

    const all = await commands(page);
    expect(loads).toHaveLength(1);
    expect(all.filter((c) => c[0] === "config")).toHaveLength(1);
    // GA4 enhanced measurement counts history changes; the site itself sends none.
    expect(all.filter((c) => c[0] === "event" && c[1] === "page_view")).toEqual([]);
  });

  test("CTA, navigation and project clicks are tracked once each", async ({ page }) => {
    await stubGtag(page);
    await page.goto("/");
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    expect(await events(page, "cta_click")).toEqual([
      { button_name: "See the work", cta_location: "home_hero", link_url: "/work" },
    ]);

    await page.getByRole("link", { name: /Hike/ }).first().click();
    await expect(page).toHaveURL(/\/work\/hike-messenger$/);
    expect(await events(page, "project_click")).toEqual([
      expect.objectContaining({ project_slug: "hike-messenger", link_url: "/work/hike-messenger" }),
    ]);
    expect(await events(page, "project_view")).toEqual([expect.objectContaining({ project_slug: "hike-messenger" })]);

    const viewport = page.viewportSize();
    if (viewport && viewport.width <= 720) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    expect(await events(page, "navigation_click")).toEqual([
      { link_text: "About", nav_location: "header", link_url: "/about" },
    ]);
  });

  test("scroll depth fires each threshold once per page", async ({ page }) => {
    await stubGtag(page);
    await page.goto("/work/alinma-bank");
    await ready(page);
    // Landing straight on a case study still counts its view (the queue exists before hydration).
    await expect.poll(() => events(page, "project_view")).toEqual([expect.objectContaining({ project_slug: "alinma-bank" })]);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(async () => (await events(page, "scroll_depth")).map((e) => e.percent_scrolled)).toEqual([25, 50, 75, 90]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(200);
    expect(await events(page, "scroll_depth")).toHaveLength(4);
  });

  test("a successful signup sends generate_lead without the email; a failed one sends nothing", async ({ page }) => {
    await stubGtag(page);
    let fail = true;
    await page.route("**/__forms.html", (route) =>
      route.request().method() === "POST" ? route.fulfill({ status: fail ? 500 : 200, body: "" }) : route.continue(),
    );
    await page.goto("/contact");
    await ready(page);
    await page.getByLabel("Email address").fill("reader@example.com");
    await page.getByRole("button", { name: "Notify me" }).click();
    // Next.js adds its own empty role="alert" route announcer, so match by text.
    await expect(page.getByRole("alert").filter({ hasText: "didn't go through" })).toBeVisible();
    expect(await events(page, "generate_lead")).toEqual([]);

    fail = false;
    await page.getByRole("button", { name: "Notify me" }).click();
    await expect(page.getByRole("status")).toHaveText("You are on the list.");
    expect(await events(page, "generate_lead")).toEqual([{ form_name: "launch_list" }]);
    expect(JSON.stringify(await commands(page))).not.toContain("reader@example.com");
  });

  test("email, phone and outbound links are classified without sending addresses", async ({ page }) => {
    await stubGtag(page);
    await page.goto("/about");
    await ready(page);
    await page.evaluate(() => {
      const links = [
        ["mailto:hello@example.com", "hello@example.com"],
        ["tel:+911234567890", "Call me"],
        ["https://www.linkedin.com/in/someone?ref=x", "LinkedIn"],
        ["https://example.org/article?utm=1", "An article"],
      ];
      for (const [href, text] of links) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = text;
        a.addEventListener("click", (e) => e.preventDefault());
        document.body.append(a);
        a.click();
      }
    });
    expect(await events(page, "email_click")).toEqual([{}]);
    expect(await events(page, "phone_click")).toEqual([{ link_text: "Call me" }]);
    expect(await events(page, "outbound_click")).toEqual([
      { link_url: "https://www.linkedin.com/in/someone", link_domain: "linkedin.com", link_text: "LinkedIn", link_type: "social" },
      { link_url: "https://example.org/article", link_domain: "example.org", link_text: "An article", link_type: "external" },
    ]);
    const all = JSON.stringify(await commands(page));
    expect(all).not.toContain("hello@example.com");
    expect(all).not.toContain("1234567890");
  });

  test("section time is sent once when the visitor moves on", async ({ page }) => {
    await stubGtag(page);
    await page.goto("/");
    await page.waitForTimeout(2600);
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    const sections = await events(page, "section_engagement");
    expect(sections.map((s) => s.section_name)).toContain("home_introduction");
    expect(new Set(sections.map((s) => s.section_name)).size).toBe(sections.length);
    expect((sections[0].engaged_seconds as number) >= 2).toBe(true);
  });

  test("the reflections pause button is tracked", async ({ page }) => {
    await stubGtag(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Pause reflections" }).click();
    expect(await events(page, "interactive_engagement")).toEqual([{ component: "reflections", action: "pause" }]);
  });
});
