import assert from "node:assert/strict";
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.env.TEST_URL || "http://127.0.0.1:3210";
const mode = process.env.TEST_MODE || "preview";
const enabled = mode !== "off";
const need = "Manage legal and compliance requirements";
const legalPath = "/services/legal-compliance";
const solutionPath = "/solutions/manage-my-business-compliance";
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const oldServices = [
  "business-consulting",
  "technology",
  "artificial-intelligence",
  "marketing",
  "sales",
  "training",
  "recruitment",
  "operations",
  "finance",
  "creative",
  "management",
  "ventures",
];
const get = (path) => fetch(base + path);
fs.mkdirSync("qa-output/legal", { recursive: true });
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" }),
  args: ["--disable-dev-shm-usage", "--enable-unsafe-swiftshader"],
});
try {
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.equal(sitemap.includes(legalPath), mode === "live");
  assert.equal(sitemap.includes(solutionPath), mode === "live");
  for (const s of oldServices)
    assert.equal((await get("/services/" + s)).status, 200, s);
  for (const path of [legalPath, solutionPath]) {
    const r = await get(path);
    assert.equal(r.status, enabled ? 200 : 404, path);
    if (mode === "preview") {
      assert.match(r.headers.get("x-robots-tag") || "", /noindex/);
      assert.match(await r.text(), /noindex/);
    }
  }
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base);
  const skip = p.getByRole("button", { name: "Skip intro" });
  if (await skip.isVisible()) await skip.click();
  assert.equal(await p.locator("#challenge option").count(), enabled ? 11 : 10);
  assert.equal(await p.locator(".expert a.desktop").count(), enabled ? 13 : 12);
  await p.getByRole("button", { name: "Previous challenge" }).click();
  assert.match(
    await p.locator(".challenge-nav span").innerText(),
    enabled ? /11\s*\/\s*11/ : /10\s*\/\s*10/,
  );
  await p.getByRole("button", { name: "Next challenge" }).click();
  assert.match(await p.locator(".challenge-nav span").innerText(), /01\s*\//);
  if (enabled) {
    await p.locator("#challenge").selectOption("10");
    assert.equal(
      await p
        .getByRole("link", { name: "Find my solution" })
        .getAttribute("href"),
      legalPath,
    );
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    const desktopMenu = p.locator("header nav").getByRole("button", { name: "Services" });
    await desktopMenu.click();
    assert.equal(
      await p
        .locator(".panel")
        .getByRole("link", { name: /Legal & Compliance/ })
        .count(),
      1,
    );
    await p.keyboard.press("Escape");
    await p.goto(base + legalPath);
    assert.equal(await p.locator(".columns li").count(), 24);
    assert.equal(await p.locator("main details").count(), 7);
    await p
      .getByText("Does Valthor provide legal advice?", { exact: true })
      .click();
    assert.equal(await p.locator("main details[open]").count(), 1);
    assert.match(await p.locator("main").innerText(), /does not practise law/);
    assert.match(
      await p.locator("main").innerText(),
      /Do not submit confidential legal documents/,
    );
    assert.match(
      await p.title(),
      /Legal & Compliance Support for Businesses \| VALTHOR/,
    );
    assert.equal(
      await p.locator('script[type="application/ld+json"]').count(),
      1,
    );
    for (const width of widths) {
      await p.setViewportSize({ width, height: 900 });
      await p.waitForTimeout(200);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        "Legal page overflow at " + width,
      );
      await p.screenshot({
        path: "qa-output/legal/legal-" + width + ".jpg",
        quality: 80,
      });
      await p.goto(base + "/");
      if (await skip.isVisible()) await skip.click();
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        "Home overflow at " + width,
      );
      await p.goto(base + legalPath);
      console.log("Responsive", width, "passed");
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.getByRole("button", { name: "Open menu" }).click();
    const groups = p.locator(".panel .more details");
    await groups.filter({ hasText: "Business" }).locator("summary").click();
    assert.equal(
      await p
        .locator(".panel")
        .getByRole("link", { name: /Legal & Compliance/ })
        .count(),
      1,
    );
    await p.goto(base + solutionPath);
    assert.equal(await p.locator(".columns li").count(), 7);
    await p.goto(base + "/start-a-project");
    assert.equal(
      await p.locator('select[name="Need"] option').nth(-2).innerText(),
      need,
    );
    await p.locator('select[name="Need"]').selectOption(need);
    assert.equal(
      await p.locator('select[name="Compliance requirements"] option').count(),
      11,
    );
    await p
      .locator('select[name="Compliance requirements"]')
      .selectOption("Establish a compliance calendar");
    let posted;
    // No external requests or real submissions. Check the five-step UI payload.
    await p.route("**/api/leads", async (route) => {
      posted = route.request().postData();
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ message: "Local mocked QA only" }),
      });
    });
    for (let i = 0; i < 5; i++) {
      assert.match(
        await p.locator("form > b").innerText(),
        new RegExp("0" + (i + 1) + " of 05", "i"),
      );
      if (i === 2) assert.equal(await p.locator("input[type=file]").count(), 0);
      for (const e of await p.locator("form select").all())
        if (!(await e.inputValue())) await e.selectOption({ index: 1 });
      for (const e of await p
        .locator("form input[type=text],form textarea")
        .all()) {
        if ((await e.getAttribute("name")) !== "Website")
          await e.fill("Synthetic QA data");
      }
      if (i === 4) {
        await p.locator("input[type=email]").fill("synthetic@example.invalid");
        await p.locator("input[type=tel]").fill("9999999999");
        await p.locator("input[type=checkbox]").check();
      }
      await p.locator("form button.cta").click();
      await p.waitForTimeout(300);
    }
    assert.match(posted, /Manage legal and compliance requirements/);
    assert.match(posted, /Establish a compliance calendar/);
    assert.match(await p.locator("form").innerText(), /Local mocked QA only/);
  } else {
    assert.equal(await p.locator('a[href="' + legalPath + '"]').count(), 0);
    await p.goto(base + "/start-a-project");
    assert.equal(
      await p
        .locator('select[name="Need"] option')
        .filter({ hasText: need })
        .count(),
      0,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Legal integration", mode, "passed");
} finally {
  await browser.close();
}
