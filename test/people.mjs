// The outfits of the characters: every weather, every character, both languages. Is each thing of the plan worn or listed, is every picture there, every word translated? node test/people.mjs
import fs from "fs";
import vm from "vm";
import assert from "assert";
import { known } from "../tools/known.mjs";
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
    "\nglobalThis.X = { choose, outfitOf, PEOPLE, PLACES, MORE, DOES, FA, S, SETS, CLOTHES_OF, CLOSET, DOLL, BOXES, AWAY, WARDROBE, NAMES, SLOT, LAYERS, MARKS, stack, putOn, takeOff, ownLook, madeLook, lookKey, covers };",
  c,
);
const {
    choose,
    outfitOf,
    PEOPLE,
    PLACES,
    MORE,
    DOES,
    FA,
    S,
    CLOTHES_OF,
    CLOSET,
    DOLL,
    BOXES,
    AWAY,
    WARDROBE,
    NAMES,
    SLOT,
    LAYERS,
    stack,
    putOn,
    takeOff,
    ownLook,
    madeLook,
    lookKey,
    covers,
  } = c.X,
  seen = {};
const words = Object.values(PEOPLE)
  .flatMap(p => Object.values(p).flatMap(x => x.split("|").map(y => y.split(":")[1])))
  .concat(Object.values(MORE));
assert.deepEqual(
  [...new Set(words)].filter(x => !FA[x]),
  [],
  "no Persian",
);
for (const who in PEOPLE) {
  assert.ok(fs.existsSync(new URL(`people/small/${who}.webp`, D)));
  for (const w of ["cold", "cool", "mild", "hot", "rain"]) {
    assert.ok(PEOPLE[who][w] && PLACES[who + "-" + w], who + w);
    for (const s of ["", "-turn", "-depth"])
      assert.ok(fs.existsSync(new URL(`people/${who}-${w}${s}.webp`, D)), who + w + s);
  }
}
let n = 0;
for (let lo = -30; lo <= 44; lo++)
  for (const more of [0, 4, 9, 14])
    for (const wet of ["", "r", "rrrr", "s", "rs"])
      for (const u of [1, 8])
        for (const v of [5, 60]) {
          const hours = Array.from({ length: 8 }, (_, i) => ({
              at: i,
              f: lo + more * Math.sin((i / 7) * Math.PI),
              u,
              v,
              r: wet[i] === "r",
              s: wet[i] === "s",
            })),
            items = choose(hours).map(([key]) => ({ key, time: key })),
            keys = items.map(x => x.key);
          for (const who in PEOPLE) {
            const o = outfitOf(who, items, hours),
              id = `${who} ${lo}+${more} ${wet} ${keys}`;
            n++;
            seen[o.weather] = (seen[o.weather] ?? 0) + 1;
            const worn = PEOPLE[who][o.weather].split("|").map(x => x.replace("+", "").split(":")[0]),
              whole = PEOPLE[who][o.weather].includes("+");
            for (const k of keys)
              assert.ok(
                o.more.some(x => x.key === k) ||
                  (DOES[k] ?? [k]).some(x => worn.includes(x)) ||
                  (whole && ["jeans", "shorts"].includes(k)),
                id + " misses " + k,
              );
            if (keys.includes("umbrella"))
              assert.ok(o.weather === "rain" || o.more.some(x => x.key === "umbrella"), id);
            if (Math.min(...hours.map(x => x.f)) < 6) assert.ok(["cold", "rain"].includes(o.weather), id);
            if (o.weather === "hot") assert.ok(keys.includes("shorts"), id);
            if (o.weather === "rain" && !keys.includes("umbrella"))
              assert.ok(!o.worn.some(x => x.name === "Umbrella"), id);
            if (wet.includes("s")) assert.equal(o.weather === "rain", false, id);
            assert.ok(o.worn.length >= 2 && o.worn.every(x => x.name) && o.more.every(x => x.name), id);
          }
        }
assert.equal(Object.keys(seen).length, 5);
console.log("people: all right,", n, "outfits", JSON.stringify(seen));

// Dressing: every garment has its pictures and a shape; every shape is there on every character with its depth; whatever is put on or taken off, nobody is left without a top or trousers.
const there = f => fs.existsSync(new URL(f, D)),
  kindsOf = Object.keys(SLOT).filter(k => k !== "socks" && WARDROBE[k]);
for (const x of Object.values(CLOTHES_OF)) {
  assert.ok(/^[a-z]{2,20}$/.test(x.id), x.id);
  assert.ok(DOLL[x.id], "no shape: " + x.id);
  assert.ok(there(`people/clothes/${x.id}.webp`), "no picture: " + x.id);
  if (x.kind !== "socks") for (const s of ["", "small/"]) assert.ok(there(`clothes/${s}${x.id}.webp`), s + x.id);
}
for (const kind of kindsOf)
  for (const s of ["women", "men", "children"])
    for (const art of WARDROBE[kind][s]) assert.ok(DOLL[art], "no shape: " + art);
for (const art in DOLL)
  (assert.ok(LAYERS.includes(DOLL[art].shape) || DOLL[art].shape === "own", art + " " + DOLL[art].shape),
    assert.ok(
      /^[0-9A-F]{6}$/.test(DOLL[art].color) && (!DOLL[art].mark || /^[0-9A-F]{6}$/.test(DOLL[art].second)),
      art,
    ));
const shapes = LAYERS.filter(x => x !== "own");
for (const who in PEOPLE) {
  assert.ok(AWAY[who] > 2, who);
  for (const s of ["base", ...shapes]) assert.ok(BOXES[who]?.[s], who + " " + s);
  for (const s in BOXES[who])
    for (const e of ["", "-depth"]) assert.ok(there(`people/layers/${who}/${s}${e}.webp`), who + " " + s + e);
}
let m = 0;
const seed = (() => {
    let x = 7;
    return n => (x = (x * 16807) % 2147483647) % n;
  })(),
  body = ["top", "sweater", "outer"],
  ok = (who, l, id) => {
    m++;
    assert.ok(covers(l, "legs"), id + " no trousers");
    assert.ok(
      l.some(x => body.includes(SLOT[x.key])),
      id + " no top",
    );
    const slots = l.map(x => SLOT[x.key]);
    assert.equal(new Set(slots).size, slots.length, id + " twice " + slots);
    const layers = stack(who, l);
    assert.ok(layers[0].shape.startsWith("base") && layers.length > 2, id);
    for (const x of l)
      if (x.key !== "socks")
        assert.ok(
          layers.some(y => y.shape === DOLL[x.art].shape) ||
            (CLOTHES_OF[x.art]?.who === who && DOLL[x.art].shape === who),
          id + " not drawn " + x.art,
        );
  };
for (const who in PEOPLE)
  for (const w of ["cold", "cool", "mild", "hot", "rain"]) {
    let l = ownLook(who, w);
    ok(who, l, who + w);
    for (let i = 0; i < 60; i++) {
      if (seed(4)) {
        const k = kindsOf[seed(kindsOf.length)],
          all = [
            ...WARDROBE[k].women,
            ...WARDROBE[k].men,
            ...WARDROBE[k].children,
            ...CLOSET.filter(x => x.kind === k).map(x => x.id),
          ],
          art = all[seed(all.length)];
        l = putOn(who, l, k, art);
        assert.ok(
          l.some(x => x.art === art),
          art,
        );
      } else l = takeOff(who, l, SLOT[l[seed(l.length)].key]);
      ok(who, l, `${who} ${w} ${l.map(x => x.art)}`);
    }
    S.mine = { [lookKey(who, w)]: l.map(x => x.key + ":" + x.art).join("|") };
    assert.ok(S.mine[lookKey(who, w)].length <= 400);
    assert.equal(JSON.stringify(madeLook(who, w)), JSON.stringify(l));
    S.mine = {};
  }
console.log("dressing: all right,", m, "changes,", CLOSET.length, "garments of the characters");
assert.equal(
  fs.readFileSync(new URL("../src/known.js", import.meta.url), "utf8"),
  known(),
  "src/known.js is old: run tools/known.mjs",
);
