// Writes the cities that people can pick in Explore: public/cities.json and public/cities-fa.json for the app, src/cities.js for the server.
// They come from GeoNames (https://www.geonames.org/, CC BY 4.0). Put cities15000.txt and alternateNamesV2.txt from https://download.geonames.org/export/dump/ into a folder, then: node tools/cities.mjs <folder>
import fs from "fs";
import readline from "readline";
const LEAST = 30000, // people
  BESIDE = 20, // km. A place this close to a city of three times its size belongs to that city
  OUT = new Set(["PPLX", "PPLH", "PPLQ", "PPLW", "STLMT"]), // parts of a city, and places where nobody lives any more
  CAPITALS = new Set(["PPLC", "PPLA"]), // of a country, a province or a state: always cities of their own
  PUBLIC = new URL("../public/", import.meta.url),
  read = name => JSON.parse(fs.readFileSync(new URL(name, PUBLIC), "utf8")),
  // Put right by hand: what is no city ("wrong"), and names that nobody uses, or that are wrong in both lists.
  HAND = read("../tools/cities-names.json");

const far = (a, b) => {
  const east = ((b.lon - a.lon + 540) % 360) - 180;
  return 111.2 * Math.hypot(b.lat - a.lat, east * Math.cos((a.lat * Math.PI) / 180));
};
// What lies near a point, by squares of one degree.
const near = all => {
  const squares = new Map(),
    at = (lat, lon) => Math.floor(lat) + "," + (((Math.floor(lon) % 360) + 360) % 360);
  for (const x of all) squares.set(at(x.lat, x.lon), [...(squares.get(at(x.lat, x.lon)) ?? []), x]);
  return (p, km) => {
    const wide = Math.ceil(km / 111.2 / Math.max(0.1, Math.cos((p.lat * Math.PI) / 180))),
      found = [];
    for (let i = -1; i <= 1; i++)
      for (let j = -wide; j <= wide; j++)
        for (const x of squares.get(at(p.lat + i, p.lon + j)) ?? []) if (far(p, x) <= km) found.push(x);
    return found;
  };
};
const plain = s =>
  s
    .normalize("NFD")
    .replace(/[\p{M}'’‘ʻʿʼ`\s-]/gu, "")
    .toLowerCase();

// ENGLISH NAMES, without the marks of a transcription ("Bābol"), except where these letters are at home.
const MARKS = /[āīūēōḩḥţṭẕẓḑḍşṣ‘’ʻʿʼ]/i,
  LATIN = new Set("LV NZ TR RO AZ WS TO PF CK HI".split(" "));
const clean = (name, ascii, land) =>
  (!LATIN.has(land) && MARKS.test(name) ? ascii.replace(/[‘’ʻʿʼ`]/g, "'") : name).replace(/^'|'$/g, "").trim();

// PERSIAN NAMES, in Persian letters, without vowel marks and without what only tells places apart ("سان خوزه، کالیفرنیا").
const persian = (s, label) =>
  s
    .split(/[،٬,()]/)[0]
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ۀ|هٔ|ة/g, "ه")
    .replace(/[\u064b-\u0655\u0670\u0640\u200e\u200f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(شهر جدید|شهرستان|شهرک) /, "")
    .replace(/^شهر (?=.{3})/, a => (/^shahr/i.test(label) ? a : ""))
    .replace(/^بندر (?=.{3})/, a => (/^(bandar|port)/i.test(label) ? a : ""))
    .replace(
      /(?<=\S)[\s\u200c]*آباد(?=$|\s)/g,
      (a, at, all) => (/[ادذرزژو]/.test(all[at - 1]) ? "" : "\u200c") + "آباد",
    ); // "خرم‌آباد", but "نورآباد"
const letters = s =>
  s
    .replace(/[\s\u200c-]/g, "")
    .replace(/آ/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[ئء]/g, "ی");

async function make(folder) {
  const all = fs
      .readFileSync(folder + "/cities15000.txt", "utf8")
      .trim()
      .split("\n")
      .map(l => {
        const r = l.split("\t");
        return {
          id: +r[0],
          name: r[1],
          ascii: r[2],
          others: r[3].split(","),
          lat: +r[4],
          lon: +r[5],
          code: r[7],
          land: r[8],
          people: +r[14] || 0,
        };
      })
      .filter(x => !OUT.has(x.code) && !HAND.wrong[x.id]),
    around = near(all),
    largest = {};
  for (const x of all) if (!(largest[x.land]?.people >= x.people)) largest[x.land] = x;
  const belongs = x =>
    !CAPITALS.has(x.code) && around(x, BESIDE).some(y => y.land === x.land && y.people >= 3 * Math.max(x.people, 1));
  let list = all.filter(x => largest[x.land] === x || (x.people >= LEAST && !belongs(x)));
  // Some are there twice: close to each other, or a village far away that was given the number of people of the city of its name.
  const rank = x => ["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4"].indexOf(x.code) + 1 || 9,
    once = (list, name) => {
      const first = {};
      return new Set(
        [...list]
          .sort((a, b) => rank(a) - rank(b) || b.people - a.people || a.id - b.id)
          .filter(x => {
            const same = (first[x.land + plain(name(x))] ??= []);
            return !same.some(y => y.people === x.people || far(x, y) < 30) && same.push(x);
          }),
      );
    },
    single = once(list, x => x.ascii);
  list = list.filter(x => single.has(x));
  const byId = new Map(list.map(x => [x.id, Object.assign(x, { en: [], fa: [] })]));
  for await (const l of readline.createInterface({
    input: fs.createReadStream(folder + "/alternateNamesV2.txt"),
    crlfDelay: Infinity,
  })) {
    const [, id, lang, name, best, , slang, old] = l.split("\t");
    if ((lang === "en" || lang === "fa") && byId.has(+id) && !slang && !old)
      byId.get(+id)[lang][best ? "unshift" : "push"]({ name, best: !!best });
  }
  // The same city in the list of the search: people know it by that name already.
  const places = read("places.json"),
    fa = read("places-fa.json").cities,
    known = near(places.cities.map(([name, , , lat, lon, , , alt], i) => ({ name, lat, lon, alt: alt.split("|"), i }))),
    taken = new Set();
  for (const x of [...list].sort((a, b) => b.people - a.people)) {
    const own = new Set([x.name, x.ascii, ...x.others].map(plain)),
      same = known(x, 30)
        .filter(y => !taken.has(y.i))
        .map(y => ({ ...y, sure: own.has(plain(y.name)), far: far(x, y) }))
        .filter(y => y.sure || y.alt.some(a => a && own.has(plain(a))))
        .sort((a, b) => b.sure - a.sure || a.far - b.far)[0],
      name = clean(x.name, x.ascii, x.land),
      best = x.en.filter(y => y.best).map(y => y.name),
      like = a => a && best.some(b => plain(a) === plain(b));
    if (same) taken.add(same.i);
    x.label =
      HAND.en[x.id] ??
      (name === same?.name || like(name)
        ? name
        : like(same?.name)
          ? same.name
          : best[0]
            ? clean(best[0], best[0].normalize("NFD").replace(/\p{M}/gu, ""), x.land)
            : same?.sure
              ? same.name
              : name);
    const written = s => (/^[\u0600-\u06ff\u200c\s-]{2,}$/.test(persian(s, x.label)) ? [persian(s, x.label)] : []),
      given = x.fa.flatMap(y => written(y.name)),
      [old = ""] = same?.sure ? written(fa[same.i].split("|")[0]) : [],
      both = old ? given.filter(y => letters(y) === letters(old)) : [];
    x.persian = HAND.fa[x.id] ?? (both.find(y => y.includes("\u200c")) || old || given[0] || ""); // the half-space is missing in the list of the search
    Object.assign(x, { given, old });
  }
  const named = once(list, x => x.label);
  return list.filter(x => named.has(x)).sort((a, b) => (a.land < b.land ? -1 : a.land > b.land ? 1 : a.id - b.id));
}

const list = await make(process.argv[2]),
  lands = [...new Set(list.map(x => x.land))],
  per = f => Object.fromEntries(lands.map(l => [l, list.filter(x => x.land === l).map(f)])),
  lines = o =>
    "{\n" +
    Object.entries(o)
      .map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`)
      .join(",\n") +
    "\n}\n",
  round = v => +v.toFixed(2);
// One line for each country: number, name, where it is, and how many thousand people live there.
fs.writeFileSync(
  new URL("cities.json", PUBLIC),
  lines(per(x => [x.id, x.label, round(x.lat), round(x.lon), Math.max(1, Math.round(x.people / 1000))])),
);
fs.writeFileSync(
  new URL("cities-fa.json", PUBLIC),
  lines(Object.fromEntries(Object.entries(per(x => x.persian)).filter(([, v]) => v.some(Boolean)))),
);
fs.writeFileSync(
  new URL("../src/cities.js", import.meta.url),
  `// Made by tools/cities.mjs: the numbers of the cities that a look can be shown in, by country. Their names are in public/cities.json. From GeoNames (https://www.geonames.org/, CC BY 4.0).
const IDS = {
${Object.entries(per(x => x.id))
  .map(([k, v]) => `  ${k}: "${v.join(" ")}",`)
  .join("\n")}
};
export const LANDS = Object.keys(IDS);
let lands;
// The country of a city, or undefined when there is no such city.
export const landOf = id =>
  (lands ??= new Map(Object.entries(IDS).flatMap(([land, all]) => all.split(" ").map(x => [x, land])))).get(String(id));
`,
);
console.log(
  `${list.length} cities in ${lands.length} countries, ${list.filter(x => x.persian).length} with a Persian name`,
);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(list)); // everything, to look at the choices
