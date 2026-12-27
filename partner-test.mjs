import { chromium } from "playwright";
import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
import fs from "node:fs";
const preview = "http://127.0.0.1:3220";
const local = "http://127.0.0.1:3230";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
fs.mkdirSync("review", { recursive: true });
try {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8500);
  page.on("pageerror", (e) => errors.push(e.message));
  const form = page.locator("#proposal form");
  const field = (name) => form.locator('[name="' + name + '"]');
  const btn = (name) => page.getByRole("button", { name });
  const link = (name) => page.getByRole("link", { name, exact: true });
  const fill = async () => {
    await field("Full name").fill("Partner QA");
    await field("Business email").fill("partner@example.com");
    await field("Organisation").fill("QA Studio");
    await field("What you offer").fill("Run a test workshop");
    await field("What you need in return").fill("A practice brief");
    await field("Consent").check();
  };
  await page.goto(preview + "/partners");
  await page.waitForTimeout(800);
  assert.equal(await page.title(), "Partner With Us | VALTHOR GLOBAL");
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    "https://www.valthorglobal.com/partners",
  );
  for (const width of [1440, 810, 768, 360]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(250);
    await page.screenshot({
      path: "review/partners-" + width + ".png",
      fullPage: true,
    });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert(
      await page
        .locator(".bar")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            Array.from(el.children).every(
              (c) => c.offsetHeight <= el.offsetHeight,
            ),
        ),
    );
    if (width < 810) await btn("Open menu").click();
    assert(await link("Partnerships").isVisible());
    if (width < 810) await page.keyboard.press("Escape");
    console.log("Layout and menu", width);
  }
  for (const [name, href] of [
    ["Partner With Us", "/partners"],
    ["Privacy notice ↗", "/privacy"],
    ["LinkedIn ↗", "https://www.linkedin.com/company/valthor-global/"],
    ["www.valthorglobal.com ↗", "https://www.valthorglobal.com"],
  ])
    assert.equal(await link(name).getAttribute("href"), href);
  const download = page.waitForEvent("download");
  await page.locator("a[download]").click();
  assert(
    fs
      .readFileSync(await (await download).path())
      .equals(fs.readFileSync("public/VALTHOR_Partner_Guide.pdf")),
  );
  await btn(/Technology/).focus();
  await page.keyboard.press("Space");
  await page.locator("#exchange a").click();
  assert.equal(await field("Expertise").inputValue(), "Technology");
  for (const item of await page.locator("#models details").all()) {
    await item.locator("summary").focus();
    await page.keyboard.press("Enter");
    await item.locator("a").click();
    assert(
      (await item.innerText()).includes(
        await field("Preferred model").inputValue(),
      ),
    );
  }
  assert.equal(await field("Consent").isChecked(), false);
  await btn(/Prepare email/).click();
  assert.equal(await form.getByRole("alert").count(), 6);
  await fill();
  await btn(/Prepare email/).click();
  assert.match(
    await form.locator("a[href^=mailto]").getAttribute("href"),
    /valthorglobalmain@gmail.com/,
  );
  await btn("Copy draft").click();
  await page.getByText("Draft copied.").waitFor();
  await btn(/Training & Education/).click();
  await page.locator("#exchange a").click();
  assert.equal(await field("Expertise").inputValue(), "Training & Education");
  assert.equal(await form.locator(".draft").count(), 0);
  await field("Portfolio URL").fill("bad-url");
  await btn(/Prepare email/).click();
  await form.getByRole("alert").waitFor();
  await field("Portfolio URL").fill("");
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    "Accessibility",
    axe.violations.map((v) => [v.id, v.nodes[0].target]),
  );
  assert.deepEqual(
    axe.violations.map((v) => v.id),
    [],
  );
  console.log("Links, PDF, keyboard, selections, validation and draft passed");
  if (
    process.env.DATABASE_URL?.includes("@127.0.0.1:55439/") &&
    process.env.ADMIN_TOKEN
  ) {
    await page.goto(local + "/partners");
    await page.waitForTimeout(600);
    await fill();
    await field("Expertise").selectOption("Technology");
    await field("Preferred model").selectOption("Help me choose");
    const response = page.waitForResponse(
      (r) => r.url() === local + "/api/leads",
    );
    await btn(/Send partnership proposal/).click();
    const r = await response;
    assert.equal(r.status(), 201);
    await page
      .getByText(/Your application has been received successfully/)
      .waitFor();
    const send = async (payload) =>
      page.request.post(local + "/api/leads", {
        multipart: { payload: JSON.stringify(payload) },
      });
    const admin = await page.request.post(local + "/api/admin", {
      headers: { Authorization: "Bearer " + process.env.ADMIN_TOKEN },
      data: { action: "list" },
    });
    const leads = (await admin.json()).leads.filter(
      (l) => l.kind === "partnership",
    );
    assert.equal(leads.length, 1);
    const data = leads[0].details;
    assert.equal(data.source, "Partner Network");
    const sample = { ...data, kind: "partnership" };
    const duplicate = await send(sample);
    assert.equal(duplicate.status(), 200);
    assert.match(leads[0].ref, /^VAL-PAR-\d{4}-\d{4,}$/);
    assert.equal((await duplicate.json()).ref, leads[0].ref);
    assert.equal((await send({ ...sample, Consent: "" })).status(), 400);
    assert.equal((await send({ ...sample, fax: "spam" })).status(), 400);
    assert.equal(
      (await send({ ...sample, "Preferred model": "unknown" })).status(),
      400,
    );
    console.log(
      "Capture, dashboard source, duplicate rejection, consent, spam and model validation passed",
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
