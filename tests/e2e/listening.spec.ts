import { test, expect, type Page } from "@playwright/test";

// A stand-in for Spotify's iFrame API, so the tests never depend on Spotify.
const FAKE_API = `
  window.__created = (window.__created || 0);
  const api = {
    createController(el, options, cb) {
      window.__created += 1;
      const frame = document.createElement("iframe");
      frame.title = "Spotify Embed: fake";
      el.replaceWith(frame);
      const listeners = {};
      let paused = true;
      const emit = (name, data) => (listeners[name] || []).forEach((fn) => fn({ data }));
      const update = () => emit("playback_update", { playingURI: "spotify:track:AAAAAAAAAAAAAAAAAAAAAA", isPaused: paused, isBuffering: false, duration: 1000, position: 0 });
      const controller = {
        addListener(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
        play() { paused = false; update(); },
        pause() { paused = true; update(); },
        resume() { paused = false; update(); },
        togglePlay() { paused = !paused; update(); },
        destroy() { frame.remove(); },
      };
      cb(controller);
      // Like Spotify's own Embed, only finish setting up if the frame is actually on screen.
      setTimeout(() => {
        if (frame.checkVisibility({ visibilityProperty: true }) && frame.offsetWidth > 100) emit("ready", {});
      }, 50);
    },
  };
  window.onSpotifyIframeApiReady(api);
`;

async function mockSpotify(page: Page) {
  await page.route("https://open.spotify.com/embed/iframe-api/v1", (route) =>
    route.fulfill({ contentType: "text/javascript", body: FAKE_API }),
  );
  // Match on the path, not a glob: a "?" in a glob pattern is not a literal question mark.
  await page.route((url) => url.pathname === "/api/spotify/track", (route) =>
    route.fulfill({ json: { title: "Test Track" } }),
  );
}

test.describe("music player", () => {
  test("loads nothing from Spotify until the visitor asks", async ({ page }) => {
    const spotifyRequests: string[] = [];
    page.on("request", (req) => req.url().includes("spotify.com") && spotifyRequests.push(req.url()));
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Listen while you browse" })).toBeVisible();
    await page.waitForTimeout(500);
    expect(spotifyRequests).toEqual([]);
  });

  test("plays after a press and keeps playing across pages without restarting", async ({ page }, testInfo) => {
    await mockSpotify(page);
    await page.goto("/work");
    await page.getByRole("button", { name: "Listen while you browse" }).click();

    const player = page.getByRole("complementary", { name: "Music player" });
    if (testInfo.project.name !== "mobile") {
      // On wide screens Spotify's player stays open until the visitor minimises it.
      await expect(player.getByText("Listening to")).toBeVisible();
      await expect(player.getByRole("link", { name: /Open in Spotify/ })).toHaveAttribute(
        "href",
        "https://open.spotify.com/playlist/TESTPLAYLIST0000000000",
      );
      await player.getByRole("button", { name: "Minimise" }).click();
    }
    await expect(player.getByText("Test Track")).toBeVisible();
    await expect(player.getByRole("button", { name: "Pause Test Track" })).toBeVisible();

    // Client-side navigation keeps the same player and the same Embed.
    // On phones the header links sit behind the menu button.
    const goTo = async (label: string) => {
      const nav = page.getByRole("navigation", { name: "Primary" });
      const menu = nav.getByRole("button", { name: "Menu" });
      if (await menu.isVisible()) await menu.click();
      await nav.getByRole("link", { name: label }).click();
    };
    await goTo("About");
    await expect(page).toHaveURL(/\/about$/);
    await expect(player.getByText("Test Track")).toBeVisible();
    await goTo("Work");
    await expect(page).toHaveURL(/\/work$/);
    expect(await page.evaluate(() => (window as unknown as { __created: number }).__created)).toBe(1);

    await player.getByRole("button", { name: "Pause Test Track" }).click();
    await expect(player.getByRole("button", { name: "Play Test Track" })).toBeVisible();
  });

  test("offers to resume after a reload, without playing on its own", async ({ page }) => {
    await mockSpotify(page);
    await page.goto("/work");
    await page.getByRole("button", { name: "Listen while you browse" }).click();
    await expect(page.locator('aside[data-status="ready"]')).toHaveCount(1);
    await page.reload();
    await expect(page.getByRole("button", { name: "Resume listening" })).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("falls back to a link when Spotify can't be reached", async ({ page }) => {
    await page.route("https://open.spotify.com/embed/iframe-api/v1", (route) => route.abort());
    await page.goto("/");
    await page.getByRole("button", { name: "Listen while you browse" }).click();
    await expect(page.getByText("Spotify isn't available right now.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Open the playlist/ })).toBeVisible();
  });

  test("on phones it folds into a full-width glass bar along the bottom", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "phone layout only");
    await mockSpotify(page);
    await page.goto("/");
    const player = page.getByRole("complementary", { name: "Music player" });
    await expect(player.getByText("Listen", { exact: true })).toBeVisible();
    const viewport = page.viewportSize() ?? { width: 0, height: 0 };
    const idle = await player.boundingBox();
    expect(idle?.width).toBeGreaterThanOrEqual(viewport.width - 40);
    expect((idle?.y ?? 0) + (idle?.height ?? 0)).toBeGreaterThanOrEqual(viewport.height - 24);
    await page.getByRole("button", { name: "Listen while you browse" }).click();

    // Once the music starts, Spotify's player folds away and only the bar is left.
    await expect(player.getByText("Test Track")).toBeVisible();
    await expect(player.getByText("Listening to")).toBeHidden();
    const box = await player.boundingBox();
    expect(box?.height).toBeLessThanOrEqual(56);
    expect(box?.width).toBeGreaterThanOrEqual(viewport.width - 40);
    const noSideways = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noSideways).toBe(true);

    // A tap on the track opens it again.
    await player.getByRole("button", { name: /Test Track.*show player/ }).click();
    await expect(player.getByText("Listening to")).toBeVisible();
  });

  test("on phones the bar keeps its right end clear for Netlify's badge", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "phone layout only");
    await page.goto("/");
    // Stand-in for the badge frame Netlify adds to the live site.
    await page.evaluate(() => document.body.appendChild(document.createElement("iframe")));
    const play = page.getByRole("button", { name: "Listen while you browse" });
    const clearance = await play.evaluate((button) => parseFloat(getComputedStyle(button.parentElement as HTMLElement).paddingRight));
    expect(clearance).toBeGreaterThanOrEqual(200);
  });
});
