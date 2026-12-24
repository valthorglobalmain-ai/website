import { chromium } from "playwright";
import fs from "node:fs";
const phase = process.argv[2],
  base = "http://127.0.0.1:3220";
const urls = [
  "/",
  "/admin",
  "/missing-page",
  ...[
    ...(await (await fetch(base + "/sitemap.xml")).text()).matchAll(
      /<loc>(.*?)<\/loc>/g,
    ),
  ]
    .map((x) => new URL(x[1]).pathname)
    .filter((u) => u != "/"),
];
const dir = "review/" + phase;
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  for (const u of urls) {
    const name = u.slice(1).replaceAll("/", "__") || "home";
    await p.goto(base + u);
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode().catch(() => null);
        }),
      );
    });
    const data = await p.evaluate(() =>
      JSON.stringify([
        document.title,
        document.querySelector("meta[name=description]")?.content,
        document.body.textContent.split("{").at(0).replace(/\s/g, ""),
        [...document.links].map((l) => l.getAttribute("href")).sort(),
      ]),
    );
    if (phase === "before") fs.writeFileSync(dir + "/" + name + ".json", data);
    else if (
      data !== fs.readFileSync("review/before/" + name + ".json", "utf8")
    )
      console.log("compare", u);
    await p.screenshot({
      path: dir + "/" + name + ".jpg",
      type: "jpeg",
      quality: 78,
      fullPage: true,
    });
    if (phase === "after")
      for (const width of [1440, 1200, 810, 390, 1440]) {
        await p.setViewportSize({ width, height: 900 });
        const errors = await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              "html,body,h1,h2,h3,.cta,summary,.row,nav,form,main,footer",
            ),
          ]
            .filter(
              (x) => x.scrollWidth > x.clientWidth + 2 && x.clientWidth > 0,
            )
            .map((x) => x.className || x.tagName),
        );
        if (errors.length) console.log(u, width, errors);
        if (u === "/" && width !== 1440)
          await p.screenshot({
            path: "review/home-" + width + ".jpg",
            quality: 90,
          });
      }
  }
  console.log(phase, urls.length);
  fs.writeFileSync(
    "review/index.html",
    "<!doctype html><title>VALTHOR comparison</title><style>body{font:16px system-ui;background:#eee;padding:3%}article{display:flex;gap:2%}img{width:100%}div{width:49%}h2{position:sticky;top:0;background:#eee;padding:10px}</style>" +
      urls
        .map(
          (u) =>
            "<h2>" +
            u +
            "</h2><article>" +
            ["before", "after"]
              .map(
                (k) =>
                  "<div>" +
                  k +
                  '<img loading="lazy" src="' +
                  k +
                  "/" +
                  (u.slice(1).replaceAll("/", "__") || "home") +
                  '.jpg"></div>',
              )
              .join("") +
            "</article>",
        )
        .join(""),
  );
} finally {
  await b.close();
}

