import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import fs from "node:fs";
const base = process.env.TEST_URL || "http://127.0.0.1:3210";
fs.mkdirSync("qa-output", { recursive: true });
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const context = await browser.newContext();
  const p = await context.newPage();
  p.on("pageerror", (e) => console.error("JS", e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  await p.goto(base);
  await p.waitForTimeout(2500);
  for (const [width, height] of [
    [1440, 900],
    [375, 812],
    [320, 700],
    [430, 900],
    [768, 1000],
    [1024, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(250);
    console.log(
      width,
      await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector(".hero").offsetHeight,
        !!document.querySelector("canvas"),
      ]),
    );
    await p.screenshot({ path: "qa-output/" + width + ".jpg", quality: 80 });
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.reload();
  const axe = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    "axe",
    axe.violations.map((x) => [x.id, x.nodes[0].target]),
  );
  const urls = [
    ...(await (await fetch(base + "/sitemap.xml")).text()).matchAll(
      /<loc>(.*?)<\/loc>/g,
    ),
  ].map((x) => new URL(x[1]).pathname);
  for (const u of urls) {
    const r = await fetch(base + u);
    if (r.status !== 200) console.error("Failed", u, r.status);
    await r.text();
  }
  console.log("routes", urls.length);
  await p.goto(base + "/assessment");
  for (let i = 0; i < 8; i++)
    await p.getByText("Often", { exact: true }).click();
  console.log("score", await p.locator("h2").first().innerText());
  await p.goto(base + "/start-a-project");
  for (let j = 0; j < 5; j++) {
    for (const e of await p.locator("form select").all())
      await e.selectOption({ index: 1 });
    for (const e of await p
      .locator("form input[type=text],form textarea")
      .all())
      if ((await e.getAttribute("name")) !== "Website") await e.fill("QA test");
    if (j === 4) {
      await p.locator("input[type=email]").fill("test@example.com");
      await p.locator("input[type=tel]").fill("9999999999");
      await p.locator("input[type=checkbox]").check();
    }
    await p.locator("form button.cta").click();
    await p.waitForTimeout(350);
  }
  console.log("form", await p.locator("form").innerText());
} finally {
  await browser.close();
}
