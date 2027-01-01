// A short sum of everything the measurements of a character are made from. test/pack.mjs compares it, so that old measurements are found.
import crypto from "crypto";
import fs from "fs";
const D = new URL("../public/", import.meta.url);
export function stampOf(who) {
  const h = crypto.createHash("sha256"),
    boxes = fs.readFileSync(new URL("boxes.js", D), "utf8"),
    box = JSON.parse(boxes.match(/const BOXES = (\{.*\});/)[1])[who],
    away = boxes.match(new RegExp(`"${who}":([\\d.]+)`))[1];
  h.update(JSON.stringify([away, ...["tank", "tee", "longtee", "sweater", "coat", "jeans"].map(k => box[k])]));
  for (const f of ["tank-depth", "tee-depth", "longtee-depth", "sweater", "sweater-depth", "coat", "coat-depth"])
    h.update(fs.readFileSync(new URL(`people/layers/${who}/${f}.webp`, D)));
  return h.digest("hex").slice(0, 12);
}
// The same for the small pictures in people/fronts: all layers without their depth.
export const flatOf = who =>
  fs
    .readdirSync(new URL(`people/layers/${who}`, D))
    .filter(f => /\.webp$/.test(f) && !/-depth\.webp$|^coatshut/.test(f))
    .sort();
export const WEATHERS = ["cold", "cool", "mild", "hot", "rain"];
export function frontStamp(who) {
  const h = crypto.createHash("sha256"),
    box = JSON.parse(fs.readFileSync(new URL("boxes.js", D), "utf8").match(/const BOXES = (\{.*\});/)[1])[who];
  h.update(JSON.stringify(box));
  for (const f of flatOf(who)) h.update(f).update(fs.readFileSync(new URL(`people/layers/${who}/${f}`, D)));
  for (const w of WEATHERS)
    for (const side of ["", "-turn"]) h.update(fs.readFileSync(new URL(`people/${who}-${w}${side}.webp`, D)));
  return h.digest("hex").slice(0, 12);
}
// And for the small places in scenes/small.
export const placesOf = () =>
  [...fs.readFileSync(new URL("scenes/scenes.js", D), "utf8").matchAll(/^  "?([a-z-]+)"?: \{$/gm)].map(m => m[1]);
export const placeStamp = name =>
  crypto
    .createHash("sha256")
    .update(fs.readFileSync(new URL(`scenes/${name}-tall.webp`, D)))
    .digest("hex")
    .slice(0, 12);
