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
  await page.route("**/api/spotify/track?id=*", (route) => route.fulfill({ json: { title: "Test Track" } }));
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

  test("plays after a press and keeps playing across pages without restarting", async ({ page }) => {
    await mockSpotify(page);
    await page.goto("/work");
    await page.getByRole("button", { name: "Listen while you browse" }).click();

    const player = page.getByRole("complementary", { name: "Music player" });
    await expect(player.getByText("Listening to")).toBeVisible();
    await expect(player.getByRole("link", { name: /Open in Spotify/ })).toHaveAttribute(
      "href",
      "https://open.spotify.com/playlist/TESTPLAYLIST0000000000",
    );

    await player.getByRole("button", { name: "Minimise" }).click();
    await expect(player.getByText("Test Track")).toBeVisible();
    await expect(player.getByRole("button", { name: "Pause Test Track" })).toBeVisible();

    // Client-side navigation keeps the same player and the same Embed.
    await page.getByRole("link", { name: "About" }).first().click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(player.getByText("Test Track")).toBeVisible();
    await page.getByRole("link", { name: "Work" }).first().click();
    await expect(page).toHaveURL(/\/work$/);
    expect(await page.evaluate(() => (window as unknown as { __created: number }).__created)).toBe(1);

    await player.getByRole("button", { name: "Pause Test Track" }).click();
    await expect(player.getByRole("button", { name: "Play Test Track" })).toBeVisible();
  });

  test("offers to resume after a reload, without playing on its own", async ({ page }) => {
    await mockSpotify(page);
    await page.goto("/work");
    await page.getByRole("button", { name: "Listen while you browse" }).click();
    await expect(page.getByText("Listening to")).toBeVisible();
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
});
