// The styling tips: every character, every weather, each wardrobe, their own outfits and mixed ones. Three ideas for three places, with true reasons. node test/tips.mjs
import fs from "fs";
import vm from "vm";
import assert from "assert";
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
  ["fa.js", "clothes.js", "outfit.js", "people.js", "boxes.js", "doll.js", "tips.js"]
    .map(f => fs.readFileSync(new URL(f, D), "utf8"))
    .join("\n") +
    "\nglobalThis.X = { S, FA, SETS, PEOPLE, WARDROBE, SLOT, KIND_OF, CLOTHES_OF, NAMES, REASONS, NOUN, NOUN_OF, choose, putOn, ownLook, covers, thing, pieceOf, shown, missing, tooWarm, kindsFor, tipsFor, finish, reason, colorName, lch, setL: x => (L = x) };",
  c,
);
const X = c.X,
  { S, FA, SETS, PEOPLE, WARDROBE, SLOT, KIND_OF, CLOTHES_OF } = X;
// Hours of each kind of weather.
const hour = (f, more) => ({ at: 0, t: f, f, c: 1, r: false, s: false, u: 2, v: 5, ...more });
const DAYS = {
  cold: [hour(-3), hour(2)],
  cool: [hour(9), hour(14)],
  mild: [hour(16), hour(20)],
  hot: [hour(22), hour(31, { u: 8 })],
  rain: [hour(10, { r: true }), hour(13, { r: true }), hour(12, { r: true }), hour(12)],
};
let seed = 5;
const random = n => (seed = (seed * 16807) % 2147483647) % n;
const types = {};
let count = 0,
  slow = 0;
for (const wardrobe in SETS)
  for (const who in PEOPLE)
    for (const weather in DAYS)
      for (let mix = 0; mix < 5; mix++) {
        S.mine = { wardrobe };
        const hours = DAYS[weather],
          items = X.choose(hours).map(([key]) => ({ key }));
        let list = X.ownLook(who, weather);
        for (let i = 0; i < mix; i++) {
          const kind = X.kindsFor(weather, items, hours)[random(5)] ?? "jeans",
            all = WARDROBE[kind][wardrobe];
          list = X.putOn(who, list, kind, all[random(all.length)]);
        }
        const at = [wardrobe, who, weather, list.map(x => x.art).join()].join(" "),
          past = [],
          t0 = performance.now();
        for (let round = 0; round < 3; round++) {
          const { tips, focus } = X.tipsFor({ who, list, weather, items, hours, past });
          assert.equal(tips.length, 3, at + " round " + round);
          const places = new Set(
            X.kindsFor(weather, items, hours)
              .map(k => SLOT[k])
              .filter(s => s !== focus.slot && !(focus.whole && s === "legs")),
          ).size;
          assert.equal(new Set(tips.map(x => SLOT[x.kind])).size, Math.min(3, places), at);
          assert.equal(new Set(tips.map(x => x.art)).size, 3, at);
          for (const { kind, art, reason } of tips) {
            count++;
            past.push(art);
            types[reason.type] = (types[reason.type] ?? 0) + 1;
            assert.ok(!list.some(x => x.art === art), at + " is on already: " + art);
            const next = X.putOn(who, list, kind, art),
              seen = X.shown(next),
              x = X.pieceOf(X.thing(kind, art));
            assert.ok(seen.includes(x), at + " cannot be seen: " + art);
            assert.ok(
              seen.some(y => y.art === focus.art),
              at + " takes off or hides what it goes with: " + art,
            );
            assert.ok(SLOT[kind] !== "legs" || X.covers(next, "legs"));
            if (wardrobe === "children")
              assert.ok(
                CLOTHES_OF[art]?.who === who || WARDROBE[kind].children.includes(art),
                at + " not for children: " + art,
              );
            // Is it true?
            const others = seen.filter(y => y !== x),
              [a, b] = reason.words;
            if (["same", "shade", "accent", "bold", "fresh"].includes(reason.type)) assert.equal(x.name, a, at + art);
            if (["same", "shade"].includes(reason.type))
              assert.ok(
                others.some(y => y.noun === b && y.name === a),
                at + art,
              );
            if (reason.type === "picks")
              assert.ok(
                others.some(y => y.noun === b && y.second?.name === a),
                at + art,
              );
            if (reason.type === "bold")
              assert.ok(
                others.some(y => y.name === b),
                at + art,
              );
            if (["calm", "smart", "dressy", "sporty"].includes(reason.type))
              assert.ok(
                others.some(y => y.noun === a),
                at + art,
              );
            if (["accent", "fresh", "bold"].includes(reason.type))
              assert.ok(!others.some(y => y.name === a), at + " is there already: " + art);
            if (reason.type === "easy") assert.ok(x.quiet, at + art);
            if (reason.type === "warm") assert.ok(!["hot", "mild"].includes(weather), at + art);
            for (const w of reason.words) assert.ok(FA[w], "no Persian for " + w);
            for (const l of ["en", "fa"]) {
              X.setL(l);
              const text = X.reason(reason);
              assert.ok(!/[{}]|undefined/.test(text), text);
              if (l === "fa") assert.ok(!/[a-z]/i.test(text), text);
            }
            X.setL("en");
          }
        }
        slow = Math.max(slow, performance.now() - t0);
        const done = X.finish(who, list, items);
        assert.deepEqual([...X.missing(done, items)], [], at + " still missing");
        assert.ok(X.covers(done, "legs") && done.some(x => ["top", "sweater", "outer"].includes(SLOT[x.key])), at);
        assert.equal(
          X.tooWarm(
            done.filter(x => !list.includes(x)),
            items,
            hours,
          ).length,
          0,
          at + " finished too warm",
        );
      }
for (const x of [...Object.values(X.REASONS), ...Object.values(X.NOUN), ...Object.values(X.NOUN_OF)])
  assert.ok(FA[x], "no Persian for " + x);
assert.deepEqual(
  [
    "F2F1EE",
    "C4A878",
    "1B1C1E",
    "2C3A62",
    "4F6FA4",
    "C23C38",
    "E8702C",
    "F2C534",
    "5E9A5C",
    "E4A8B4",
    "7E3FA0",
    "6E4428",
  ].map(x => X.colorName(X.lch(x))),
  ["white", "yellow", "black", "navy", "blue", "red", "orange", "yellow", "green", "pink", "purple", "brown"].map(
    (x, i) => (i === 1 ? "beige" : x),
  ),
);
console.log("tips: all right,", count, "tips,", JSON.stringify(types));
