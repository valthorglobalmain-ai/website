import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("review", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (e) => {
  if (e.type() === "error") console.log(e.text().slice(0, 140));
});
p.setDefaultTimeout(9000);
const wait = (n) => p.waitForTimeout(n);
try {
  await p.addInitScript(() => sessionStorage.setItem("valthor:reveal:v1", "1"));
  await p.goto("http://127.0.0.1:3220/");
  await p.waitForSelector(".method .plate", {
    state: "attached",
  });
  await wait(1800);
  const style = (sel, prop = "transform") =>
    p
      .locator(sel)
      .first()
      .evaluate((n, k) => getComputedStyle(n)[k], prop);
  await p.screenshot({ path: "review/animated-home.jpg" });
  console.log("art", await style(".art"));
  await p.locator("nav button").click();
  await wait(460);
  assert.ok(await p.locator(".mega a").first().isVisible());
  await p.keyboard.press("Escape");
  await wait(380);
  assert.equal(await p.locator(".panel").count(), 0);
  const start = await style(".method .plate");
  await p.locator("#challenge").selectOption("3");
  await wait(420);
  assert.equal(await style(".reveal", "opacity"), "1");
  await p.locator(".expert .row").nth(3).hover();
  await wait(420);
  assert.equal(
    await p.locator(".expert img.reveal").getAttribute("src"),
    "/visuals/3.webp",
  );
  await p.locator("#m5").scrollIntoViewIfNeeded();
  await wait(1000);
  console.log("assembly", start, await style(".method .plate"));
  assert.notEqual(start, await style(".method .plate"));
  await p.locator(".closing").scrollIntoViewIfNeeded();
  await wait(750);
  await p.locator(".closing .cta").click();
  await p.waitForURL("**/contact");
  await wait(1100);
  assert.equal(await style("h1", "opacity"), "1");
  await p.goBack();
  await p.waitForSelector(".stage");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await wait(400);
  console.log("reduced", await style(".art"), await style(".method .plate"));
  assert.equal(await style(".method .drift", "animationName"), "none");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [390, 810, 1200]) {
    await p.setViewportSize({ width, height: 850 });
    await p.goto("http://127.0.0.1:3220/");
    await wait(1900);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (width === 390) {
      await p.screenshot({ path: "review/animated-mobile.jpg" });
      await p.locator(".burger").click();
      await wait(490);
      await p.locator(".more summary").first().click();
      await p.locator(".more details a").first().click();
      await p.waitForURL("**/services/business-consulting");
    }
  }
  assert.deepEqual(errors, []);
  console.log("Animation checks passed");
} finally {
  await b.close();
}
