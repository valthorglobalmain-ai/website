import assert from "node:assert/strict";
import { chromium } from "playwright";
import fs from "node:fs";
fs.mkdirSync("review", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  for (const width of [1440, 390, 810]) {
    const p = await b.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("http://127.0.0.1:3220/");
    const v = p.locator(".film-backdrop video");
    assert.equal(await v.getAttribute("src"), null);
    if (width !== 1440) await p.locator(".brand-intro button").click();
    await p.waitForFunction(
      () => document.querySelector(".film-backdrop video").currentTime > 1.85,
    );
    await p.screenshot({
      path: "review/services-" + width + ".jpg",
      quality: 90,
    });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    const pause = p.getByRole("button", { name: "Pause services video" });
    await pause.click();
    assert.equal(await v.evaluate((e) => e.paused), true);
    await p.locator(".film-controls button").first().click();
    assert.equal(await v.evaluate((e) => !e.muted && e.currentTime < 1), true);
    await v.evaluate((e) => (e.currentTime = 10.2));
    await p.getByText("Recruitment & training", { exact: true }).waitFor();
    await v.evaluate((e) => (e.currentTime = 14.7));
    await p
      .waitForFunction(
        () => {
          const v = document.querySelector(".film-backdrop video");
          return v.muted && v.currentTime < 1.5 && !v.paused;
        },
        undefined,
        { timeout: 4000 },
      )
      .catch(async () =>
        console.log(
          await v.evaluate((e) => [
            e.muted,
            e.currentTime,
            e.loop,
            e.paused,
            e.readyState,
            e.ended,
          ]),
        ),
      );
    assert.equal(
      await v.evaluate((e) => e.muted && e.currentTime < 1.5 && !e.paused),
      true,
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForTimeout(250);
    assert.equal(await v.evaluate((e) => e.paused), true);
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
