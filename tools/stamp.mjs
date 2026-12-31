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
