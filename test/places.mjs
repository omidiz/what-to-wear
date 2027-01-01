// Which place is behind the character in which weather? node test/places.mjs
import assert from "assert/strict";
import fs from "fs";
import vm from "vm";
import { CAST, SKY } from "../src/known.js";
const D = new URL("../public/", import.meta.url),
  c = vm.createContext({ navigator: { language: "en" }, Intl, AbortSignal, Date, Math });
vm.runInContext(
  ["fa.js", "clothes.js", "outfit.js", "people.js", "scenes/scenes.js", "sky.js"]
    .map(f => fs.readFileSync(new URL(f, D), "utf8"))
    .join("\n") + "\nglobalThis.X = { SCENES, SKIES, PLACE_NAMES, FA, PEOPLE, placeFor, isPlace, skyFor };",
  c,
);
const { SCENES, SKIES, PLACE_NAMES, FA, PEOPLE, placeFor, isPlace, skyFor } = c.X,
  DAY = false,
  NIGHT = true;
const is = (code, night, felt, outfit, place) =>
  assert.equal(placeFor(skyFor(code), night, felt, outfit), place, [code, night, felt, outfit].join(" "));
for (const code of [51, 61, 65, 80, 95]) for (const night of [DAY, NIGHT]) is(code, night, 12, "rain", "street");
is(61, DAY, 27, "hot", "street"); // a warm shower
is(73, DAY, -2, "cold", "park");
is(86, DAY, 1, "cold", "park");
is(0, DAY, 24, "hot", "beach");
is(2, DAY, 31, "hot", "beach");
is(0, DAY, 23.9, "hot", "");
is(0, DAY, 25, "cool", ""); // nobody wears a jacket on the beach
is(0, DAY, 15, "mild", "");
is(1, DAY, 15, "mild", "");
for (const night of [DAY, NIGHT]) {
  is(3, night, 12, "cool", "room");
  is(45, night, 5, "cold", "room");
  is(0, night, 4, "cold", "room");
  is(3, night, 18, "mild", "");
}
is(3, DAY, 12, "rain", "street"); // it rains later, and nobody opens an umbrella in the room
is(0, DAY, 8, "rain", "");
is(0, DAY, undefined, "mild", "");
// Without a picture of the night it is the sky. With one it is used by itself.
for (const [code, felt, outfit, name] of [
  [73, -2, "cold", "park"],
  [0, 28, "hot", "beach"],
])
  is(code, NIGHT, felt, outfit, isPlace(name + "-night") ? name + "-night" : "");
vm.runInContext(`SCENES["beach-night"] ??= SCENES.beach`, c);
is(0, NIGHT, 28, "hot", "beach-night");
// Every sky and temperature has a known answer, and a post may have every place.
for (const kind in SKIES)
  for (const night of [DAY, NIGHT])
    for (let felt = -25; felt < 45; felt++)
      for (const outfit of ["cold", "cool", "mild", "hot", "rain"]) {
        const x = placeFor(kind, night, felt, outfit);
        assert.ok(x === "" || isPlace(x), x);
      }
for (const name in SCENES) {
  const base = name.replace("-night", "");
  assert.ok(PLACE_NAMES[base] && FA[PLACE_NAMES[base]], "no name: " + name);
  if (name !== "beach-night") assert.ok(SKY.includes(name), "src/known.js does not know " + name);
  assert.equal(SCENES[name].colours.split(" ").length, 4, name);
}
// Those that are not offered any more stay known: people have them, and there are looks with them.
const start = fs.readFileSync(new URL("app/welcome.js", D), "utf8"),
  retired = JSON.parse(start.match(/RETIRED = (\[[^\]]*\])/)[1]),
  order = start.match(/IN_LINE =\s*"([^"]*)"/)[1].split(" ");
assert.deepEqual([...order, ...retired].sort(), Object.keys(PEOPLE).sort(), "everyone is offered once, or retired");
for (const who in PEOPLE) {
  assert.ok(CAST.includes(who), who);
  assert.ok(fs.existsSync(new URL(`faces/${who}.webp`, D)), "no face: " + who);
}
// The map: closed pieces of land, and none that jumps to the other side of the world.
const map = JSON.parse(fs.readFileSync(new URL("map.json", D), "utf8"));
assert.ok(map.land.length > 300, "land is missing");
for (const r of map.land) {
  assert.ok(r.length >= 8 && r.length % 2 === 0 && r.every(Number.isInteger), "a broken piece of land");
  for (let i = 2; i < r.length; i += 2) assert.ok(Math.abs(r[i]) < 60 * map.step, "land jumps across the map");
}
// All scripts of the page share one scope: a name that is used twice stops a whole file.
const scripts = [...fs.readFileSync(new URL("index.html", D), "utf8").matchAll(/<script src="\/([^"]+)"/g)].map(
  x => x[1],
);
new vm.Script(scripts.map(f => fs.readFileSync(new URL(f, D), "utf8")).join("\n"));
console.log("places: all right,", Object.keys(PLACE_NAMES).length, "places");
