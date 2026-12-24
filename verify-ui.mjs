import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:3220";
try {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const p = await ctx.newPage();
  for (const path of [
    "/",
    "/contact",
    "/start-a-project",
    "/assessment",
    "/services/technology",
    "/insights",
    "/admin",
    "/not-found",
  ]) {
    await p.goto(base + path);
    const axe = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    console.log(
      path,
      axe.violations.map((x) => [x.id, x.nodes[0].target]),
    );
  }
  await p.setViewportSize({ width: 390, height: 840 });
  await p.goto(base);
  const menu = p.getByRole("button", { name: "Open menu" });
  await menu.focus();
  await p.keyboard.press("Enter");
  await p.locator(".more summary").first().focus();
  await p.keyboard.press("Enter");
  assert.ok(await p.locator(".more details a").first().isVisible());
  await p.keyboard.press("Escape");
  assert.ok(await menu.isVisible());
  await p.getByRole("button", { name: "Next challenge" }).click();
  assert.equal(await p.locator("#challenge").inputValue(), "1");
  console.log("Keyboard and challenge controls passed");
} finally {
  await browser.close();
}
