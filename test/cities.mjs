// The cities that people can pick in Explore: node test/cities.mjs
import fs from "fs";
import vm from "vm";
import { LANDS, landOf } from "../src/cities.js";
const P = new URL("../public/", import.meta.url),
  read = f => fs.readFileSync(new URL(f, P), "utf8"),
  d = JSON.parse(read("cities.json")),
  fa = JSON.parse(read("cities-fa.json")),
  c = vm.createContext({ navigator: { language: "en" }, Intl, AbortSignal, Date, Math });
vm.runInContext(
  read("fa.js") +
    read("near.js") +
    "\nglobalThis.X = { citiesFrom, choicesNear, kmTo, landName, landOfPlace, speak: l => { L = l } };",
  c,
);
const { citiesFrom, choicesNear, kmTo, landName, landOfPlace, speak } = c.X;
let bad = 0;
const is = (what, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) return;
  bad++;
  console.log("FAIL", what, "got", JSON.stringify(got), "want", JSON.stringify(want));
};
speak("en");
const list = citiesFrom(d);

// App and server know the same cities.
is("countries", LANDS, Object.keys(d));
is(
  "a city that only one of them knows",
  list.filter(x => landOf(x.id) !== x.land).map(x => x.id),
  [],
);
is("numbers", new Set(list.map(x => x.id)).size, list.length);
for (const no of ["", "0", "IR", "112931 ", "abc", "1e3", undefined, null, {}])
  is("no city: " + no, landOf(no), undefined);
// Every country has a city, everything is where a place can be, and no name has signs that do not belong there.
is(
  "a country without a city",
  Object.entries(d).filter(([, v]) => !v.length),
  [],
);
is(
  "not on earth",
  list.filter(x => !(Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180 && x.people > 0)),
  [],
);
is(
  "odd names",
  list
    .filter(
      x => !x.name || x.name.length > 40 || /[<>&"|[\]{}0-9]/.test(x.name.replace(/^(6th|9|25|10th|15|2|4) /, "")),
    )
    .map(x => x.name),
  [],
);
for (const [land, names] of Object.entries(fa)) {
  is("as many Persian names: " + land, names.length, d[land].length);
  for (const x of names) if (x && !/^[\u0600-\u06ff\u200c\s./-]+$/.test(x)) is("Persian name", x, "");
}
is(
  "a city in Iran without a Persian name",
  d.IR.filter((x, i) => !fa.IR[i]).map(x => x[1]),
  [],
);
is(
  "the same city twice",
  Object.values(Object.groupBy(list, x => x.land + x.name))
    .filter(v => v.some((x, i) => v.slice(0, i).some(y => kmTo(x, y) < 30)))
    .map(v => v[0].name),
  [],
);

// Places where a guess easily goes wrong. What comes first, and the country.
const PLACES = {
  "Tehran, north": [35.8, 51.43, "Tehran", "IR"],
  "Shahr-e Rey": [35.58, 51.43, "Tehran", "IR"],
  Eslamshahr: [35.55, 51.23, "Eslamshahr", "IR"],
  Karaj: [35.83, 50.97, "Karaj", "IR"],
  Babol: [36.55, 52.68, "Babol", "IR"],
  Kish: [26.55, 53.98, "Kish", "IR"],
  Qeshm: [26.95, 56.27, "Bandar Abbas", "IR"],
  Yasuj: [30.67, 51.59, "Yasuj", "IR"],
  Najafabad: [32.63, 51.37, "Najafabad", "IR"],
  "Khomeyni Shahr": [32.7, 51.53, "Isfahan", "IR"],
  Herat: [34.35, 62.2, "Herat", "AF"],
  Dushanbe: [38.56, 68.78, "Dushanbe", "TJ"],
  Gaia: [41.13, -8.61, "Porto", "PT"],
  Aveiro: [40.64, -8.65, "Aveiro", "PT"],
  Faro: [37.02, -7.93, "Faro", "PT"],
  "a village in Alentejo": [37.9, -7.9, "Beja", "PT"],
  Kreuzberg: [52.5, 13.4, "Berlin", "DE"],
  Potsdam: [52.4, 13.06, "Potsdam", "DE"],
  Leverkusen: [51.03, 6.98, "Cologne", "DE"],
  Aachen: [50.78, 6.08, "Aachen", "DE"],
  Örebro: [59.27, 15.21, "Örebro", "SE"],
  Tromsø: [69.65, 18.96, "Tromsø", "NO"],
  Vaduz: [47.14, 9.52, "Vaduz", "LI"],
  Monaco: [43.73, 7.42, "Monaco", "MC"],
  Delft: [52.01, 4.36, "The Hague", "NL"],
  Croydon: [51.37, -0.1, "London", "GB"],
  Salford: [53.48, -2.29, "Manchester", "GB"],
  Kadıköy: [40.99, 29.03, "Istanbul", "TR"],
  "Saint-Denis": [48.94, 2.36, "Paris", "FR"],
  "Dubai Marina": [25.08, 55.14, "Dubai", "AE"],
  Brooklyn: [40.65, -73.95, "New York City", "US"],
  "Jersey City": [40.72, -74.05, "New York City", "US"],
  Oakland: [37.8, -122.27, "Oakland", "US"],
  Honolulu: [21.3, -157.85, "Honolulu", "US"],
  "North York": [43.76, -79.41, "Toronto", "CA"],
  "Richmond, near Vancouver": [49.17, -123.14, "Vancouver", "CA"],
  Islamabad: [33.7, 73.05, "Islamabad", "PK"],
  Suva: [-18.14, 178.44, "Suva", "FJ"],
};
for (const [name, [lat, lon, city, land]] of Object.entries(PLACES)) {
  const all = choicesNear(list, { lat, lon });
  is(name, [all[0].name, landOfPlace(list, { lat, lon })], [city, land]);
  is(
    name + ": at most five cities and the country",
    [all.filter(x => x.km >= 0).length <= 5, all.some(x => x.id === land)],
    [true, true],
  );
}
// At a border: the country that the location service names comes first, the other one can be picked too.
const kehl = choicesNear(list, { lat: 48.57, lon: 7.82, land: "DE" });
is(
  "Kehl",
  [kehl.slice(0, 2).map(x => x.name), kehl.slice(-2).map(x => x.id)],
  [
    ["Kehl", "Strasbourg"],
    ["DE", "FR"],
  ],
);
is(
  "Lörrach, known by name only",
  landOfPlace(list, { lat: 47.61, lon: 7.66, area: "Baden-Württemberg, Germany" }),
  "DE",
);
is("in Persian", landOfPlace(list, { lat: 47.61, lon: 7.66, area: "بادن-وورتمبرگ، آلمان" }), "DE");
is("a country that nobody knows", landOfPlace(list, { lat: 35.7, lon: 51.4, land: "ZZ", area: "Somewhere" }), "IR");
is(
  "a whole country, then its largest cities",
  choicesNear(list, { lat: 39.6, lon: -8, kind: "country", name: "Portugal", area: "" })
    .slice(0, 3)
    .map(x => x.name),
  ["Portugal", "Lisbon", "Porto"],
);
is(
  "few cities close by, so the circle is wider",
  [
    choicesNear(list, { lat: 68.23, lon: 14.56 }).map(x => x.name),
    choicesNear(list, { lat: 26.55, lon: 53.98 })
      .slice(0, 2)
      .map(x => x.name),
  ],
  [
    ["Bodø", "Norway"],
    ["Kish", "Bandar-e Lengeh"],
  ],
);
is(
  "far from every city",
  choicesNear(list, { lat: -23.7, lon: 133.88 }).map(x => x.id),
  ["AU"],
);
is(
  "names of countries",
  ["US", "NL", "IR", "AE", "HK", "DO", "IM"].map(x => landName(x)),
  [
    "the United States",
    "the Netherlands",
    "Iran",
    "the United Arab Emirates",
    "Hong Kong",
    "the Dominican Republic",
    "the Isle of Man",
  ],
);
speak("fa");
const persian = citiesFrom(d, fa),
  there = (lat, lon) => choicesNear(persian, { lat, lon }).map(x => x.name);
is(
  "Persian",
  [there(36.55, 52.68)[0], there(35.8, 51.43)[0], there(32.63, 51.37)[0], there(35.8, 51.43).at(-1), landName("US")],
  ["بابل", "تهران", "نجف‌آباد", "ایران", "آمریکا"],
);

// The search for places has its own list. A city must not have two Persian names in one app.
const inSearch = JSON.parse(read("places-fa.json")).cities,
  called = Object.groupBy(
    list.map((x, i) => ({ ...x, fa: persian[i].name })),
    x => x.name,
  );
is(
  "two Persian names",
  JSON.parse(read("places.json")).cities.flatMap(([name, , , lat, lon], i) => {
    const here = inSearch[i].split("|")[0],
      x = called[name]?.find(x => kmTo(x, { lat, lon }) < 12);
    return here && x && /[\u0600-\u06ff]/.test(x.fa) && x.fa !== here ? [[here, x.fa]] : [];
  }),
  [],
);

const start = performance.now();
for (let i = 0; i < 20; i++) choicesNear(persian, { lat: 35.7, lon: 51.4 });
const ms = (performance.now() - start) / 20;
if (ms > 60) is("slow, ms", ms, 0);
console.log(bad ? bad + " failed" : `all right: ${list.length} cities in ${LANDS.length} countries`);
process.exitCode = bad ? 1 : 0;
