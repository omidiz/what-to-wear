// Measures the characters for photos of the visitor's own clothes. Run it when the layers tank, tee, longtee, sweater, coat or jeans of a character, or their boxes, have changed: node tools/measures.mjs [name ...]
// It writes measures.json, coatshut.webp and coatshut-depth.webp beside the layers, and needs Playwright.
import fs from "fs";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { stampOf } from "./stamp.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"),
  D = fileURLToPath(new URL("../public", import.meta.url)),
  T = fileURLToPath(new URL("measure.js", import.meta.url)),
  b = await chromium.launch(),
  open = async () => {
    const p = await b.newPage();
    p.on("pageerror", e => {
      console.error(e);
      process.exit(1);
    });
    await p.route("**/*", r => {
      const u = new URL(r.request().url()).pathname;
      if (u === "/")
        return r.fulfill({
          contentType: "text/html",
          body: [
            "/fa.js",
            "/clothes.js",
            "/outfit.js",
            "/people.js",
            "/boxes.js",
            "/doll.js",
            "/wrap.js",
            "/measure.js",
          ]
            .map(f => `<script src="${f}"></script>`)
            .join(""),
        });
      return r.fulfill({ path: u === "/measure.js" ? T : D + u });
    });
    await p.goto("http://localhost/");
    return p;
  };
const first = await open(),
  cast = process.argv.length > 2 ? process.argv.slice(2) : await first.evaluate(() => Object.keys(BOXES)),
  todo = [...cast];
await Promise.all(
  [first, await open(), await open()].map(async p => {
    for (let who; (who = todo.shift()); ) {
      const x = await p.evaluate(who => measure(who), who),
        to = `${D}/people/layers/${who}/`,
        m = { made: stampOf(who), ...JSON.parse(x.json) };
      fs.writeFileSync(to + "measures.json", JSON.stringify(m));
      fs.writeFileSync(to + "coatshut.webp", Buffer.from(x.pic, "base64"));
      fs.writeFileSync(to + "coatshut-depth.webp", Buffer.from(x.deep, "base64"));
      console.log(who, "measured");
    }
  }),
);
await b.close();
