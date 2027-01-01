// Posts, Explore, following, reports and the owner's page, on a running copy with its local database: node test/social.mjs [address]. It makes five accounts and deletes them at the end.
import { DESIGNS, SLOT, THEMES, themeFor, themeOf } from "../src/known.js";
import { execFileSync } from "child_process";
import fs from "fs";
const BASE = process.argv[2] ?? "http://localhost:8787",
  K = "a".repeat(64),
  T = Date.now().toString(36);
let bad = 0,
  n = 0;
const is = (what, got, want) => {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    bad++;
    console.log("FAIL", what, "got", JSON.stringify(got), "want", JSON.stringify(want));
  }
};
const seen = []; // every answer, to look for what must never be public
const call = async (method, path, data, cookie, raw) => {
  const form = data instanceof FormData,
    r = await fetch(BASE + "/api/" + path, {
      method,
      headers: {
        ...(data && !form ? { "content-type": "application/json" } : {}),
        origin: BASE,
        ...(cookie ? { cookie } : {}),
      },
      body: form ? data : data ? JSON.stringify(data) : undefined,
    });
  if (raw) return { s: r.status, h: r.headers, b: new Uint8Array(await r.arrayBuffer()) };
  const text = await r.text();
  if (/^(looks|people|blocked)/.test(path)) seen.push(text);
  let d = null;
  try {
    d = JSON.parse(text);
  } catch {}
  return { s: r.status, d, c: r.headers.get("set-cookie") };
};
// The local database, for what takes a day.
const sql = q =>
  execFileSync("node_modules/.bin/wrangler", ["d1", "execute", "what-to-wear", "--local", "--command", q], {
    stdio: "pipe",
  });

const people = {};
await Promise.all(
  ["owner", "ann", "ben", "cat", "dan"].map(async who => {
    const email = who === "owner" ? "owner@example.com" : `${who}-${T}@example.com`;
    let r = await call("POST", "signup", { name: "Secret " + who, email, key: K });
    if (r.s === 409) r = await call("POST", "login", { email, key: K });
    people[who] = r.c.split(";")[0];
  }),
);
const { owner, ann, ben, cat, dan } = people,
  name = { ann: "ann_" + T, ben: "Ben_" + T, cat: "cat_" + T, dan: "dan_" + T },
  day = new Date().toISOString().slice(0, 10),
  LOOK = {
    day,
    who: "jam",
    worn: "sweater:cable|jeans:flared|shoes:sneakers",
    weather: "cool",
    occasion: "",
    pose: 1,
    sky: "partly-night",
  },
  send = (more, cookie, files = {}) => {
    const f = new FormData();
    f.append("look", JSON.stringify({ ...LOOK, ...more }));
    for (const [k, v] of Object.entries(files)) f.append(k, new Blob([v]));
    return call("POST", "looks", f, cookie);
  },
  ids = async (cookie, q = "") => (await call("GET", "looks" + q, null, cookie)).d.looks.map(x => x.by);

// A public name.
is("the check for people", (await call("GET", "public")).d, { open: true, key: null });
is("no account", (await call("PUT", "public", { name: "someone", old: true, rules: true })).s, 401);
is("post without a name", (await send({}, ann)).d, { error: "person" });
for (const x of ["ab", "x".repeat(21), "سارا", "a b c", "12345", "a@b.co", "<b>x</b>"])
  is("bad name " + x, (await call("PUT", "public", { name: x, old: true, rules: true }, ann)).s, 400);
for (const x of ["Admin", "w3ar", "f_u_c_k"])
  is("kept name " + x, (await call("PUT", "public", { name: x, old: true, rules: true }, ann)).s, 409);
is("too young", (await call("PUT", "public", { name: name.ann, old: false, rules: true }, ann)).d, { error: "rules" });
is("no rules", (await call("PUT", "public", { name: name.ann, old: true }, ann)).s, 400);
is("a name", (await call("PUT", "public", { name: name.ann, old: true, rules: true }, ann)).d, {
  person: { name: name.ann, stopped: false, photos: true },
});
is(
  "the same name, large",
  (await call("PUT", "public", { name: name.ann.toUpperCase(), old: true, rules: true }, ben)).s,
  409,
);
for (const [w, c] of [
  ["ben", ben],
  ["cat", cat],
  ["dan", dan],
])
  is("name " + w, (await call("PUT", "public", { name: name[w], old: true, rules: true }, c)).s, 200);
is("in the account", (await call("GET", "me", null, ann)).d.person.name, name.ann);
is("not an owner", (await call("GET", "me", null, ann)).d.owner, undefined);

// Posting.
is("no session", (await send({}, null)).s, 401);
for (const [what, x] of Object.entries({
  "unknown character": { who: "none" },
  "unknown design": { worn: "sweater:evil" },
  "a design for another place": { worn: "sweater:sneakers" },
  "two of one kind": { worn: "coat:wrap|jacket:tweed" },
  script: { worn: "sweater:<script>" },
  prototype: { worn: "constructor:cable" },
  empty: { worn: "" },
  "another weather": { weather: "lava" },
  "another pose": { pose: 7 },
  "pose as text": { pose: "1" },
  "another sky": { sky: "url(x)" },
  "a place that is not there": { sky: "park-night" },
  "next week": { day: new Date(Date.now() + 6e8).toISOString().slice(0, 10) },
  "someone's own clothes": {
    worn: "sweater:own-0123456789abcdef",
    cloth: { "own-0123456789abcdef": { box: [1, 1, 2, 2] } },
  },
  "no text": { worn: 5 },
}))
  is("refused: " + what, (await send(x, ann)).s, 400);
is("not a form", (await call("POST", "looks", LOOK, ann)).s, 400);
const one = await send({}, ann);
is("post", [one.s, one.d.by, one.d.worn, one.d.mine, one.d.likes], [201, name.ann, LOOK.worn, true, 0]);
is("everyone sees it", (await ids()).includes(name.ann), true);
for (const x of [
  { sky: "park", who: "silver" },
  { sky: "beach", who: "tall" },
  { sky: "room", who: "pony" },
  { sky: "street" },
])
  is("in front of a place: " + x.sky, [(await send(x, ann)).d.sky, (await ids()).includes(name.ann)], [x.sky, true]);
const again = await send({ pose: 2, worn: "tee:suntee|jeans:slim|sandals:loafers" }, ann);
is("another one takes its place", [again.s, again.d.pose, again.d.at === one.d.at], [201, 2, true]);
is("only one of each person", (await ids()).filter(x => x === name.ann).length, 1);
is("the first is gone", (await call("GET", "looks/" + one.d.id)).s, 404);
is(
  "filters",
  [
    (await ids(null, "?weather=cool")).includes(name.ann),
    (await ids(null, "?weather=hot")).includes(name.ann),
    (await ids(null, "?occasion=work")).includes(name.ann),
    (await call("GET", "looks?weather=x")).s,
    (await call("GET", "looks?of=following")).s,
  ],
  [true, false, false, 400, 401],
);
const A = again.d.id;

// Likes and following.
is("like without an account", (await call("PUT", `looks/${A}/like`)).s, 401);
is("like", (await call("PUT", `looks/${A}/like`, null, ben)).d, { likes: 1, liked: true });
is("like twice", (await call("PUT", `looks/${A}/like`, null, ben)).d.likes, 1);
is("another like", (await call("PUT", `looks/${A}/like`, null, cat)).d.likes, 2);
is("no longer", (await call("DELETE", `looks/${A}/like`, null, cat)).d.likes, 1);
is(
  "mine or not",
  [(await call("GET", "looks/" + A, null, ben)).d.liked, (await call("GET", "looks/" + A)).d.liked],
  [true, false],
);
is("follow", (await call("PUT", `people/${name.ann}/follow`, null, ben)).d, { following: true });
is("follow oneself", (await call("PUT", `people/${name.ann}/follow`, null, ann)).s, 400);
is("follow nobody", (await call("PUT", `people/nobody_${T}/follow`, null, ann)).s, 404);
is("only whom I follow", [await ids(ben, "?of=following"), await ids(cat, "?of=following")], [[name.ann], []]);
const page = (await call("GET", "people/" + name.ann.toUpperCase(), null, ben)).d;
is("a person", [page.name, page.followers, page.following, page.me, page.look.id], [name.ann, 1, true, false, A]);

// Blocking works both ways.
is("block", (await call("PUT", `people/${name.ben}/block`, null, ann)).s, 200);
is(
  "neither sees the other",
  [(await ids(ben)).includes(name.ann), (await call("GET", "looks/" + A, null, ben)).s],
  [false, 404],
);
is("not even the page", (await call("GET", "people/" + name.ann, null, ben)).s, 404);
is("who blocked can take it back", (await call("GET", "people/" + name.ben, null, ann)).d.blocked, true);
is("following is over", (await call("PUT", `people/${name.ann}/follow`, null, ben)).s, 404);
is("the list", (await call("GET", "blocked", null, ann)).d.names, [name.ben]);
is("unblock", (await call("DELETE", `people/${name.ben}/block`, null, ann)).s, 200);
is("seen again", (await ids(ben)).includes(name.ann), true);

// Clothes from a photo. The pictures only have to look like pictures here.
const run = [...crypto.getRandomValues(new Uint8Array(8))], // other pictures in each run: what the owner allowed once stays allowed
  png = (n, x = 0) => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, x, ...run, ...new Array(n - 8).fill(7)]),
  side = {
    ...Object.fromEntries(["nl", "shoulder", "outer", "inner", "pit", "hem"].map(k => [k, [1, 2]])),
    out: new Array(11).fill(1),
    wide: 5,
  },
  points = {
    cut: "sweater",
    left: side,
    right: side,
    neck: [1, 2],
    pointed: false,
    mid: [200, 20, 30],
    places: [],
    tall: 1,
    same: false,
    collar: 1,
    band: 1,
    bold: 1,
    edge: 0,
  },
  hang = async cookie => {
    const f = new FormData();
    f.append("picture", new Blob([png(50)]));
    f.append("front", new Blob([png(60)]));
    f.append("points", JSON.stringify({ front: points }));
    return (await call("PUT", "clothes?wardrobe=women&kind=sweater&name=Secret+sweater", f, cookie)).d.id;
  },
  art = await hang(dan),
  withOwn = (art, cookie, x = 0, more = {}) =>
    send({ worn: `sweater:${art}|jeans:flared`, cloth: { [art]: [200, 200, 400, 500] }, ...more }, cookie, {
      [art + ".small"]: png(90, x),
      [art + ".pic"]: png(100, x),
      [art + ".deep"]: png(110, x),
    });
is(
  "own clothes without pictures",
  (await send({ worn: `sweater:${art}`, cloth: { [art]: [1, 1, 2, 2] } }, dan)).s,
  400,
);
is("someone else's clothes", (await withOwn(art, cat)).s, 400);
is("a box outside", (await withOwn(art, dan, 0, { cloth: { [art]: [0, 0, 900, 10] } })).s, 400);
const own = await withOwn(art, dan),
  D = own.d.id,
  pic = (cookie, part = "pic", id = D) => call("GET", `looks/${id}/${art}/${part}`, null, cookie, true);
is("a look with own clothes", [own.s, own.d.cloth[art]], [201, { color: "C8141E", pattern: 0, seen: true }]);
const got = await pic();
is(
  "everyone sees them at once",
  [got.s, got.h.get("content-type"), got.h.get("x-box"), got.b.length, (await pic(null, "small")).b.length],
  [200, "image/png", "[200,200,400,500]", 109, 99],
);
is("the photo itself stays private", (await call("GET", `clothes/${art}/front`, null, cat, true)).s, 404);

// One report hides them, three hide a look.
is("a report without an account", (await call("POST", `looks/${D}/report`, { why: "picture" })).s, 401);
is("a report without a reason", (await call("POST", `looks/${D}/report`, { why: "bored" }, cat)).s, 400);
is("of oneself", (await call("POST", `looks/${D}/report`, { why: "picture" }, dan)).s, 400);
is("report", (await call("POST", `looks/${D}/report`, { why: "picture" }, cat)).s, 201);
is(
  "the clothes are hidden, the look is there",
  [(await pic()).s, (await call("GET", "looks/" + D)).d.cloth[art].seen, (await pic(dan)).s],
  [404, false, 200],
);
is("who reported it does not see it", (await ids(cat)).includes(name.dan), false);
await call("POST", `looks/${D}/report`, { why: "other" }, cat);
await call("POST", `looks/${D}/report`, { why: "other" }, ann);
is("the same person counts once", (await ids()).includes(name.dan), true);
await call("POST", `looks/${D}/report`, { why: "other" }, ben);
is("three hide it", [(await ids()).includes(name.dan), (await call("GET", "looks/" + D)).s], [false, 404]);
is("no other look meanwhile", (await send({}, dan)).d, { error: "checking" });

// The owner's page.
is("nobody else", [(await call("GET", "desk", null, ann)).s, (await call("GET", "desk")).s], [404, 404]);
is("nor its buttons", (await call("POST", "desk", { do: "fine", id: D }, dan)).s, 404);
is("the owner", (await call("GET", "me", null, owner)).d.owner, true);
let desk = (await call("GET", "desk", null, owner)).d;
const r = desk.reported.find(x => x.id === D);
is(
  "reported",
  [r.by, r.why.sort(), r.state, r.cloth[art].seen],
  [name.dan, ["other", "other", "picture"], "hidden", true],
);
is("the owner sees the clothes", (await pic(owner)).s, 200);
is("fine", (await call("POST", "desk", { do: "fine", id: D }, owner)).s, 200);
is("it is back", [(await ids()).includes(name.dan), (await pic()).s], [true, 200]);
is(
  "done",
  (await call("GET", "desk", null, owner)).d.reported.some(x => x.id === D),
  false,
);
const D2 = (await withOwn(art, dan)).d;
is(
  "the same pictures were looked at",
  (await call("GET", "desk", null, owner)).d.pieces.some(x => x.id === D2.id),
  false,
);
const D3 = (await withOwn(art, dan, 1)).d;
is(
  "other pictures are new",
  (await call("GET", "desk", null, owner)).d.pieces.some(x => x.id === D3.id),
  true,
);
is("a button that is not there", (await call("POST", "desk", { do: "constructor" }, owner)).s, 400);
// Only after the owner's OK.
await call("POST", "desk", { do: "first", on: true }, owner);
is(
  "first an OK",
  [(await pic(null, "pic", D3.id)).s, (await call("GET", "looks/" + D3.id)).d.cloth[art].seen],
  [404, false],
);
await call("POST", "desk", { do: "first", on: false }, owner);
is("right away", (await pic(null, "pic", D3.id)).s, 200);
// Removed clothes.
await call("POST", "desk", { do: "clothes", id: D3.id }, owner);
is("removed", [(await pic(null, "pic", D3.id)).s, (await ids()).includes(name.dan)], [404, true]);
const D4 = (await withOwn(art, dan, 2)).d;
is("for good", (await call("GET", "looks/" + D4.id)).d.cloth[art].seen, false);
const art2 = await hang(dan),
  D5 = (await withOwn(art2, dan, 3)).d;
await call("POST", "desk", { do: "clothes", id: D5.id }, owner);
is("no more photos after two", (await withOwn(await hang(dan), dan, 4)).d, { error: "photos" });
is("the app knows", (await call("GET", "me", null, dan)).d.person.photos, false);
is("other looks still work", (await send({}, dan)).s, 201);
// Stopped.
await call("POST", "desk", { do: "stop", name: name.dan }, owner);
is(
  "stopped",
  [(await ids()).includes(name.dan), (await send({}, dan)).d.error, (await call("GET", "people/" + name.dan)).s],
  [false, "stopped", 404],
);
is("in the list", (await call("GET", "desk", null, owner)).d.stopped.includes(name.dan), true);
await call("POST", "desk", { do: "free", name: name.dan }, owner);
is("free again", (await ids()).includes(name.dan), true);

// Renaming: the first change is free, then every 30 days.
is("rename", (await call("PUT", "public", { name: name.cat + "x" }, cat)).d.person?.name, name.cat + "x");
is("again too soon", (await call("PUT", "public", { name: name.cat + "y" }, cat)).d, { error: "renamed" });

// The theme of the day. The server works it out itself.
const theme = themeOf(day),
  any = slot => {
    const kind = Object.keys(SLOT).find(k => SLOT[k] === slot),
      all = [...DESIGNS[slot]];
    return kind + ":" + all[Math.floor(Math.random() * all.length)];
  };
let good = "",
  poor = "";
while (!good || !poor) {
  const worn = [any("sweater"), any("legs"), any("feet"), any("hat")].slice(Math.random() * 2).join("|");
  if (themeFor(day, worn)) good = worn;
  else poor = worn;
}
const fit = (await send({ worn: good }, ann)).d,
  inTheme = async t => (await ids(null, "?theme=" + t)).includes(name.ann);
is("a look for the theme", [fit.theme, await inTheme(theme)], [theme, true]);
is("not for another theme", await inTheme(THEMES.find(t => t !== theme)), false);
is("a theme that is not there", (await call("GET", "looks?theme=constructor")).s, 400);
const poorLook = (await send({ worn: poor, theme }, ann)).d;
is("a false theme does not help", [poorLook.theme, await inTheme(theme)], ["", false]);

// Keeping looks.
const keptBy = async c => (await call("GET", "looks/kept", null, c)).d.looks,
  P = poorLook.id;
is("keep without an account", (await call("PUT", `looks/${P}/keep`)).s, 401);
is("the kept ones without an account", (await call("GET", "looks/kept")).s, 401);
is("one's own", (await call("PUT", `looks/${P}/keep`, null, ann)).d, { error: "own" });
is("one that is not there", (await call("PUT", "looks/0123456789abcdef/keep", null, ben)).s, 404);
is("keep", (await call("PUT", `looks/${P}/keep`, null, ben)).d, { kept: true });
is("twice is once", (await call("PUT", `looks/${P}/keep`, null, ben)).s, 200);
is(
  "it is there, with its name",
  (await keptBy(ben)).filter(x => x.id === P).map(x => [x.by, x.kept, x.past]),
  [[name.ann, true, undefined]],
);
is("without a public name too", (await call("PUT", `looks/${P}/keep`, null, owner)).s, 200);
is(
  "only for oneself",
  [
    (await keptBy(cat)).length,
    (await call("GET", "looks/" + P, null, cat)).d.kept,
    (await call("GET", "looks/" + P)).d.kept,
  ],
  [0, false, false],
);
await call("PUT", `people/${name.ben}/block`, null, ann);
is("not when blocked", (await keptBy(ben)).length, 0);
await call("DELETE", `people/${name.ben}/block`, null, ann);
is("let go", (await call("DELETE", `looks/${P}/keep`, null, owner)).d, { kept: false });
is(
  "it is gone",
  (await keptBy(owner)).some(x => x.id === P),
  false,
);
// Clothes from a photo, after a day
await call("POST", "desk", { do: "free", name: name.dan }, owner);
const art3 = await hang(dan),
  D6 = (await withOwn(art3, dan, 6)).d.id;
await call("PUT", `looks/${D6}/keep`, null, cat);
is("with the clothes from the photo", (await keptBy(cat))[0].cloth[art3].seen, true);
sql(`UPDATE posts SET until = until - 90000000, created_at = created_at - 90000000 WHERE id = '${D6}'`);
is("after a day only the look", (await keptBy(cat))[0], {
  id: D6,
  who: "jam",
  worn: `sweater:${art3}|jeans:flared`,
  weather: "cool",
  occasion: "",
  pose: 1,
  sky: "partly-night",
  kept: true,
  mine: false,
  past: true,
  cloth: { [art3]: { color: "C8141E", pattern: 0, seen: false } },
});
is("its picture stays private", (await call("GET", `looks/${D6}/${art3}/pic`, null, cat, true)).s, 404);
is("nobody else can keep it now", (await call("PUT", `looks/${D6}/keep`, null, ben)).s, 404);
await call("POST", "desk", { do: "remove", id: D6 }, owner);
is("removed by the owner", (await keptBy(cat)).length, 0);
await call("DELETE", "looks/" + P, null, ann);
is("deleted by its poster", (await keptBy(ben)).length, 0);
// At most 100
sql(
  `INSERT INTO kept (user_id, post_id, at) SELECT (SELECT user_id FROM people WHERE name = '${name.ben}'), id, 1 FROM (WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 100) SELECT '${T}x' || i AS id FROM n)`.replace(
    "INSERT INTO kept",
    `INSERT INTO posts (id, user_id, day, who, worn, weather, sky, created_at, until) WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 100) SELECT '${T}x' || i, (SELECT user_id FROM people WHERE name = '${name.cat}x'), 'd' || i, 'jam', 'sweater:cable', 'cool', 'clear', 1, 1 FROM n; INSERT INTO kept`,
  ),
);
const more = (await send({}, ann)).d.id;
is("not more than 100", (await call("PUT", `looks/${more}/keep`, null, ben)).d, { error: "full" });
is("all of them come", (await keptBy(ben)).length, 100);
sql(`DELETE FROM kept WHERE post_id LIKE '${T}x%'; DELETE FROM posts WHERE id LIKE '${T}x%'`);
await call("PUT", `looks/${more}/keep`, null, ben);

// The city. Three made-up people with a look in Kathmandu are there already, and nobody else in Nepal.
const nepal = JSON.parse(fs.readFileSync(new URL("../public/cities.json", import.meta.url), "utf8")).NP,
  [HERE, THERE] = ["Kathmandu", "Pokhara"].map(x => String(nepal.find(y => y[1] === x)[0])),
  inCity = async (city, cookie, q = "") => {
    const r = (await call("GET", `looks?of=city&city=${city}${q}`, null, cookie)).d;
    return [r.near, r.looks.map(x => x.by).sort(), r.next];
  },
  made = [1, 2, 3].map(i => `m${i}_${T}`),
  CAT = name.cat + "x", // the new name from above
  put = (city, cookie) => call("PUT", "city", { city }, cookie);
sql(
  made
    .map(
      x =>
        `INSERT INTO users (id, email, salt, hash, recovery, created_at) VALUES ('${x}', '${x}@example.com', '', '', '', 1); INSERT INTO people (user_id, name, lower, joined_at, renamed_at) VALUES ('${x}', '${x}', '${x}', 1, 1); INSERT INTO posts (id, user_id, day, who, worn, weather, sky, created_at, until, city, land) VALUES ('${x}', '${x}', '${day}', 'jam', 'sweater:cable', 'hot', 'clear', ${Date.now()}, ${Date.now() + 864e5}, ${HERE}, 'NP')`,
    )
    .join("; "),
);
for (const x of ["", "1", "ZZ", "np", HERE + "x", "constructor"]) {
  is("no such city: " + x, (await call("GET", "looks?of=city&city=" + x)).d, { error: "city" });
  if (x) is("no such city to show it in: " + x, (await put(x, ann)).d, { error: "city" });
  if (x) is("no such city to post in: " + x, (await send({ city: x }, ann)).d, { error: "city" });
}
is("the city as a number", (await send({ city: +HERE }, ann)).d, { error: "city" });
is("a look in a city needs an account", (await put(HERE)).s, 401);
is("and a public name", (await put(HERE, owner)).d, { error: "person" });
is("three people are too few", await inCity(HERE), ["none", [], null]);
const C4 = (await send({ city: HERE }, ann)).d;
is(
  "only its owner hears the city",
  [C4.city, (await call("GET", "looks/" + C4.id, null, ben)).d.city],
  [HERE, undefined],
);
is(
  "four are too few",
  [await inCity(HERE), await inCity("NP", ann)],
  [
    ["none", [], null],
    ["none", [], null],
  ],
);
is(
  "whether one's own look is among them",
  (await Promise.all([ann, ben, null].map(c => call("GET", "looks?of=city&city=" + THERE, null, c)))).map(
    x => x.d.mine,
  ),
  [true, false, false],
);
await send({ city: THERE }, ben);
const four = [...made, name.ann].sort(),
  five = [...four, name.ben].sort();
is(
  "five in the country",
  await Promise.all([HERE, THERE, "NP"].map(x => inCity(x))),
  Array(3).fill(["land", five, null]),
);
await send({ city: HERE }, cat);
const there = [...four, CAT].sort();
is(
  "five in the city, for everyone",
  [await inCity(HERE), await inCity(HERE, cat)],
  Array(2).fill(["city", there, null]),
);
is("the other city still shows the country", (await inCity(THERE, ben))[0], "land");
is(
  "in the city by weather",
  [(await inCity(HERE, null, "&weather=hot"))[1], (await inCity(HERE, null, "&weather=rain"))[1]],
  [made, []],
);
await call("PUT", `people/${name.ann}/block`, null, cat);
is(
  "without those one has blocked",
  [(await inCity(HERE, cat))[0], (await inCity(HERE, cat))[1].includes(name.ann)],
  ["land", false],
);
await call("DELETE", `people/${name.ann}/block`, null, cat);
for (const [what, off, on] of [
  ["hidden", "state = 'hidden'", "state = 'open'"],
  ["removed", "state = 'removed'", "state = 'open'"],
  ["of yesterday", "until = until - 90000000", "until = until + 90000000"],
]) {
  sql(`UPDATE posts SET ${off} WHERE id = '${made[0]}'`);
  const r = await inCity(HERE);
  is("a look does not count when it is " + what, [r[0], r[1].includes(made[0])], ["land", false]);
  sql(`UPDATE posts SET ${on} WHERE id = '${made[0]}'`);
}
is(
  "taken out",
  [(await put("", ann)).d, await inCity(HERE)],
  [
    { looks: 1 },
    [
      "land",
      five
        .filter(x => x !== name.ann)
        .concat(CAT)
        .sort(),
      null,
    ],
  ],
);
is("still there for everyone", (await ids()).includes(name.ann), true);
is("nothing to take out any more", (await put("", ann)).d, { looks: 0 });
is("put in again", [(await put(HERE, ann)).d, (await inCity(HERE))[0]], [{ looks: 1 }, "city"]);
is(
  "moved",
  [(await put(THERE, ann)).d, (await inCity(HERE))[0], (await call("GET", "looks/mine", null, ann)).d.looks[0].city],
  [{ looks: 1 }, "land", THERE],
);
is(
  "in the whole country only",
  [(await put("NP", ann)).d, (await call("GET", "looks/mine", null, ann)).d.looks[0].city],
  [{ looks: 1 }, "NP"],
);
await send({ city: HERE }, ann);
is("a new look without it", [(await send({}, ann)).d.city, (await inCity(HERE))[0]], [null, "land"]);
sql(
  `UPDATE posts SET state = 'removed', city = NULL, land = NULL WHERE user_id = (SELECT user_id FROM people WHERE name = '${name.ben}')`,
);
is("a removed look gets no city", [(await put(THERE, ben)).d, (await put("", ben)).d], [{ looks: 0 }, { looks: 0 }]);
sql(
  `UPDATE posts SET state = 'open', city = ${THERE}, land = 'NP' WHERE user_id = (SELECT user_id FROM people WHERE name = '${name.ben}') AND until > ${Date.now()}`,
);
is("nothing to show", [(await put(HERE, dan)).d, (await put("", dan)).d], [{ looks: 0 }, { looks: 0 }]);
await send({ city: HERE }, ann);
sql(`UPDATE posts SET day = '2020-01-02' WHERE user_id = (SELECT user_id FROM people WHERE name = '${CAT}')`);
await send({ city: THERE }, cat);
is(
  "only the newest look is in a city",
  (await call("GET", "looks/mine", null, cat)).d.looks.slice(0, 2).map(x => x.city),
  [THERE, null],
);
// The page of a person, a link, a kept look and the list of everyone never say it.
await call("PUT", `looks/${made[1]}/keep`, null, ben);
await Promise.all([
  call("GET", "people/" + name.ann, null, ben),
  call("GET", "looks/kept", null, ben),
  call("GET", "looks"),
  call("GET", "looks/" + made[1]),
]);
const walk = (x, told = []) => {
  if (x && typeof x === "object") {
    if (("city" in x || "land" in x) && !x.mine) told.push(x);
    Object.values(x).forEach(y => walk(y, told));
  }
  return told;
};
is(
  "nobody else's city is in any answer",
  seen.flatMap(x => walk(JSON.parse(x))),
  [],
);
// After a day the city is emptied.
sql(`UPDATE posts SET until = ${Date.now() - 1000} WHERE id = '${made[2]}'`);
await send({ city: HERE }, ann);
await new Promise(r => setTimeout(r, 500));
is(
  "the city went",
  /"n": 0/.test(sql(`SELECT COUNT(*) AS n FROM posts WHERE land IS NOT NULL AND until < ${Date.now()}`).toString()),
  true,
);
sql(
  made
    .map(
      x =>
        `DELETE FROM kept WHERE post_id = '${x}'; DELETE FROM posts WHERE id = '${x}'; DELETE FROM people WHERE user_id = '${x}'; DELETE FROM users WHERE id = '${x}'`,
    )
    .join("; "),
);
await Promise.all(
  [ben, cat].map(async c =>
    call("DELETE", "looks/" + (await call("GET", "looks/mine", null, c)).d.looks[0].id, null, c),
  ),
);
const A3 = (await call("GET", "looks/mine", null, ann)).d.looks[0].id;

// After a day.
const B = (await send({}, ben)).d.id;
sql(
  `UPDATE posts SET created_at = created_at - 90000000, until = until - 90000000, day = '2020-01-01' WHERE id IN ('${B}', '${A}', '${A3}'); UPDATE post_clothes SET at = at - 90000000`,
);
is(
  "gone after a day",
  [(await ids()).includes(name.ben), (await call("GET", "looks/" + B, null, ann)).s],
  [false, 404],
);
is("nobody can like it", (await call("PUT", `looks/${B}/like`, null, ann)).s, 404);
is(
  "but it stays with its owner",
  (await call("GET", "looks/mine", null, ben)).d.looks.map(x => x.id),
  [B],
);
const B2 = (await send({}, ben)).d.id;
is(
  "a new day, a new look",
  (await call("GET", "looks/mine", null, ben)).d.looks.map(x => x.id),
  [B2, B],
);
is("the pictures went", (await pic(dan, "pic", D5.id)).s, 404);
is("someone else cannot delete it", (await call("DELETE", "looks/" + B2, null, ann)).s, 404);
is("delete", (await call("DELETE", "looks/" + B2, null, ben)).s, 200);
is("deleted", (await ids()).includes(name.ben), false);

// What must never be in a public answer.
const all = seen.join("\n");
is(
  "no email, no name of an account, no name of clothes",
  [/@example/.test(all), /Secret/.test(all), /user_id/.test(all)],
  [false, false, false],
);
// Deleting the accounts leaves nothing.
for (const c of [ann, ben, cat, dan]) is("delete an account", (await call("DELETE", "me", { key: K }, c)).s, 200);
is("their names are gone", (await call("GET", "people/" + name.ann)).s, 404);
is(
  "their looks too",
  (await ids()).filter(x => Object.values(name).includes(x)),
  [],
);
const rest = sql(
  `SELECT ${["posts", "post_clothes", "likes", "follows", "blocks", "reports", "people", "kept"]
    .map(t => `(SELECT COUNT(*) FROM ${t} WHERE user_id NOT IN (SELECT id FROM users))`)
    .join(" + ")} AS rest`,
).toString();
is("nothing is left", /"rest": 0/.test(rest), true);
await call("DELETE", "me", { key: K }, owner);
console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`);
process.exit(bad ? 1 : 0);
