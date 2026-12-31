// The theme of the day: can every wardrobe do every theme in every weather, and do the app and the server decide alike?
import fs from "fs";
import vm from "vm";
import { SLOT, THEMES, themeFor, themeOf } from "../src/known.js";
const D = new URL("../public/", import.meta.url),
  c = vm.createContext({ navigator: { language: "en" }, Intl, AbortSignal, Date, Math, devicePixelRatio: 1 });
vm.runInContext(
  ["fa.js", "clothes.js", "outfit.js", "people.js", "boxes.js", "doll.js", "tips.js", "themes.js"]
    .map(f => fs.readFileSync(new URL(f, D), "utf8"))
    .join("\n") +
    "\nglobalThis.X = { WARDROBE, DOLL, DAILY, FA, PEOPLE, thing, themeOf, fitsTheme, piecesOf, ownLook, guests };",
  c,
);
const { WARDROBE, DOLL, DAILY, FA, PEOPLE, thing, fitsTheme, piecesOf, ownLook, guests } = c.X,
  bad = [],
  is = (ok, ...what) => ok || bad.push(what.join(" "));

// What people wear in each weather.
const WEAR = {
    cold: "coat jacket sweater longtee jeans boots shoes scarf woolhat",
    cool: "jacket sweater longtee tee jeans shoes boots scarf woolhat",
    mild: "sweater longtee tee jeans shorts shoes sunhat",
    hot: "longtee tee shorts jeans shoes sandals sunhat",
    rain: "raincoat sweater longtee jeans boots umbrella scarf woolhat",
  },
  pick = l => l[Math.floor(Math.random() * l.length)];
function possible(theme, set, weather) {
  const kinds = WEAR[weather].split(" "),
    slots = [...new Set(kinds.map(k => SLOT[k]))],
    by = Object.fromEntries(
      slots.map(s => [
        s,
        kinds.filter(k => SLOT[k] === s).flatMap(k => (WARDROBE[k][set] ?? []).filter(a => DOLL[a]).map(a => [k, a])),
      ]),
    );
  let ways = 0;
  for (let i = 0; i < 3000; i++) {
    const list = [];
    for (const s of slots)
      if (by[s].length && (["top", "legs", "feet"].includes(s) || Math.random() < 0.5))
        list.push(thing(...pick(by[s])));
    if (fitsTheme(theme, piecesOf(list))) ways++;
  }
  return ways / 3000;
}
const rare = [];
for (const theme of THEMES) {
  is(FA[DAILY[theme].text], theme, "has no Persian text");
  for (const set of ["women", "men", "children"])
    for (const weather in WEAR) {
      const n = possible(theme, set, weather);
      is(n > 0, theme, "cannot be done:", set, weather);
      if (n < 0.02) rare.push(`${theme} ${set} ${weather} ${(n * 100).toFixed(1)}%`);
    }
}
// The same theme for a date everywhere, each once before they start again.
const day = i => new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10),
  row = THEMES.map((_, i) => themeOf(day(i)));
is(new Set(row).size === THEMES.length, "a theme comes twice");
is(themeOf(day(THEMES.length)) === row[0], "they do not start again");
for (let i = 0; i < 400; i++) is(c.X.themeOf(day(i)) === themeOf(day(i)), "another theme in the app on", day(i));

// The app and the server.
let same = 0,
  yes = 0;
const alike = (list, d, own) => {
  const theme = themeOf(d),
    app = fitsTheme(theme, piecesOf(list)) ? theme : "",
    server = themeFor(d, list.map(x => x.key + ":" + x.art).join("|"), own);
  is(app === server, "not alike:", d, app, server, list.map(x => x.art).join());
  same++;
  if (app) yes++;
};
for (let i = 0; i < 6000; i++) {
  const list = [],
    own = {};
  for (const s of new Set(Object.values(SLOT))) {
    if (Math.random() < 0.4) continue;
    const kind = pick(Object.keys(SLOT).filter(k => SLOT[k] === s && WARDROBE[k])),
      art = kind && pick((WARDROBE[kind][pick(["women", "men", "children"])] ?? []).filter(a => DOLL[a]));
    if (art) list.push(thing(kind, art));
  }
  if (i % 3 === 0) {
    const id = "own-" + i,
      color = Math.floor(Math.random() * 2 ** 24)
        .toString(16)
        .padStart(6, "0")
        .toUpperCase();
    own[id] = { color, pattern: i % 2 };
    guests.set(id, { id, kind: "coat", name: "x", ...own[id] });
    list.splice(0, list.length, ...list.filter(x => SLOT[x.key] !== "outer"), { key: "coat", art: id });
  }
  if (list.length) alike(list, day(i), own);
}
for (const who in PEOPLE)
  for (const weather in WEAR) for (let i = 0; i < THEMES.length; i++) alike(ownLook(who, weather), day(i));
if (rare.length) console.log("rare:", rare.join(", "));
if (bad.length) {
  console.log(bad.slice(0, 30).join("\n") + `\n${bad.length} wrong`);
  process.exit(1);
}
console.log(`themes: all right, ${THEMES.length} themes, ${same} looks decided alike, ${yes} of them fit`);
