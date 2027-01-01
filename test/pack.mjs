// Is every character complete? Run it on what comes from the characters' repository before it is merged. The rules are in docs/character-pack.md. node test/pack.mjs [name ...]
import fs from "fs";
import vm from "vm";
import { flatOf, frontStamp, placesOf, placeStamp, stampOf, WEATHERS } from "../tools/stamp.mjs";
const D = new URL("../public/", import.meta.url),
  c = vm.createContext({
    navigator: { language: "en-GB" },
    Intl,
    AbortSignal,
    Date,
    Math,
    console,
    devicePixelRatio: 1,
  });
vm.runInContext(
  ["fa.js", "clothes.js", "outfit.js", "people.js", "boxes.js", "doll.js"]
    .map(f => fs.readFileSync(new URL(f, D), "utf8"))
    .join("\n") +
    "\nglobalThis.X = { PEOPLE, PLACES, CLOTHES_OF, DOLL, BOXES, AWAY, LAYERS, MARKS, FA, MORE, stack, ownLook, putOn, WARDROBE };",
  c,
);
const { PEOPLE, PLACES, CLOTHES_OF, DOLL, BOXES, AWAY, LAYERS, MARKS, FA, stack, ownLook } = c.X;
const WEATHER = ["cold", "cool", "mild", "hot", "rain"],
  MOST_FILES = 20000, // of Cloudflare Pages without a paid plan
  MOST_BYTES = 5.5e6, // of the layers of one character
  bad = [];
const is = (ok, ...what) => ok || (bad.push(what.join(" ")), false);
// The size of a WebP picture, from its first bytes.
function size(file) {
  const u = new URL(file, D);
  if (!fs.existsSync(u)) return (bad.push("missing " + file), null);
  const b = fs.readFileSync(u),
    kind = b.toString("latin1", 12, 16);
  if (b.toString("latin1", 8, 12) !== "WEBP") return (bad.push("not WebP " + file), null);
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") return [(b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1];
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
// The marks that some design really uses, such as stripes on a scarf.
const marked = new Set(
  Object.values(DOLL)
    .filter(x => x.mark)
    .map(x => x.shape + "-" + MARKS[x.mark]),
);
const shapes = LAYERS.filter(s => s !== "legs" && s !== "feet"),
  only = process.argv.slice(2),
  fronts = JSON.parse(fs.readFileSync(new URL("people/fronts/made.json", D))),
  cast = only.length ? only : Object.keys(PEOPLE);
for (const who of cast) {
  if (!PEOPLE[who]) {
    bad.push("not in people.js: " + who);
    continue;
  }
  is(/^[a-z]+$/.test(who), "a name has only small letters:", who);
  is(size(`people/small/${who}.webp`)?.join() === "347,572", who, "small picture is not 347 x 572");
  is(AWAY[who] > 0, who, "has no camera distance");
  for (const w of WEATHER) {
    const n = `${who}-${w}`,
      front = size(`people/${n}.webp`),
      turn = size(`people/${n}-turn.webp`),
      deep = size(`people/${n}-depth.webp`),
      at = PLACES[n];
    is(PEOPLE[who][w], n, "has no clothes");
    is(at && at[0] >= 0 && at[0] < at[1] && at[1] <= 1, n, "has no place in PLACES");
    if (!front || !turn || !deep) continue;
    is(turn[0] % 11 === 0, n, "turn has not 11 sides");
    is(deep[0] % 6 === 0 && deep[1] % 2 === 0, n, "depth has not 6 x 2 sides");
    is(
      Math.abs(turn[0] / 11 / turn[1] - front[0] / front[1]) < 0.01,
      n,
      "the front and the other sides differ in form",
    );
    for (const x of PEOPLE[who][w].split("|")) {
      const [kind, name] = x.replace("+", "").split(":"),
        id = who + w + kind;
      is(FA[name], n, "no Persian for", name);
      is(CLOTHES_OF[id] && DOLL[id], id, "is not in CUT");
      for (const f of [`clothes/${id}.webp`, `clothes/small/${id}.webp`, `people/clothes/${id}.webp`]) size(f);
    }
    if (ownLook(who, w).some(x => !DOLL[x.art])) continue; // said above
    // Between trousers and shoes nothing may be open: the trousers reach at least to the top of the shoe.
    const all = stack(who, ownLook(who, w)),
      box = l => BOXES[who][l.file ?? l.shape],
      legs = all.find(l => ["slim", "jeans", "wide", "flared"].includes(l.shape)),
      shoe = all.find(l => ["sneakers", "hightops", "boots", "wellies"].includes(l.shape));
    if (legs && shoe) is(box(legs)[3] >= box(shoe)[1] + 4, n, "gap above the shoes");
  }
  // The layers: every shape, each with its depth and its marks, 6 sides in a row and 2 rows.
  const has = new Set(
    fs.existsSync(new URL(`people/layers/${who}`, D)) ? fs.readdirSync(new URL(`people/layers/${who}`, D)) : [],
  );
  let bytes = 0;
  for (const f of has) bytes += fs.statSync(new URL(`people/layers/${who}/${f}`, D)).size;
  is(bytes < MOST_BYTES, who, "layers are too heavy:", (bytes / 1e6).toFixed(1), "MB");
  for (const s of [...shapes, "legs", "feet", "base", ...["beanie", "cap", "sunhat"].map(h => "base_" + h)]) {
    is(BOXES[who]?.[s], who, "no box for", s);
    is(has.has(s + ".webp"), who, "no layer", s);
    is(has.has(s + "-depth.webp"), who, "no depth of", s);
  }
  // What photos of the visitor's own clothes are laid on. It must belong to the layers of today.
  if (
    ["measures.json", "coatshut.webp", "coatshut-depth.webp"].every(f =>
      is(has.has(f), who, "has no", f, "- run tools/measures.mjs"),
    )
  ) {
    const m = JSON.parse(fs.readFileSync(new URL(`people/layers/${who}/measures.json`, D)));
    is(m.made === stampOf(who), who, "its layers have changed: run tools/measures.mjs", who);
    for (const s of ["tee", "longtee", "sweater", "coat"])
      is(m[s]?.sh < m[s]?.pit && m[s]?.pit < m[s]?.low && m[s]?.a.every(Number.isFinite), who, "wrong measures of", s);
    const pic = size(`people/layers/${who}/coatshut.webp`);
    if (pic) is(pic[0] % 6 === 0 && pic[1] % 2 === 0, who, "coatshut has not 6 x 2 sides");
  }
  // The small pictures for Explore, of the layers of today.
  is(fronts[who] === frontStamp(who), who, "its layers have changed: run tools/fronts.mjs", who);
  for (const f of flatOf(who)) {
    const pic = size(`people/fronts/${who}/${f}`);
    if (pic) is(pic[0] % 3 === 0, who, f, "has not 3 poses");
  }
  for (const w of WEATHERS) {
    const pic = size(`people/fronts/${who}/own-${w}.webp`);
    if (pic) is(pic[0] % 3 === 0 && pic[1] === 400, who, "own-" + w, "has not 3 poses of 400");
  }
  for (const m of marked) is(has.has(m + ".webp"), who, "no mask", m);
  for (const [s, b] of Object.entries(BOXES[who] ?? {})) {
    is(b.length === 4 && b[0] < b[2] && b[1] < b[3] && b.every(v => v >= 0 && v <= 800), who, "wrong box of", s, b);
    const pic = has.has(s + ".webp") && size(`people/layers/${who}/${s}.webp`);
    if (pic) is(pic[0] % 6 === 0 && pic[1] % 2 === 0, who, s, "has not 6 x 2 sides");
  }
}
// The places: wide, tall and small, of one size each, as scenes.js places them.
const places = placesOf(),
  little = JSON.parse(fs.readFileSync(new URL("scenes/small/made.json", D)));
for (const name of places) {
  for (const [f, w, h] of [
    [name, 3200, 1640],
    [name + "-tall", 1500, 2500],
    ["small/" + name, 420, 540],
  ]) {
    const pic = size(`scenes/${f}.webp`);
    if (pic) is(pic[0] === w && pic[1] === h, name, f, "is", pic.join(" x "));
  }
  is(little[name] === placeStamp(name), name, "has changed: run tools/scenes.mjs");
}
const files = fs.readdirSync(D, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).length;
is(files < MOST_FILES * 0.9, "too many files:", files);
if (bad.length) {
  console.log(bad.slice(0, 40).join("\n") + `\n${bad.length} wrong`);
  process.exit(1);
}
console.log(`pack: all right, ${cast.length} characters, ${places.length} places, ${files} files`);
