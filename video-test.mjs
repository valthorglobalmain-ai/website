import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const url = "http://127.0.0.1:3220";
try {
  await Promise.all(
    [1440, 390].map(async (width) => {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      let loads = 0;
      page.on("request", (r) => {
        if (r.url().endsWith(".mp4")) loads++;
      });
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(
        () => document.querySelector("video").currentTime > 1,
        {},
        { timeout: 5500 },
      );
      const video = page.locator("video");
      console.log(
        width,
        await video.evaluate((v) => [
          v.videoWidth,
          v.duration,
          v.muted,
          v.currentTime,
        ]),
      );
      await page.waitForFunction(
        () => document.querySelector("video").currentTime > 3.3,
      );
      await page.screenshot({ path: "review/video-" + width + ".png" });
      await page.waitForSelector(".brand-intro", {
        state: "hidden",
        timeout: 5000,
      });
      await page.waitForTimeout(1200);
      assert.equal(
        await page
          .locator(".bar .logo")
          .evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
      assert.equal(
        await page
          .locator(".copy p")
          .evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
      const prev = loads;
      await page.reload();
      assert.equal(await page.locator(".brand-intro").isVisible(), false);
      assert.equal(prev, loads);
      assert.deepEqual(errors, []);
      console.log(width, "passed playback, landing, reload");
      await page.close();
    }),
  );
  for (const mode of ["skip", "blocked", "reduced"]) {
    const p = await browser.newPage({
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    if (mode === "blocked") await p.route("**/*.mp4", (r) => r.abort());
    await p.goto(url);
    if (mode === "skip")
      await p
        .getByRole("button", { name: "Skip intro" })
        .click({ timeout: 3000 });
    await p.waitForSelector(".brand-intro", { state: "hidden", timeout: 3000 });
    await p.waitForFunction(() => getComputedStyle(document.querySelector(".copy p")).opacity === "1", undefined, {timeout:3000});
    assert.equal(
      await p.locator(".copy p").evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
    console.log(mode, "passed");
    await p.close();
  }
} finally {
  await browser.close();
}

