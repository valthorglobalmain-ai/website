import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:3220";
const urls = [
  ...(await (await fetch(base + "/sitemap.xml")).text()).matchAll(
    /<loc>(.*?)<\/loc>/g,
  ),
].map((x) => new URL(x[1]).pathname);
const page = await browser.newPage({
  reducedMotion: "reduce",
  viewport: { width: 320, height: 720 },
});
try {
  for (const u of urls) {
    await page.goto(base + u, { waitUntil: "domcontentloaded" });
    const { overflow, links } = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      links: Array.from(document.links, (a) => a.pathname),
    }));
    const bad = links.filter((x) => !urls.includes(x));
    if (overflow || bad.length) console.log(u, { overflow, bad });
  }
  await page.goto(base);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator(".more summary").first().click();
  await page.locator(".more details a").first().click();
  await page.waitForURL("**/services/business-consulting");
  console.log("Mobile service menu passed");
  await page.goto(base + "/contact");
  await page.locator("form button").click();
  console.log("Validation errors", await page.getByRole("alert").count());
  await page.goto(base + "/not-real");
  console.log("Missing page", await page.locator("h1").innerText());
} finally {
  await browser.close();
}
