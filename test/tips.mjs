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
    "\nglobalThis.X = { S, FA, SETS, PEOPLE, WARDROBE, SLOT, KIND_OF, CLOTHES_OF, NAMES, REASONS, NOUN, NOUN_OF, choose, putOn, ownLook, covers, thing, pieceOf, shown, clearly, missing, tooWarm, kindsFor, tipsFor, finish, reason, harmony, looksFor, alike, THEMES, STYLES, colorName, lch, setL: x => (L = x) };",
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
              [a, b] = reason.words,
              { type } = reason,
              says = (ok, what = "not true") => assert.ok(ok, [at, what, art, type, a, b].join(" "));
            if (["same", "lighter", "deeper", "accent", "bold", "fresh"].includes(type)) says(x.name === a);
            if (["same", "lighter", "deeper"].includes(type))
              says(
                others.some(
                  y =>
                    y.noun === b && y.name === a && (type === "same" || y.color.l < x.color.l === (type === "lighter")),
                ),
              );
            if (type === "picks") says(others.some(y => y.noun === b && y.second?.name === a));
            if (type === "bold") says(others.some(y => y.name === b));
            if (["calm", "smart", "dreamy", "active", "fun", "outside"].includes(type))
              says(others.some(y => y.noun === a));
            if (["accent", "fresh", "bold"].includes(type)) says(!others.some(y => y.name === a), "is there already");
            if (type === "easy") says(x.quiet);
            if (["coat", "scarf", "woolhat"].includes(type)) says(!["hot", "mild"].includes(weather));
            if (["umbrella", "raincoat", "puddles"].includes(type)) says(weather === "rain");
            if (type === "sun") says(weather === "hot");
            for (const w of reason.words) assert.ok(FA[w], "no Persian for " + w);
            for (const l of ["en", "fa"]) {
              X.setL(l);
              const text = X.reason(reason, art);
              assert.ok(!/[{}]|undefined/.test(text), text);
              if (l === "fa") assert.ok(!/[a-z]/i.test(text), text);
            }
            X.setL("en");
          }
        }
        slow = Math.max(slow, performance.now() - t0);
        const done = X.finish(who, list, items, weather);
        assert.ok(
          weather !== "cold" || !done.some(x => x.key === "shoes" && !list.includes(x)),
          at + " finishes with shoes in the frost",
        );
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
// The whole looks: three at once, three times in a row, each really what its name says and complete for the weather.
const themes = {};
let looks = 0,
  short = 0,
  slowest = 0;
for (const wardrobe in SETS)
  for (const who in PEOPLE)
    for (const weather in DAYS) {
      S.mine = { wardrobe };
      const hours = DAYS[weather],
        items = X.choose(hours).map(([key]) => ({ key })),
        past = [],
        used = [],
        at = [wardrobe, who, weather].join(" ");
      for (let round = 0; round < 3; round++) {
        const t0 = performance.now(),
          three = X.looksFor({ who, weather, items, hours }, past, used);
        slowest = Math.max(slowest, performance.now() - t0);
        assert.ok(three.length === 3 || round > 0, `${at}: ${three.length} looks in round ${round}`);
        if (three.length < 3) short++;
        for (const [i, x] of three.entries())
          assert.ok(!three.slice(i + 1).some(y => X.alike(x.list, y.list)), at + " twice the same: " + x.theme);
        for (const x of three) {
          looks++;
          themes[x.theme] = (themes[x.theme] ?? 0) + 1;
          past.push(x.theme);
          used.push(...x.list.map(y => y.art));
          assert.ok(X.THEMES[x.theme].is(X.clearly(x.list)), at + " is not " + x.theme);
          assert.deepEqual([...X.missing(x.list, items)], [], at + " " + x.theme);
          assert.equal(X.tooWarm(x.list, items, hours).length, 0, at + " too warm");
          assert.equal(new Set(x.list.map(y => SLOT[y.key])).size, x.list.length, at + " two for one place");
          assert.ok(X.covers(x.list, "legs"), at);
          if (wardrobe === "children")
            for (const y of x.list)
              assert.ok(CLOTHES_OF[y.art]?.who === who || WARDROBE[y.key].children.includes(y.art), at);
        }
      }
    }
const texts = Object.values(X.THEMES).flatMap(x => [...x.name, ...x.line]);
for (const x of [...texts, ...Object.values(X.REASONS).flat()]) assert.ok(FA[x], "no Persian for " + x);
for (const x in KIND_OF) if (!["tunic", "headscarf"].includes(KIND_OF[x])) assert.ok(X.STYLES[x], "no style for " + x);
for (const x in X.STYLES) assert.ok(KIND_OF[x], "no such design: " + x);
for (const x of [...Object.values(X.NOUN), ...Object.values(X.NOUN_OF)]) assert.ok(FA[x], "no Persian for " + x);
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
console.log(
  "looks: all right,",
  looks,
  "looks, " + short + " times fewer than three, slowest",
  Math.round(slowest),
  "ms,",
  JSON.stringify(themes),
);
