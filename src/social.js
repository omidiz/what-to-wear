// POSTS AND EXPLORE: public names, looks that are public for 24 hours, likes, following, blocking, reports, and the page of the owner.
// A look is a recipe: a character, its clothes, a pose and a background. The app draws it. Only clothes from the visitors' own photos come as pictures, already laid around the character.
import { HEADERS, MINUTE, Stop, body, bytesOf, calm, hex, limit, random, reply, who } from "./base.js";
import { LANDS, landOf } from "./cities.js";
import { CAST, DESIGNS, SKY, SLOT, THEMES, themeFor } from "./known.js";
import { nameTaken } from "./names.js";

const DAY = 1440 * MINUTE,
  PAGE = 24, // looks in one answer
  TO_HIDE = 3, // reports by different people that hide a look
  KEEPS = 100, // looks that one account can keep
  ENOUGH = 5, // people with a look in a city or a country, before it is shown. With fewer they could be singled out
  STRIKES = 2, // removed clothes, after which someone shows no more of their own
  SMALL = 40000,
  LARGE = 250000,
  DEEP = 200000,
  MOST = 3 * (SMALL + LARGE + DEEP) + 20000, // of one post: at most three of one's own pieces
  WEATHERS = ["cold", "cool", "mild", "hot", "rain"],
  OCCASIONS = ["", "work", "sport", "party"],
  WHY = ["picture", "name", "other"],
  OWN_KINDS = ["tee", "longtee", "sweater", "jacket", "coat", "raincoat"],
  OWN = /^own-[0-9a-f]{16}$/;

// Everything of an account that is here, for when it is deleted.
export const CLEAR_OF = [
  "UPDATE posts SET likes = likes - 1 WHERE id IN (SELECT post_id FROM likes WHERE user_id = ?)",
  "DELETE FROM likes WHERE user_id = ?",
  "DELETE FROM follows WHERE user_id = ?",
  "DELETE FROM follows WHERE other_id = ?",
  "DELETE FROM blocks WHERE user_id = ?",
  "DELETE FROM blocks WHERE other_id = ?",
  "DELETE FROM reports WHERE user_id = ?",
  "DELETE FROM reports WHERE post_id IN (SELECT id FROM posts WHERE user_id = ?)",
  "DELETE FROM likes WHERE post_id IN (SELECT id FROM posts WHERE user_id = ?)",
  "DELETE FROM kept WHERE user_id = ?",
  "DELETE FROM kept WHERE post_id IN (SELECT id FROM posts WHERE user_id = ?)",
  "DELETE FROM post_clothes WHERE user_id = ?",
  "DELETE FROM posts WHERE user_id = ?",
  "DELETE FROM people WHERE user_id = ?",
];
// After its 24 hours the pictures of a look go, and the city it was shown in. Pictures that someone reported stay until they are looked at, 30 days at most.
export const clean = (env, now = Date.now()) =>
  env.DB.batch([
    env.DB.prepare(
      "DELETE FROM post_clothes WHERE at < ? AND (at < ? OR NOT EXISTS (SELECT 1 FROM reports r WHERE r.post_id = post_clothes.post_id AND r.done = 0))",
    ).bind(now - DAY, now - 30 * DAY),
    env.DB.prepare("DELETE FROM verdicts WHERE verdict = 'fine' AND at < ?").bind(now - 90 * DAY),
    env.DB.prepare("UPDATE posts SET city = NULL, land = NULL WHERE land IS NOT NULL AND until <= ?").bind(now),
  ]);

// OWNER is the id of an account. On one's own computer (TURNSTILE is "off" there) it can be an email address.
const isOwner = (env, user) =>
  !!env.OWNER && !!user && (env.OWNER === user.id || (env.TURNSTILE === "off" && env.OWNER === user.email));
// What the account's own app has to know.
export async function publicly(env, user) {
  const p = await env.DB.prepare("SELECT name, state, strikes FROM people WHERE user_id = ?").bind(user.id).first();
  return {
    person: p ? { name: p.name, stopped: p.state !== "ok", photos: p.strikes < STRIKES } : null,
    ...(isOwner(env, user) && { owner: true }),
  };
}
// With an account or without one.
const perhaps = async (request, env) => {
  try {
    return await who(request, env);
  } catch (e) {
    if (e instanceof Stop && e.status === 401) return null;
    throw e;
  }
};
// Those who post, like, follow or report have a public name.
async function member(request, env) {
  const user = await who(request, env),
    p = await env.DB.prepare("SELECT name, state, strikes FROM people WHERE user_id = ?").bind(user.id).first();
  if (!p) throw new Stop(403, "person");
  if (p.state !== "ok") throw new Stop(403, "stopped");
  return { ...user, person: p };
}
const byName = async (env, name) => {
  const x = await env.DB.prepare("SELECT user_id, name, state FROM people WHERE lower = ?")
    .bind(name.toLowerCase())
    .first();
  if (!x) throw new Stop(404, "none");
  return x;
};

// A PUBLIC NAME: 3 to 20 letters a to z, digits and _. It has to be chosen, and it is never the name or the email address of the account.
const publicName = d => {
  const n = typeof d.name === "string" ? d.name.trim() : "";
  if (!/^(?=.*[a-z])[a-z0-9_]{3,20}$/i.test(n)) throw new Stop(400, "public");
  if (nameTaken(n)) throw new Stop(409, "public");
  return n;
};
// Cloudflare Turnstile: is it a person? Without its keys nobody can choose a name, unless TURNSTILE is "off" for a copy on one's own computer.
async function human(env, token) {
  if (env.TURNSTILE === "off") return;
  if (!env.TURNSTILE || !env.TURNSTILE_KEY) throw new Stop(503, "later");
  if (typeof token !== "string" || !token || token.length > 2048) throw new Stop(403, "robot");
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret: env.TURNSTILE, response: token }),
  }).then(
    r => r.json(),
    () => null,
  );
  if (!r) throw new Stop(503, "later");
  if (!r.success) throw new Stop(403, "robot");
}
async function join({ request, env }) {
  const user = await who(request, env),
    d = await body(request),
    name = publicName(d),
    now = Date.now(),
    old = await env.DB.prepare("SELECT name, renamed_at FROM people WHERE user_id = ?").bind(user.id).first();
  await limit(env, [["public:" + user.id, 20, 60]]);
  if (!old && (d.old !== true || d.rules !== true)) throw new Stop(400, "rules");
  if (old && old.name.toLowerCase() !== name.toLowerCase() && now - old.renamed_at < 30 * DAY)
    throw new Stop(429, "renamed");
  if (!old) await human(env, d.token);
  try {
    if (old)
      await env.DB.prepare("UPDATE people SET name = ?, lower = ?, renamed_at = ? WHERE user_id = ?")
        .bind(name, name.toLowerCase(), old.name.toLowerCase() === name.toLowerCase() ? old.renamed_at : now, user.id)
        .run();
    else
      await env.DB.prepare("INSERT INTO people (user_id, name, lower, joined_at, renamed_at) VALUES (?, ?, ?, ?, ?)")
        .bind(user.id, name, name.toLowerCase(), now, 0) // the first change of the name is free
        .run();
  } catch (e) {
    if (/UNIQUE/.test(e.message)) throw new Stop(409, "public");
    throw e;
  }
  return reply(200, await publicly(env, user));
}

// READING LOOKS. "seen": the clothes from a photo as others see them. When it is false the app shows a similar piece.
const firstOk = async env =>
  (await env.DB.prepare("SELECT value FROM settings WHERE key = 'first'").first())?.value === "yes";
const shown = (state, first) => state === "fine" || (state === "new" && !first);
async function looksOf(env, rows, me, owner) {
  if (!rows.length) return [];
  const [clothes, first] = await Promise.all([
      env.DB.prepare(
        "SELECT post_id, art, color, pattern, state FROM post_clothes WHERE post_id IN (SELECT value FROM json_each(?))",
      )
        .bind(JSON.stringify(rows.map(x => x.id)))
        .all(),
      firstOk(env),
    ]),
    of = {};
  for (const x of clothes.results)
    (of[x.post_id] ??= {})[x.art] = {
      color: x.color,
      pattern: x.pattern,
      seen: shown(x.state, first) || !!owner,
      ...(owner && { state: x.state }),
    };
  return rows.map(x => ({
    id: x.id,
    by: x.name,
    who: x.who,
    worn: x.worn,
    weather: x.weather,
    occasion: x.occasion,
    pose: x.pose,
    sky: x.sky,
    at: x.created_at,
    until: x.until,
    likes: x.likes,
    liked: !!x.liked,
    kept: !!x.kept,
    theme: x.theme,
    mine: !!me && x.user_id === me.id,
    ...(of[x.id] && { cloth: of[x.id] }),
    ...((owner || (me && x.user_id === me.id)) && { state: x.state }),
    ...(me && x.user_id === me.id && { city: x.city ? String(x.city) : x.land }), // nobody else gets to know it
  }));
}
const FIELDS = `p.*, n.name, EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?1) AS liked, EXISTS (SELECT 1 FROM kept k WHERE k.post_id = p.id AND k.user_id = ?1) AS kept`,
  // Public now, and nobody here has blocked the other. Who reported a look does not see it any more.
  FREE = `p.state IN ('open', 'fine') AND n.state = 'ok'
    AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.other_id = p.user_id) OR (b.user_id = p.user_id AND b.other_id = ?1))
    AND NOT EXISTS (SELECT 1 FROM reports r WHERE r.post_id = p.id AND r.user_id = ?1)`,
  OPEN = `p.until > ?2 AND ${FREE}`;

// A city by its number, or a whole country ("IR").
function placeOf(key) {
  if (LANDS.includes(key)) return { city: null, land: key };
  const land = typeof key === "string" && landOf(key);
  if (!land) throw new Stop(400, "city");
  return { city: +key, land };
}
// What can be shown of a place: the city, or its country while too few people show a look there, or nothing. "mine": one's own look is among them.
// The "+" keeps SQLite from going through all looks of the country for that.
async function countIn(env, { city, land }, me, now) {
  const people = at =>
      `(SELECT COUNT(*) FROM (SELECT DISTINCT p.user_id FROM posts p JOIN people n ON n.user_id = p.user_id WHERE ${at} AND ${OPEN} LIMIT ${ENOUGH}))`,
    n = await env.DB.prepare(
      `SELECT ${people("p.city = ?3")} AS city, ${people("p.land = ?4")} AS land, EXISTS (SELECT 1 FROM posts p WHERE p.user_id = ?1 AND p.until > ?2 AND +p.land = ?4 AND p.state IN ('open', 'fine')) AS mine`,
    )
      .bind(me?.id ?? "", now, city, land)
      .first();
  return { level: n.city >= ENOUGH ? "city" : n.land >= ENOUGH ? "land" : "none", mine: !!n.mine };
}
async function explore({ request, env, url }) {
  const me = await perhaps(request, env),
    q = url.searchParams,
    weather = q.get("weather") ?? "",
    occasion = q.get("occasion"),
    of = q.get("of") ?? "",
    theme = q.get("theme") ?? "",
    [at, id] = (q.get("before") ?? "").split("-"),
    now = Date.now();
  if (
    (weather && !WEATHERS.includes(weather)) ||
    (occasion !== null && !OCCASIONS.includes(occasion)) ||
    !["", "following", "city"].includes(of) ||
    (theme && !THEMES.includes(theme)) ||
    (at && (!/^\d{13}$/.test(at) || !/^[0-9a-f]{16}$/.test(id ?? "")))
  )
    throw new Stop(400, "filter");
  if (of === "following" && !me) throw new Stop(401, "login");
  const spot = of === "city" && placeOf(q.get("city")),
    { level, mine } = spot ? await countIn(env, spot, me, now) : {};
  if (level === "none") return reply(200, { looks: [], next: null, near: level, mine });
  const r = await env.DB.prepare(
      `SELECT ${FIELDS} FROM posts p JOIN people n ON n.user_id = p.user_id
      WHERE p.created_at > ?3 AND (p.created_at, p.id) < (?4, ?5) AND (?6 = '' OR p.weather = ?6) AND (?7 = 'any' OR p.occasion = ?7) AND (?8 = '' OR p.theme = ?8)
      ${of === "following" ? "AND p.user_id IN (SELECT other_id FROM follows WHERE user_id = ?1)" : ""} ${level ? `AND p.${level} = ?9` : ""} AND ${OPEN}
      ORDER BY p.created_at DESC, p.id DESC LIMIT ${PAGE + 1}`,
    )
      .bind(
        me?.id ?? "",
        now,
        now - DAY,
        at ? +at : now + DAY,
        id ?? "g",
        weather,
        occasion ?? "any",
        theme,
        ...(level ? [spot[level]] : []),
      )
      .all(),
    rows = r.results.slice(0, PAGE),
    last = rows.at(-1);
  return reply(200, {
    looks: await looksOf(env, rows, me),
    next: r.results.length > PAGE ? `${last.created_at}-${last.id}` : null,
    ...(level && { near: level }),
  });
}
// One look: for everyone while it is public, for its owner always.
async function find(env, id, me, owner) {
  const x = await env.DB.prepare(
    `SELECT ${FIELDS}, (${OPEN}) AS open FROM posts p JOIN people n ON n.user_id = p.user_id WHERE p.id = ?3`,
  )
    .bind(me?.id ?? "", Date.now(), id)
    .first();
  if (!x || !(x.open || owner || (me && x.user_id === me.id))) throw new Stop(404, "none");
  return x;
}
async function oneLook({ request, env, id }) {
  const me = await perhaps(request, env);
  return reply(200, (await looksOf(env, [await find(env, id, me)], me))[0]);
}
async function mine({ request, env }) {
  const me = await who(request, env),
    r = await env.DB.prepare(
      `SELECT ${FIELDS} FROM posts p JOIN people n ON n.user_id = p.user_id WHERE p.user_id = ?1 ORDER BY p.created_at DESC LIMIT 60`,
    )
      .bind(me.id)
      .all();
  return reply(200, { looks: await looksOf(env, r.results, me) });
}
// KEPT LOOKS. After its 24 hours a look has no name here, and a similar piece takes the place of clothes from a photo. It goes when the look goes, or when one of the two blocks the other.
async function keep({ request, env, id }) {
  const user = await who(request, env);
  await calm(env, "keep:" + user.id, 300, 60);
  if (request.method === "DELETE") {
    await env.DB.prepare("DELETE FROM kept WHERE user_id = ? AND post_id = ?").bind(user.id, id).run();
    return reply(200, { kept: false });
  }
  const x = await find(env, id, user);
  if (x.user_id === user.id) throw new Stop(400, "own"); // one's own looks stay anyway
  const [n, cloth] = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS n FROM kept WHERE user_id = ? AND post_id <> ?").bind(user.id, id),
    env.DB.prepare("SELECT art, color, pattern FROM post_clothes WHERE post_id = ?").bind(id),
  ]);
  if (n.results[0].n >= KEEPS) throw new Stop(409, "full");
  await env.DB.prepare("INSERT INTO kept (user_id, post_id, at, cloth) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING")
    .bind(
      user.id,
      id,
      Date.now(),
      JSON.stringify(Object.fromEntries(cloth.results.map(c => [c.art, { color: c.color, pattern: c.pattern }]))),
    )
    .run();
  return reply(200, { kept: true });
}
async function keptLooks({ request, env }) {
  const me = await who(request, env),
    now = Date.now(),
    r = await env.DB.prepare(
      `SELECT ${FIELDS}, k.cloth FROM kept k JOIN posts p ON p.id = k.post_id JOIN people n ON n.user_id = p.user_id
      WHERE k.user_id = ?1 AND ${FREE} ORDER BY k.at DESC LIMIT ${KEEPS}`,
    )
      .bind(me.id)
      .all(),
    looks = await looksOf(env, r.results, me);
  return reply(200, {
    looks: looks.map((x, i) => {
      if (x.until > now) return x;
      const cloth = JSON.parse(r.results[i].cloth);
      // Only what the drawing needs
      return {
        id: x.id,
        who: x.who,
        worn: x.worn,
        weather: x.weather,
        occasion: x.occasion,
        pose: x.pose,
        sky: x.sky,
        kept: true,
        mine: false,
        past: true,
        cloth: Object.fromEntries(Object.entries(cloth).map(([art, c]) => [art, { ...c, seen: false }])),
      };
    }),
  });
}
// The pictures of clothes from a photo, for everyone who may see the look.
async function clothPicture({ request, env, id, art, part }) {
  const me = await perhaps(request, env),
    owner = isOwner(env, me),
    x = await find(env, id, me, owner),
    [c, first] = await Promise.all([
      env.DB.prepare(`SELECT state, box, ${part} AS picture FROM post_clothes WHERE post_id = ? AND art = ?`)
        .bind(id, art)
        .first(),
      firstOk(env),
    ]);
  if (!c || !(shown(c.state, first) || owner || (me && x.user_id === me.id))) throw new Stop(404, "none");
  const data = new Uint8Array(c.picture);
  return new Response(data, {
    headers: {
      ...HEADERS,
      "content-type": data[0] === 0x89 ? "image/png" : "image/webp",
      "content-security-policy": "default-src 'none'",
      "cache-control": "private, max-age=300", // short, so that a removed picture is soon gone everywhere
      "x-box": c.box,
    },
  });
}

// POSTING. One look a day: another one on the same day takes its place.
const boxOf = b => {
  if (!Array.isArray(b) || b.length !== 4 || !b.every(v => Number.isFinite(v) && v >= 0 && v <= 800))
    throw new Stop(400, "look");
  const r = b.map(v => Math.round(v * 100) / 100);
  if (r[0] >= r[2] || r[1] >= r[3]) throw new Stop(400, "look");
  return r;
};
function lookOf(d) {
  const no = () => {
    throw new Stop(400, "look");
  };
  if (!d || typeof d !== "object") no();
  if (
    !CAST.includes(d.who) ||
    !WEATHERS.includes(d.weather) ||
    !OCCASIONS.includes(d.occasion) ||
    ![0, 1, 2].includes(d.pose) ||
    !SKY.includes(d.sky)
  )
    no();
  if (typeof d.day !== "string" || !/^\d{4}-\d\d-\d\d$/.test(d.day)) no();
  const at = Date.parse(d.day + "T12:00:00Z");
  if (!(Math.abs(at - Date.now()) < 1.5 * DAY)) no(); // it is that day somewhere on earth
  if (typeof d.worn !== "string" || d.worn.length > 400) no();
  const slots = new Set(),
    own = [];
  for (const x of d.worn.split("|")) {
    const [kind, art, more] = x.split(":");
    if (more !== undefined || !Object.hasOwn(SLOT, kind)) no();
    const slot = SLOT[kind];
    if (slots.has(slot)) no();
    slots.add(slot);
    if (OWN.test(art ?? "") && OWN_KINDS.includes(kind)) own.push({ art, kind, box: boxOf(d.cloth?.[art]) });
    else if (!DESIGNS[slot].has(art)) no();
  }
  return { ...d, own, at: d.city ? placeOf(d.city) : { city: null, land: null } };
}
async function post({ request, env, ctx }) {
  const user = await member(request, env);
  if (+(request.headers.get("content-length") ?? 0) > MOST) throw new Stop(413, "large");
  let form, d;
  try {
    form = await request.formData();
    d = JSON.parse(form.get("look"));
  } catch {
    throw new Stop(400, "form");
  }
  const look = lookOf(d),
    now = Date.now(),
    today = await env.DB.prepare("SELECT id, state, created_at, until FROM posts WHERE user_id = ? AND day = ?")
      .bind(user.id, look.day)
      .first();
  if (today && today.state !== "open" && today.state !== "fine") throw new Stop(409, "checking"); // it was reported or removed
  if (look.own.length && user.person.strikes >= STRIKES) throw new Stop(403, "photos");
  await calm(env, "post:" + user.id, 15, 1440);
  const id = random(8),
    clothes = await Promise.all(
      look.own.map(async ({ art, kind, box }) => {
        const [mine, small, pic, deep] = await Promise.all([
          env.DB.prepare(
            "SELECT w.color, w.pattern, v.verdict FROM worn w JOIN clothes c ON c.id = w.id LEFT JOIN verdicts v ON v.key = w.id WHERE w.id = ? AND w.user_id = ? AND c.kind = ?",
          )
            .bind(art, user.id, kind)
            .first(),
          bytesOf(form.get(art + ".small"), SMALL),
          bytesOf(form.get(art + ".pic"), LARGE),
          bytesOf(form.get(art + ".deep"), DEEP),
        ]);
        if (!mine) throw new Stop(400, "look");
        if ([small, pic, deep].some(x => x.type === "image/jpeg")) throw new Stop(415, "picture");
        const all = new Uint8Array(small.data.length + pic.data.length + deep.data.length);
        all.set(small.data);
        all.set(pic.data, small.data.length);
        all.set(deep.data, small.data.length + pic.data.length);
        const hash = hex(await crypto.subtle.digest("SHA-256", all)),
          fine = await env.DB.prepare("SELECT 1 FROM verdicts WHERE key = ? AND verdict = 'fine'").bind(hash).first();
        return {
          art,
          ...mine,
          box: JSON.stringify(box),
          hash,
          state: mine.verdict === "removed" ? "removed" : fine ? "fine" : "new", // the same pictures are looked at only once
          size: all.length,
          small,
          pic,
          deep,
        };
      }),
    );
  if (clothes.length) {
    const room = await env.DB.prepare(
      "SELECT (SELECT COALESCE(SUM(size), 0) FROM clothes) + (SELECT COALESCE(SUM(size), 0) FROM worn) + (SELECT COALESCE(SUM(size), 0) FROM post_clothes) AS n",
    ).first();
    if (room.n + clothes.reduce((n, x) => n + x.size, 0) > 350e6) throw new Stop(507, "room");
  }
  await env.DB.batch([
    ...(today
      ? ["likes", "reports", "post_clothes", "kept"].map(t =>
          env.DB.prepare(`DELETE FROM ${t} WHERE post_id = ?`).bind(today.id),
        )
      : []),
    ...(today ? [env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(today.id)] : []),
    // only the newest one is public
    env.DB.prepare("UPDATE posts SET until = ?1, city = NULL, land = NULL WHERE user_id = ?2 AND until > ?1").bind(
      now,
      user.id,
    ),
    env.DB.prepare(
      "INSERT INTO posts (id, user_id, day, who, worn, weather, occasion, pose, sky, created_at, until, theme, city, land) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).bind(
      id,
      user.id,
      look.day,
      look.who,
      look.worn,
      look.weather,
      look.occasion,
      look.pose,
      look.sky,
      today?.created_at ?? now, // a change does not bring it to the top again
      today?.until ?? now + DAY,
      themeFor(look.day, look.worn, Object.fromEntries(clothes.map(c => [c.art, c]))),
      look.at.city,
      look.at.land,
    ),
    ...clothes.map(c =>
      env.DB.prepare(
        "INSERT INTO post_clothes (post_id, art, user_id, color, pattern, box, hash, state, at, size, small, pic, deep) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).bind(
        id,
        c.art,
        user.id,
        c.color,
        c.pattern,
        c.box,
        c.hash,
        c.state,
        now,
        c.size,
        c.small.data.buffer,
        c.pic.data.buffer,
        c.deep.data.buffer,
      ),
    ),
  ]);
  ctx.waitUntil(clean(env));
  return reply(201, (await looksOf(env, [await find(env, id, user)], user))[0]);
}
async function unpost({ request, env, id }) {
  const user = await who(request, env),
    x = await env.DB.prepare("SELECT id FROM posts WHERE id = ? AND user_id = ?").bind(id, user.id).first();
  if (!x) throw new Stop(404, "none");
  await env.DB.batch([
    ...["likes", "reports", "post_clothes", "kept"].map(t =>
      env.DB.prepare(`DELETE FROM ${t} WHERE post_id = ?`).bind(id),
    ),
    env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(id),
  ]);
  return reply(200, {});
}

// Showing today's look in a city, moving it to another one, or taking it out with an empty text. "looks": whether there was one to change.
// Nothing else is kept: which city someone picked is known to their own device only.
async function showIn({ request, env }) {
  const { city } = await body(request),
    user = await (city === "" ? who : member)(request, env), // it can always be taken out
    at = city === "" ? { city: null, land: null } : placeOf(city);
  if (at.land) await calm(env, "city:" + user.id, 60, 60);
  const r = await env.DB.prepare(
    `UPDATE posts SET city = ?, land = ? WHERE user_id = ? AND until > ? AND ${at.land ? "state != 'removed'" : "land IS NOT NULL"}`,
  )
    .bind(at.city, at.land, user.id, Date.now())
    .run();
  return reply(200, { looks: r.meta.changes });
}

async function like({ request, env, id }) {
  const user = await member(request, env),
    on = request.method === "PUT";
  await find(env, id, user);
  await calm(env, "like:" + user.id, 300, 60);
  await env.DB.batch([
    on
      ? env.DB.prepare("INSERT INTO likes (post_id, user_id) VALUES (?, ?) ON CONFLICT DO NOTHING").bind(id, user.id)
      : env.DB.prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?").bind(id, user.id),
    env.DB.prepare("UPDATE posts SET likes = (SELECT COUNT(*) FROM likes WHERE post_id = ?1) WHERE id = ?1").bind(id),
  ]);
  const x = await env.DB.prepare("SELECT likes FROM posts WHERE id = ?").bind(id).first();
  return reply(200, { likes: x?.likes ?? 0, liked: on });
}
// One report hides clothes from a photo, three hide the look, until the owner has looked at it. What was found fine stays.
async function report({ request, env, id }) {
  const user = await member(request, env),
    d = await body(request);
  if (!WHY.includes(d.why)) throw new Stop(400, "why");
  const x = await find(env, id, user);
  if (x.user_id === user.id) throw new Stop(400, "own");
  await calm(env, "report:" + user.id, 20, 1440);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO reports (post_id, user_id, why, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(
      id,
      user.id,
      d.why,
      Date.now(),
    ),
    env.DB.prepare("UPDATE post_clothes SET state = 'hidden' WHERE post_id = ? AND state = 'new'").bind(id),
    env.DB.prepare(
      "UPDATE posts SET state = 'hidden' WHERE id = ?1 AND state = 'open' AND (SELECT COUNT(*) FROM reports WHERE post_id = ?1) >= ?2",
    ).bind(id, TO_HIDE),
  ]);
  return reply(201, {});
}

// PEOPLE.
async function onePerson({ request, env, name }) {
  const me = await perhaps(request, env),
    p = await byName(env, name),
    now = Date.now(),
    [followers, mine, blocked, looks] = await env.DB.batch([
      env.DB.prepare("SELECT COUNT(*) AS n FROM follows WHERE other_id = ?").bind(p.user_id),
      env.DB.prepare("SELECT 1 FROM follows WHERE user_id = ? AND other_id = ?").bind(me?.id ?? "", p.user_id),
      env.DB.prepare(
        "SELECT user_id FROM blocks WHERE (user_id = ?1 AND other_id = ?2) OR (user_id = ?2 AND other_id = ?1)",
      ).bind(me?.id ?? "", p.user_id),
      env.DB.prepare(
        `SELECT ${FIELDS} FROM posts p JOIN people n ON n.user_id = p.user_id WHERE p.user_id = ?3 AND ${OPEN} ORDER BY p.created_at DESC LIMIT 1`,
      ).bind(me?.id ?? "", now, p.user_id),
    ]);
  const byMe = blocked.results.some(x => x.user_id === me?.id);
  if (p.state !== "ok" || (blocked.results.length && !byMe)) throw new Stop(404, "none"); // those who blocked someone are not there for them
  return reply(200, {
    name: p.name,
    me: p.user_id === me?.id,
    followers: followers.results[0].n,
    following: !!mine.results.length,
    blocked: byMe,
    look: (await looksOf(env, looks.results, me))[0] ?? null,
  });
}
async function follow({ request, env, name }) {
  const user = await member(request, env),
    p = await byName(env, name);
  if (p.user_id === user.id) throw new Stop(400, "own");
  await calm(env, "follow:" + user.id, 100, 60);
  if (request.method === "DELETE")
    await env.DB.prepare("DELETE FROM follows WHERE user_id = ? AND other_id = ?").bind(user.id, p.user_id).run();
  else {
    const r = await env.DB.prepare(
      `INSERT INTO follows (user_id, other_id) SELECT ?1, ?2 WHERE ?3 = 'ok' AND (SELECT COUNT(*) FROM follows WHERE user_id = ?1) < 1000
      AND NOT EXISTS (SELECT 1 FROM blocks WHERE (user_id = ?1 AND other_id = ?2) OR (user_id = ?2 AND other_id = ?1)) ON CONFLICT DO NOTHING`,
    )
      .bind(user.id, p.user_id, p.state)
      .run();
    if (!r.meta.changes) {
      const is = await env.DB.prepare("SELECT 1 FROM follows WHERE user_id = ? AND other_id = ?")
        .bind(user.id, p.user_id)
        .first();
      if (!is) throw new Stop(404, "none");
    }
  }
  return reply(200, { following: request.method === "PUT" });
}
// Blocking ends following, both ways. It works with an account alone, so that nobody needs a public name for it.
async function block({ request, env, name }) {
  const user = await who(request, env),
    p = await byName(env, name);
  if (p.user_id === user.id) throw new Stop(400, "own");
  await calm(env, "block:" + user.id, 100, 60);
  if (request.method === "DELETE")
    await env.DB.prepare("DELETE FROM blocks WHERE user_id = ? AND other_id = ?").bind(user.id, p.user_id).run();
  else
    await env.DB.batch([
      env.DB.prepare("INSERT INTO blocks (user_id, other_id) VALUES (?, ?) ON CONFLICT DO NOTHING").bind(
        user.id,
        p.user_id,
      ),
      env.DB.prepare(
        "DELETE FROM follows WHERE (user_id = ?1 AND other_id = ?2) OR (user_id = ?2 AND other_id = ?1)",
      ).bind(user.id, p.user_id),
    ]);
  return reply(200, { blocked: request.method === "PUT" });
}
async function blocked({ request, env }) {
  const user = await who(request, env),
    r = await env.DB.prepare(
      "SELECT n.name FROM blocks b JOIN people n ON n.user_id = b.other_id WHERE b.user_id = ? ORDER BY n.lower LIMIT 500",
    )
      .bind(user.id)
      .all();
  return reply(200, { names: r.results.map(x => x.name) });
}

// THE OWNER'S PAGE. For everyone else it does not exist.
async function asOwner(request, env) {
  const user = await perhaps(request, env);
  if (!isOwner(env, user)) throw new Stop(404, "none");
  return user;
}
async function desk({ request, env }) {
  const me = await asOwner(request, env),
    now = Date.now(),
    [reported, pieces, stopped, counts] = await env.DB.batch([
      env.DB.prepare(
        `SELECT ${FIELDS}, (SELECT group_concat(why) FROM reports r WHERE r.post_id = p.id AND r.done = 0) AS why FROM posts p JOIN people n ON n.user_id = p.user_id
        WHERE p.id IN (SELECT post_id FROM reports WHERE done = 0) ORDER BY p.created_at DESC LIMIT 60`,
      ).bind(me.id),
      env.DB.prepare(
        `SELECT ${FIELDS} FROM posts p JOIN people n ON n.user_id = p.user_id
        WHERE p.id IN (SELECT post_id FROM post_clothes WHERE state = 'new' ORDER BY at DESC LIMIT 60) ORDER BY p.created_at DESC`,
      ).bind(me.id),
      env.DB.prepare("SELECT name FROM people WHERE state = 'stopped' ORDER BY lower LIMIT 200"),
      env.DB.prepare(
        `SELECT (SELECT COUNT(*) FROM people) AS people, (SELECT COUNT(*) FROM posts WHERE created_at > ?1) AS posts,
        (SELECT COALESCE(SUM(size), 0) FROM clothes) + (SELECT COALESCE(SUM(size), 0) FROM worn) + (SELECT COALESCE(SUM(size), 0) FROM post_clothes) AS bytes`,
      ).bind(now - DAY),
    ]);
  const [a, b] = await Promise.all([looksOf(env, reported.results, me, true), looksOf(env, pieces.results, me, true)]);
  return reply(200, {
    reported: a.map((x, i) => ({ ...x, why: (reported.results[i].why ?? "").split(",") })),
    pieces: b,
    stopped: stopped.results.map(x => x.name),
    first: await firstOk(env),
    use: { ...counts.results[0], room: 350e6 },
  });
}
async function decide({ request, env }) {
  await asOwner(request, env);
  const d = await body(request),
    now = Date.now(),
    q = (sql, ...x) => env.DB.prepare(sql).bind(...x),
    todo = {
      // The look is fine, and its clothes too. New reports do not hide it again.
      fine: () => [
        q("UPDATE posts SET state = 'fine' WHERE id = ?", d.id),
        q(
          "INSERT INTO verdicts (key, verdict, at) SELECT hash, 'fine', ?2 FROM post_clothes WHERE post_id = ?1 AND state IN ('new', 'hidden') ON CONFLICT DO NOTHING",
          d.id,
          now,
        ),
        q("UPDATE post_clothes SET state = 'fine' WHERE post_id = ? AND state IN ('new', 'hidden')", d.id),
        q("UPDATE reports SET done = 1 WHERE post_id = ?", d.id),
      ],
      // Its clothes from photos go, in every look. The look stays, with similar clothes.
      clothes: () => [
        q(
          "UPDATE people SET strikes = strikes + 1 WHERE user_id = (SELECT user_id FROM posts WHERE id = ?1) AND EXISTS (SELECT 1 FROM post_clothes WHERE post_id = ?1 AND state <> 'removed')",
          d.id,
        ),
        q(
          "INSERT INTO verdicts (key, verdict, at) SELECT art, 'removed', ?2 FROM post_clothes WHERE post_id = ?1 ON CONFLICT (key) DO UPDATE SET verdict = 'removed'",
          d.id,
          now,
        ),
        q(
          "UPDATE post_clothes SET state = 'removed' WHERE art IN (SELECT art FROM post_clothes WHERE post_id = ?)",
          d.id,
        ),
        q("UPDATE posts SET state = 'fine' WHERE id = ?", d.id),
        q("UPDATE reports SET done = 1 WHERE post_id = ?", d.id),
      ],
      remove: () => [
        q("UPDATE posts SET state = 'removed', city = NULL, land = NULL WHERE id = ?", d.id),
        q("UPDATE reports SET done = 1 WHERE post_id = ?", d.id),
      ],
      stop: () => [
        q("UPDATE people SET state = 'stopped' WHERE lower = ?", String(d.name).toLowerCase()),
        q(
          "UPDATE reports SET done = 1 WHERE post_id IN (SELECT p.id FROM posts p JOIN people n ON n.user_id = p.user_id WHERE n.lower = ?)",
          String(d.name).toLowerCase(),
        ),
      ],
      free: () => [q("UPDATE people SET state = 'ok', strikes = 0 WHERE lower = ?", String(d.name).toLowerCase())],
      first: () => [
        q(
          "INSERT INTO settings (key, value) VALUES ('first', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
          d.on === true ? "yes" : "no",
        ),
      ],
    };
  if (!Object.hasOwn(todo, d.do)) throw new Stop(400, "do");
  if (["fine", "clothes", "remove"].includes(d.do) && !/^[0-9a-f]{16}$/.test(d.id ?? "")) throw new Stop(400, "id");
  await env.DB.batch(todo[d.do]());
  return reply(200, {});
}

const FIXED = {
    "GET /api/looks": explore,
    "POST /api/looks": post,
    "GET /api/looks/mine": mine,
    "GET /api/looks/kept": keptLooks,
    "GET /api/public": async ({ env }) =>
      reply(200, {
        open: env.TURNSTILE === "off" || !!(env.TURNSTILE && env.TURNSTILE_KEY),
        key: env.TURNSTILE_KEY ?? null,
      }),
    "PUT /api/public": join,
    "PUT /api/city": showIn,
    "GET /api/blocked": blocked,
    "GET /api/desk": desk,
    "POST /api/desk": decide,
  },
  WITH = [
    [/^\/api\/looks\/(?<id>[0-9a-f]{16})$/, { GET: oneLook, DELETE: unpost }],
    [/^\/api\/looks\/(?<id>[0-9a-f]{16})\/like$/, { PUT: like, DELETE: like }],
    [/^\/api\/looks\/(?<id>[0-9a-f]{16})\/keep$/, { PUT: keep, DELETE: keep }],
    [/^\/api\/looks\/(?<id>[0-9a-f]{16})\/report$/, { POST: report }],
    [/^\/api\/looks\/(?<id>[0-9a-f]{16})\/(?<art>own-[0-9a-f]{16})\/(?<part>small|pic|deep)$/, { GET: clothPicture }],
    [/^\/api\/people\/(?<name>\w{3,20})$/, { GET: onePerson }],
    [/^\/api\/people\/(?<name>\w{3,20})\/follow$/, { PUT: follow, DELETE: follow }],
    [/^\/api\/people\/(?<name>\w{3,20})\/block$/, { PUT: block, DELETE: block }],
  ];
export function social(method, path) {
  const fixed = FIXED[method + " " + path];
  if (fixed) return fixed;
  for (const [form, by] of WITH) {
    const m = path.match(form);
    if (m) return by[method] && (given => by[method]({ ...given, ...m.groups }));
  }
}
