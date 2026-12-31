// Makes the small pictures for Explore from the layers: node tools/fronts.mjs [name ...]. Run it when the layers of a character, or their boxes, have changed.
// It writes public/people/fronts/<name>/<layer>.webp, with the poses side by side, and made.json, by which test/pack.mjs finds old ones. It needs Playwright.
import fs from "fs";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { flatOf, frontStamp, WEATHERS } from "./stamp.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"),
  D = fileURLToPath(new URL("../public", import.meta.url)),
  TO = D + "/people/fronts/",
  LIST = TO + "made.json",
  b = await chromium.launch(),
  open = async () => {
    const p = await b.newPage();
    p.on("pageerror", e => {
      console.error(e);
      process.exit(1);
    });
    await p.route("**/*", r => {
      const u = new URL(r.request().url()).pathname;
      if (u !== "/") return r.fulfill({ path: D + u });
      const files = ["fa.js", "clothes.js", "outfit.js", "people.js", "boxes.js", "doll.js"];
      return r.fulfill({ contentType: "text/html", body: files.map(f => `<script src="/${f}"></script>`).join("") });
    });
    await p.goto("http://localhost/");
    return p;
  };
// In the browser: one layer at half size, in each pose.
const make = async ([who, name]) => {
  const [x0, y0, x1, y1] = BOXES[who][name] ?? BOXES[who][name.split("-")[0]],
    pic = await loadPic(layerPic(who, name)),
    w = pic.naturalWidth / 6,
    h = pic.naturalHeight / 2,
    W = Math.round((x1 - x0) * HALF),
    H = Math.round((y1 - y0) * HALF),
    c = sheetOf(W * POSES.length, H),
    g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  POSES.forEach((side, i) => {
    // cut out first, so that nothing of the next side comes along
    const one = sheetOf(w, h);
    one.getContext("2d").drawImage(pic, (side % 6) * w, Math.floor(side / 6) * h, w, h, 0, 0, w, h);
    g.drawImage(one, i * W, 0, W, H);
  });
  return c.toDataURL("image/webp", 0.86).split(",")[1];
};
// The outfits the character came with, as they are.
const makeOwn = async ([who, weather]) => {
  const front = await loadPic(personPic(who, weather)),
    turn = await loadPic(personPic(who, weather, "-turn")),
    w = turn.naturalWidth / 11,
    h = turn.naturalHeight,
    H = HIGH * HALF,
    W = Math.round((w / h) * H),
    c = sheetOf(W * POSES.length, H),
    g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  POSES.forEach((side, i) => {
    const one = side ? sheetOf(w, h) : front;
    if (side) one.getContext("2d").drawImage(turn, (side - 1) * w, 0, w, h, 0, 0, w, h);
    g.drawImage(one, i * W, 0, W, H);
  });
  return c.toDataURL("image/webp", 0.86).split(",")[1];
};
fs.mkdirSync(TO, { recursive: true });
const list = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, "utf8")) : {},
  first = await open(),
  cast = process.argv.length > 2 ? process.argv.slice(2) : await first.evaluate(() => Object.keys(BOXES)),
  todo = [...cast];
await Promise.all(
  [first, await open(), await open()].map(async p => {
    for (let who; (who = todo.shift()); ) {
      let sum = 0;
      fs.rmSync(TO + who, { recursive: true, force: true });
      fs.mkdirSync(TO + who);
      for (const f of flatOf(who)) {
        const pic = Buffer.from(await p.evaluate(make, [who, f.slice(0, -5)]), "base64");
        fs.writeFileSync(`${TO}${who}/${f}`, pic);
        sum += pic.length;
      }
      for (const w of WEATHERS) {
        const pic = Buffer.from(await p.evaluate(makeOwn, [who, w]), "base64");
        fs.writeFileSync(`${TO}${who}/own-${w}.webp`, pic);
        sum += pic.length;
      }
      list[who] = frontStamp(who);
      console.log(who, flatOf(who).length, "layers,", Math.round(sum / 1000), "KB");
    }
  }),
);
fs.writeFileSync(LIST, JSON.stringify(Object.fromEntries(Object.entries(list).sort())));
await b.close();
