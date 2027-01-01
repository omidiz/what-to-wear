// Makes the small places for Explore from public/scenes/<name>-tall.webp: node tools/scenes.mjs. Run it when a place is new or has changed.
// Each is the part that a card shows, so that the floor lies under the feet there too. made.json tells test/pack.mjs which ones are old. It needs Playwright.
import fs from "fs";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { placesOf, placeStamp } from "./stamp.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"),
  D = fileURLToPath(new URL("../public/scenes/", import.meta.url)),
  b = await chromium.launch(),
  p = await b.newPage(),
  made = {};
await p.route("**/*", r => {
  const u = new URL(r.request().url()).pathname;
  return u === "/"
    ? r.fulfill({ contentType: "text/html", body: '<script src="/scenes.js"></script>' })
    : r.fulfill({ path: D + u });
});
await p.goto("http://localhost/");
fs.mkdirSync(D + "small", { recursive: true });
for (const name of placesOf()) {
  const url = await p.evaluate(async name => {
    const pic = new Image();
    pic.src = `/${name}-tall.webp`;
    await pic.decode();
    // As in style.css: a card is 7 to 9, the character has 96% of its height and stands 2.5% above its lower edge.
    const [wide, up] = SCENE_SIZE.tall,
      unit = pic.naturalWidth / wide,
      H = unit / 0.96,
      W = (H * 7) / 9,
      c = Object.assign(document.createElement("canvas"), { width: 420, height: 540 }),
      g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(pic, (pic.naturalWidth - W) / 2, up * unit - 0.975 * H, W, H, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", 0.8);
  }, name);
  const pic = Buffer.from(url.split(",")[1], "base64");
  fs.writeFileSync(`${D}small/${name}.webp`, pic);
  made[name] = placeStamp(name);
  console.log(name, Math.round(pic.length / 1000), "KB");
}
fs.writeFileSync(D + "small/made.json", JSON.stringify(made));
await b.close();
