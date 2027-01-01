// Checks the API of a running copy: node test/api.mjs [address]. It makes one account and deletes it at the end.
import { CAST } from "../src/known.js";
const BASE = process.argv[2] ?? "http://localhost:8787",
  mail = `test-${Date.now()}@example.com`,
  K = c => c.repeat(64);
let bad = 0,
  n = 0;
const call = async (method, path, data, cookie, more = {}) => {
  const r = await fetch(BASE + path, {
    method,
    headers: {
      ...(data ? { "content-type": "application/json" } : {}),
      origin: BASE,
      ...(cookie ? { cookie } : {}),
      ...more,
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  return { s: r.status, d: await r.json().catch(() => null), c: r.headers.get("set-cookie") };
};
const is = (what, got, want) => {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    bad++;
    console.log("FAIL", what, "got", JSON.stringify(got), "want", JSON.stringify(want));
  }
};
const jar = r => r.c?.split(";")[0];
is("no session", (await call("GET", "/api/me")).s, 401);
is("bad email", (await call("POST", "/api/signup", { name: "Sara", email: "x", key: K("a") })).s, 400);
is(
  "a password in place of a key",
  (await call("POST", "/api/signup", { name: "Sara", email: mail, key: "hello" })).s,
  400,
);
is("no name", (await call("POST", "/api/signup", { email: mail, key: K("a") })).s, 400);
is("long name", (await call("POST", "/api/signup", { name: "x".repeat(41), email: mail, key: K("a") })).s, 400);
is(
  "another site",
  (
    await call("POST", "/api/signup", { name: "Sara", email: mail, key: K("a") }, null, {
      origin: "https://evil.example",
    })
  ).s,
  403,
);
const up = await call("POST", "/api/signup", { name: "  سارا   Lee ", email: " " + mail.toUpperCase(), key: K("a") }),
  a = jar(up);
is(
  "sign up",
  [up.s, up.d?.name, up.d?.email, /^([A-Z0-9]{4}-){3}[A-Z0-9]{4}$/.test(up.d?.recovery)],
  [201, "سارا Lee", mail, true],
);
is("cookie", /HttpOnly/.test(up.c) && /Secure/.test(up.c) && /SameSite=Lax/.test(up.c), true);
is("same email again", (await call("POST", "/api/signup", { name: "Sara", email: mail, key: K("b") })).s, 409);
is(
  "choose",
  (await call("PUT", "/api/choices", { "women.coat": "puffer", "men.tee": "tank", wardrobe: "women" }, a)).s,
  200,
);
is("choose again", (await call("PUT", "/api/choices", { "women.coat": "cape" }, a)).s, 200);
is("unknown kind", (await call("PUT", "/api/choices", { "women.sock": "red" }, a)).s, 400);
is("bad design", (await call("PUT", "/api/choices", { "men.coat": "<b>" }, a)).s, 400);
is("unknown wardrobe", (await call("PUT", "/api/choices", { wardrobe: "cats" }, a)).s, 400);
is("choose with no session", (await call("PUT", "/api/choices", { coat: "parka" })).s, 401);
const me = (await call("GET", "/api/me", null, a)).d;
is(
  "me",
  { ...me, choices: Object.fromEntries(Object.entries(me?.choices ?? {}).sort()) },
  {
    email: mail,
    name: "سارا Lee",
    choices: { "men.tee": "tank", wardrobe: "women", "women.coat": "cape" },
    clothes: [],
    person: null,
  },
);
is("wrong password", (await call("POST", "/api/login", { email: mail, key: K("b") })).s, 401);
const inn = await call("POST", "/api/login", { email: mail, key: K("a") }),
  b = jar(inn);
is("log in", [inn.s, inn.d?.choices?.["women.coat"]], [200, "cape"]);
is("name kept at login", inn.d?.name, "سارا Lee");
is(
  "wrong password changes no name",
  [
    (await call("POST", "/api/login", { name: "Eve", email: mail, key: K("b") })).s,
    (await call("GET", "/api/me", null, a)).d?.name,
  ],
  [401, "سارا Lee"],
);
is(
  "name given at login",
  (await call("POST", "/api/login", { name: "Mina", email: mail, key: K("a") })).d?.name,
  "Mina",
);
is(
  "change name",
  [(await call("PUT", "/api/name", { name: "Sara" }, a)).s, (await call("GET", "/api/me", null, a)).d?.name],
  [200, "Sara"],
);
is("empty name", (await call("PUT", "/api/name", { name: " " }, a)).s, 400);
is("name with no session", (await call("PUT", "/api/name", { name: "Eve" })).s, 401);
is("log out", (await call("POST", "/api/logout", {}, b)).s, 200);
is("after log out", (await call("GET", "/api/me", null, b)).s, 401);
is("the other session stays", (await call("GET", "/api/me", null, a)).s, 200);
is(
  "wrong code",
  (await call("POST", "/api/recover", { email: mail, key: K("c"), recovery: "AAAA-AAAA-AAAA-AAAA" })).s,
  401,
);
const re = await call("POST", "/api/recover", {
    email: mail,
    key: K("c"),
    recovery: up.d.recovery.toLowerCase().replaceAll("-", " "),
  }),
  c = jar(re);
is("recover", [re.s, re.d?.choices?.["women.coat"], re.d?.recovery !== up.d.recovery], [200, "cape", true]);
is("older sessions end", (await call("GET", "/api/me", null, a)).s, 401);
is("old password", (await call("POST", "/api/login", { email: mail, key: K("a") })).s, 401);
is("used code", (await call("POST", "/api/recover", { email: mail, key: K("d"), recovery: up.d.recovery })).s, 401);
// Settings, occasions, the visitor's own clothes, the morning message and codes by email.
is(
  "outfit of a character",
  (
    await call(
      "PUT",
      "/api/choices",
      { "look.puffs.cold": "coat:puffer|jeans:puffscoldjeans|boots:hikers", "look.jam.rain": "" },
      c,
    )
  ).s,
  200,
);
is(
  "settings",
  (
    await call(
      "PUT",
      "/api/choices",
      {
        warmth: "cold",
        modest: "yes",
        character: "cap",
        wardrobe: "children",
        "children.work.shoes": "velcros",
        "women.headscarf": "silkscarf",
      },
      c,
    )
  ).s,
  200,
);
for (const who of CAST)
  is(
    "choosing " + who,
    (await call("PUT", "/api/choices", { character: who, [`look.${who}.cool`]: "sweater:cable|jeans:slim" }, c)).s,
    200,
  );
for (const [k, v] of [
  ["warmth", "hot"],
  ["character", "batman"],
  ["women.home.coat", "cape"],
  ["women.work.sport.coat", "cape"],
  ["women.coat", "own-12"],
  ["__proto__", "x"],
  ["constructor", "yes"],
  ["look.batman.cold", "coat:puffer"],
  ["look.puffs.windy", "coat:puffer"],
  ["look.puffs.cold", "coat"],
  ["look.puffs.cold", "coat:<b>"],
  ["look.none.cold", "coat:puffer"],
  ["look.puffs.cold", "coat:" + "puffer|coat:".repeat(40) + "puffer"],
])
  is("bad choice " + k, (await call("PUT", "/api/choices", JSON.parse(`{"${k}":"${v}"}`), c)).s, 400);
const png = Uint8Array.from(
    atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
    x => x.charCodeAt(0),
  ),
  put = async (q, body, cookie) => {
    const r = await fetch(BASE + "/api/clothes?" + new URLSearchParams(q), {
      method: "PUT",
      headers: { origin: BASE, ...(cookie ? { cookie } : {}) },
      body,
    });
    return { s: r.status, d: await r.json() };
  },
  Q = { wardrobe: "women", kind: "coat", name: "My old coat", whole: "0" };
is("picture with no session", (await put(Q, png)).s, 401);
is("not a picture", (await put(Q, "<svg onload=alert(1)>", c)).s, 415);
is("too large", (await put(Q, new Uint8Array(400001), c)).s, 413);
is("picture of an unknown kind", (await put({ ...Q, kind: "sock" }, png, c)).s, 400);
is("picture with no name", (await put({ ...Q, name: "" }, png, c)).s, 400);
const pic = await put(Q, png, c),
  id = pic.d.id;
is("add a picture", [pic.s, /^own-[0-9a-f]{16}$/.test(id), pic.d.name], [201, true, "My old coat"]);
is("choose it", (await call("PUT", "/api/choices", { "women.coat": id }, c)).s, 200);
is("it is listed", (await call("GET", "/api/me", null, c)).d.clothes, [
  { id, wardrobe: "women", kind: "coat", name: "My old coat", whole: 0 },
]);
const seen = await fetch(BASE + "/api/clothes/" + id, { headers: { cookie: c } }),
  back = new Uint8Array(await seen.arrayBuffer());
is(
  "see it",
  [seen.status, seen.headers.get("content-type"), back.length === png.length && back.every((x, i) => x === png[i])],
  [200, "image/png", true],
);
is("nobody else sees it", (await call("GET", "/api/clothes/" + id)).s, 401);
const eve = jar(await call("POST", "/api/signup", { name: "Eve", email: "eve-" + mail, key: K("e") }));
is("nor another account", (await call("GET", "/api/clothes/" + id, null, eve)).s, 404);
await call("DELETE", "/api/clothes/" + id, null, eve);
is("which cannot delete it", (await call("GET", "/api/me", null, c)).d.clothes.length, 1);
is("delete the other account", (await call("DELETE", "/api/me", { key: K("e") }, eve)).s, 200);
is("delete it", (await call("DELETE", "/api/clothes/" + id, null, c)).s, 200);
const less = (await call("GET", "/api/me", null, c)).d;
is("it is gone, the choice too", [less.clothes, less.choices["women.coat"] ?? null], [[], null]);
// A top with the photos that a character wears.
const side = {
    nl: [80, 10],
    shoulder: [60, 20],
    outer: [10, 90],
    inner: [40, 100],
    pit: [60, 95],
    hem: [62.5, 200],
    out: Array(11).fill(-2),
    wide: 40,
  },
  points = {
    cut: "tee",
    left: side,
    right: side,
    neck: [100, 25],
    pointed: false,
    mid: [250, 10, 0],
    places: [[80, 120]],
    tall: 1.02,
    same: true,
    collar: 0,
    band: 9,
    bold: 0,
    edge: 0.97,
  },
  T = { wardrobe: "men", kind: "tee", name: "My top", whole: "0" },
  form = (front, back, given = {}, picture = png) => {
    const f = new FormData();
    f.append("picture", new Blob([picture]), "a");
    if (front) f.append("front", new Blob([front]), "b");
    if (back) f.append("back", new Blob([back]), "c");
    f.append("points", JSON.stringify({ front: points, ...(back && { back: points }), ...given }));
    return f;
  };
for (const [what, q, body, want] of [
  ["worn, not a picture", T, form("<svg>"), 415],
  ["worn, too large", T, form(new Uint8Array(250001)), 413],
  ["worn, the back too large", T, form(png, new Uint8Array(250001)), 413],
  ["worn, no picture for the rail", T, form(png, null, {}, "x"), 415],
  ["worn, of a kind that cannot be worn", { ...T, kind: "jeans" }, form(png), 400],
  ["worn, as a dress", { ...T, whole: "1" }, form(png), 400],
  ["worn, points of another cut", { ...T, kind: "coat" }, form(png), 400],
  ["worn, no points", T, form(png, null, { front: null }), 400],
  ["worn, a point is missing", T, form(png, null, { front: { ...points, neck: [3] } }), 400],
  ["worn, a point far away", T, form(png, null, { front: { ...points, neck: [3, 1e9] } }), 400],
  ["worn, a point is text", T, form(png, null, { front: { ...points, neck: ["3", 4] } }), 400],
  ["worn, a side is missing", T, form(png, null, { front: { ...points, left: {} } }), 400],
  ["worn, too many places", T, form(png, null, { front: { ...points, places: Array(5).fill([1, 1]) } }), 400],
  ["worn, the back has no points", T, form(png, png, { back: undefined }), 400],
])
  is(what, (await put(q, body, c)).s, want);
is("none of them stayed", (await call("GET", "/api/me", null, c)).d.clothes, []);
const top = await put(T, form(png, png, { front: { ...points, more: "<b>", cut: "tee" } }), c);
is("add one to wear", [top.s, top.d.color, top.d.pattern], [201, "FA0A00", 1]);
is("it is listed with its color", (await call("GET", "/api/me", null, c)).d.clothes, [
  { id: top.d.id, wardrobe: "men", kind: "tee", name: "My top", whole: 0, color: "FA0A00", pattern: 1 },
]);
const worn = side => fetch(BASE + `/api/clothes/${top.d.id}/${side}`, { headers: { cookie: c } }),
  front = await worn("front");
is(
  "its photo and only the known points",
  [front.status, front.headers.get("x-back"), JSON.parse(front.headers.get("x-points"))],
  [200, "1", points],
);
is("its back", (await worn("back")).status, 200);
is("no other side", (await worn("inside")).status, 404);
is("nobody else sees its photo", (await call("GET", `/api/clothes/${top.d.id}/front`)).s, 401);
const mal = jar(await call("POST", "/api/signup", { name: "Mal", email: "mal-" + mail, key: K("f") }));
is("nor another account", (await call("GET", `/api/clothes/${top.d.id}/front`, null, mal)).s, 404);
await call("DELETE", "/api/clothes/" + top.d.id, null, mal);
is("which cannot delete it", (await worn("front")).status, 200);
await call("DELETE", "/api/me", { key: K("f") }, mal);
is("wear it", (await call("PUT", "/api/choices", { "look.puffs.hot": `tee:${top.d.id}|jeans:wide` }, c)).s, 200);
is("not half an id", (await call("PUT", "/api/choices", { "look.puffs.hot": "tee:own-12|jeans:wide" }, c)).s, 400);
is("a photo cannot be deleted alone", (await call("DELETE", `/api/clothes/${top.d.id}/front`, null, c)).s, 404);
is("delete it", (await call("DELETE", "/api/clothes/" + top.d.id, null, c)).s, 200);
is("its photos are gone", [(await worn("front")).status, (await worn("back")).status], [404, 404]);
const one = await put(T, form(png), c);
is("without a back", (await fetch(BASE + `/api/clothes/${one.d.id}/back`, { headers: { cookie: c } })).status, 404);
await put(Q, png, c); // this one goes with the account
const end = "https://fcm.googleapis.com/fcm/send/test-" + Date.now(),
  at = { endpoint: end, hour: 7, minute: 30, zone: "Asia/Tehran" };
is("morning message", (await call("PUT", "/api/push", at)).s, 200);
is("no time", (await call("PUT", "/api/push", { ...at, hour: 24 })).s, 400);
is("no zone", (await call("PUT", "/api/push", { ...at, zone: "Mars/Base" })).s, 400);
for (const u of [
  "https://evil.example/x",
  "http://fcm.googleapis.com/x",
  "https://fcm.googleapis.com.evil.example/x",
  "https://fcm.googleapis.com:8443/x",
  "https://169.254.169.254/x",
  7,
])
  is("push to " + u, (await call("PUT", "/api/push", { ...at, endpoint: u })).s, 400);
is("stop it", (await call("DELETE", "/api/push", { endpoint: end })).s, 200);
// A local copy may run without the secret VAPID: then there is no key, and the app offers no morning message.
const key = (await call("GET", "/api/push")).d.key;
is("push key", (key === null && BASE.includes("//localhost")) || /^B[\w-]{86}$/.test(key), true);
if (key === null) console.log("no VAPID secret here: the key for the morning message was not checked");
const letters = (await call("GET", "/api/mail")).d.on;
is("code by email", (await call("POST", "/api/forgot", { email: "nobody-" + mail })).s, letters ? 200 : 503);
const say = (d, cookie) => call("POST", "/api/message", d, cookie);
is(
  "a message",
  [
    (await say({ text: "  سلام!\nA hat for rain? ", lang: "fa", member: true }, c)).s,
    (await say({ text: "No account" })).s,
  ],
  [201, 201],
);
is(
  "an empty message",
  [(await say({ text: " \n " })).s, (await say({ text: 5 })).s, (await say({ text: "x".repeat(1001) })).s],
  [400, 400, 400],
);
is("a member with no session", (await say({ text: "Hello", member: true })).s, 401);
is(
  "too many messages",
  await (async () => {
    let s;
    for (let i = 0; i < 5 && s !== 429; i++) s = (await say({ text: "Again " + i })).s;
    return s;
  })(),
  429,
);
is("delete, wrong password", (await call("DELETE", "/api/me", { key: K("a") }, c)).s, 401);
is("delete", (await call("DELETE", "/api/me", { key: K("c") }, c)).s, 200);
is("deleted", (await call("POST", "/api/login", { email: mail, key: K("c") })).s, 401);
let s;
for (let i = 0; i < 31 && s !== 429; i++)
  s = (await call("POST", "/api/login", { email: "limit-" + mail, key: K("a") })).s;
is("too many tries", s, 429);
const fa = await fetch(BASE + "/fa", { redirect: "manual" });
is("short link to Persian", [fa.status, fa.headers.get("location")?.replace(BASE, "")], [302, "/?lang=fa"]);
const gone = await fetch(BASE + "/clothes/none.webp");
is("a missing picture is not remembered", [gone.status, gone.headers.get("cache-control")], [404, "no-store"]);
is("unknown path", (await call("GET", "/api/none")).s, 404);
console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`);
process.exit(bad ? 1 : 0);
