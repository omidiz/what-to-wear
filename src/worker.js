// The API of Wear: accounts, the chosen designs, the visitors' own clothes and the morning messages, in D1. All other paths are the files in /public.
// The browser never sends the password. It sends a key made from it (PBKDF2, 600,000 rounds), and only a hash of that key, made with a secret, is kept.
const KINDS = [
  "coat",
  "jacket",
  "raincoat",
  "sweater",
  "longtee",
  "tee",
  "jeans",
  "shorts",
  "shoes",
  "sandals",
  "boots",
  "scarf",
  "woolhat",
  "sunhat",
  "umbrella",
  "tunic",
  "headscarf",
];
const WEATHERS = ["cold", "cool", "mild", "hot", "rain"]; // what a character wears in each: look.<who>.<weather>
const SETS = ["women", "men", "children"],
  OCCASIONS = ["work", "sport", "party"],
  SETTINGS = {
    wardrobe: SETS,
    warmth: ["cold", "normal", "warm"],
    modest: ["yes", "no"],
    character: [
      "puffs",
      "jam",
      "joy",
      "fluff",
      "pink",
      "cap",
      "bob",
      "messy",
      "tall",
      "long",
      "bun",
      "tache",
      "quiff",
      "hoodie",
      "beanie",
      "kid",
      "specs",
      "pony",
      "none",
    ],
  };
const LOOK = /^[a-z]{2,10}:([a-z]{2,20}|own-[0-9a-f]{16})(\|[a-z]{2,10}:([a-z]{2,20}|own-[0-9a-f]{16})){0,11}$/; // what a character wears: kind:design|kind:design
// What a choice may be: a setting, or the design for "women.coat" or, at work, "women.work.coat". "own-…" is one of the visitor's own clothes.
const choosable = (k, v) => {
  if (typeof v !== "string") return false;
  if (Object.hasOwn(SETTINGS, k)) return SETTINGS[k].includes(v);
  const [set, ...rest] = k.split("."),
    kind = rest.pop();
  if (set === "look")
    return (
      rest.length === 1 &&
      rest[0] !== "none" &&
      SETTINGS.character.includes(rest[0]) &&
      WEATHERS.includes(kind) &&
      (v === "" || (v.length <= 400 && LOOK.test(v)))
    );
  return (
    SETS.includes(set) &&
    KINDS.includes(kind) &&
    (!rest.length || (rest.length === 1 && OCCASIONS.includes(rest[0]))) &&
    /^([a-z]{2,20}|own-[0-9a-f]{16})$/.test(v)
  );
};
const COOKIE = "__Host-session",
  DAYS = 90,
  MINUTE = 60000,
  enc = new TextEncoder();
const HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "strict-transport-security": "max-age=31536000",
};

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const reply = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...HEADERS, ...headers },
  });
const network = ip => (ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip); // one home has many IPv6 addresses
class Stop extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

async function sign(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.PEPPER), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
const same = (a, b) => {
  const x = enc.encode(a),
    y = enc.encode(b);
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
};

// Counts the attempts under each key and stops at its limit. Addresses are kept only as hashes, for one day.
async function limit(env, rules) {
  const now = Date.now(),
    keys = await Promise.all(rules.map(([name]) => sign(env, "limit:" + name)));
  await env.DB.batch(keys.map(k => env.DB.prepare("INSERT INTO attempts (key, at) VALUES (?, ?)").bind(k, now)));
  const counts = await env.DB.batch(
    rules.map(([, , minutes], i) =>
      env.DB.prepare("SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?").bind(
        keys[i],
        now - minutes * MINUTE,
      ),
    ),
  );
  if (counts.some((c, i) => c.results[0].n > rules[i][1])) throw new Stop(429, "wait");
  return keys;
}
const tidy = env =>
  env.DB.batch([
    env.DB.prepare("DELETE FROM attempts WHERE at < ?").bind(Date.now() - 1440 * MINUTE),
    env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()),
    env.DB.prepare("DELETE FROM resets WHERE expires_at < ?").bind(Date.now()),
  ]);

async function body(request) {
  if (!/^application\/json\b/.test(request.headers.get("content-type") ?? "")) throw new Stop(415, "json");
  const text = await request.text();
  if (text.length > 4000) throw new Stop(413, "large");
  try {
    const d = JSON.parse(text);
    if (d && typeof d === "object" && !Array.isArray(d)) return d;
  } catch {}
  throw new Stop(400, "json");
}
const emailOf = d => {
  const e = typeof d.email === "string" ? d.email.trim().toLowerCase() : "";
  if (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Stop(400, "email");
  return e;
};
const keyOf = d => {
  if (typeof d.key !== "string" || !/^[0-9a-f]{64}$/.test(d.key)) throw new Stop(400, "key");
  return d.key;
};
// A name in any alphabet, 1 to 40 characters, with no control or direction characters.
const nameOf = d => {
  const n = typeof d.name === "string" ? d.name.trim().replace(/\s+/g, " ") : "";
  if (!n || [...n].length > 40 || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(n)) throw new Stop(400, "name");
  return n;
};
// A message of 2 to 1,000 characters. New lines stay, other control and direction characters go.
const textOf = d => {
  const s =
    typeof d.text === "string"
      ? d.text
          .replace(/\r\n?/g, "\n")
          .replace(/[^\P{Cc}\n\t]|[\u202a-\u202e\u2066-\u2069]/gu, "")
          .trim()
      : "";
  if ([...s].length < 2 || [...s].length > 1000) throw new Stop(400, "text");
  return s;
};
const rename = (env, id, name) => env.DB.prepare("UPDATE users SET name = ? WHERE id = ?").bind(name, id).run();
const recoveryCode = () => {
  const abc = "ABCDEFGHJKMNPQRSTVWXYZ23456789AB",
    b = crypto.getRandomValues(new Uint8Array(16));
  return [...b]
    .map(x => abc[x & 31])
    .join("")
    .replace(/(.{4})(?=.)/g, "$1-");
};
const plainCode = c =>
  String(c ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

async function open(env, userId) {
  const token = random(32);
  await env.DB.prepare("INSERT INTO sessions (hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sign(env, "session:" + token), userId, Date.now() + DAYS * 1440 * MINUTE)
    .run();
  return { "set-cookie": `${COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}` };
}
const CLOSED = { "set-cookie": `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0` };
const tokenOf = request =>
  (request.headers.get("cookie") ?? "").match(/(?:^|;\s*)__Host-session=([0-9a-f]{64})(?:;|$)/)?.[1];
async function who(request, env) {
  const token = tokenOf(request);
  if (!token) throw new Stop(401, "login");
  const user = await env.DB.prepare(
    "SELECT u.id, u.email, u.name, u.salt, u.hash FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires_at > ?",
  )
    .bind(await sign(env, "session:" + token), Date.now())
    .first();
  if (!user) throw new Stop(401, "login");
  return user;
}
const profile = async (env, user) => {
  const [choices, clothes] = await env.DB.batch([
    env.DB.prepare("SELECT kind, design FROM choices WHERE user_id = ?").bind(user.id),
    env.DB.prepare(
      "SELECT c.id, c.wardrobe, c.kind, c.name, c.whole, w.color, w.pattern FROM clothes c LEFT JOIN worn w ON w.id = c.id WHERE c.user_id = ? ORDER BY c.created_at",
    ).bind(user.id),
  ]);
  return {
    email: user.email,
    name: user.name,
    choices: Object.fromEntries(choices.results.map(x => [x.kind, x.design])),
    clothes: clothes.results.map(({ color, pattern, ...x }) => (color ? { ...x, color, pattern } : x)),
  };
};

// THE VISITORS' OWN CLOTHES. The browser cuts each photo out and makes it small. It is shown only to its owner.
const PICTURES = 20,
  LARGEST = 400000,
  LARGEST_WORN = 250000,
  ROOM = 350e6; // for one account, bytes for one picture on the rail, for one photo that a character wears, and for all of them
const typeOf = b =>
  b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
    ? "image/png"
    : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff
      ? "image/jpeg"
      : String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) === "RIFFWEBP"
        ? "image/webp"
        : null;
// Where the neck, the sleeves and the hem are in a photo, and what its cloth is like, as public/wrap.js works it out. Only what is known here is kept.
const CUT_OF = { tee: "tee", longtee: "longtee", sweater: "sweater", jacket: "jacket", coat: "coat", raincoat: "coat" };
function pointsOf(d, kind) {
  const num = (x, a, b) => {
      if (typeof x !== "number" || !(x >= a && x <= b)) throw new Stop(400, "points");
      return Math.round(x * 1000) / 1000;
    },
    nums = (v, n, a, b) => {
      if (!Array.isArray(v) || v.length !== n) throw new Stop(400, "points");
      return v.map(x => num(x, a, b));
    },
    at = v => nums(v, 2, -100, 1100),
    side = s => ({
      ...Object.fromEntries(["nl", "shoulder", "outer", "inner", "pit", "hem"].map(k => [k, at(s?.[k])])),
      out: nums(s?.out, 11, -1000, 1000),
      wide: num(s?.wide, 0, 1000),
    });
  if (d?.cut !== CUT_OF[kind] || !Array.isArray(d.places) || d.places.length > 4) throw new Stop(400, "points");
  return {
    cut: d.cut,
    left: side(d.left),
    right: side(d.right),
    neck: at(d.neck),
    pointed: d.pointed === true,
    mid: nums(d.mid, 3, 0, 255),
    places: d.places.map(at),
    tall: num(d.tall, 0.2, 3),
    same: d.same === true,
    collar: num(d.collar, 0, 1000),
    band: num(d.band, 0, 1000),
    bold: num(d.bold, 0, 1000),
    edge: num(d.edge, 0, 1),
  };
}
const HEAVY = LARGEST + 2 * LARGEST_WORN + 20000;
async function bytesOf(file, most) {
  if (!(file instanceof Blob)) throw new Stop(400, "picture");
  if (file.size > most) throw new Stop(413, "large");
  const data = new Uint8Array(await file.arrayBuffer()),
    type = typeOf(data);
  if (!type) throw new Stop(415, "picture");
  return { data, type };
}
// The picture alone is for the rail. In a form, "front" and "back" are the photos that a character wears, with their points.
async function addPicture({ request, env, url }) {
  const user = await who(request, env),
    q = url.searchParams,
    wardrobe = q.get("wardrobe"),
    kind = q.get("kind"),
    name = nameOf({ name: q.get("name") }),
    whole = +(q.get("whole") === "1");
  if (!SETS.includes(wardrobe) || !KINDS.includes(kind)) throw new Stop(400, "kind");
  const form = /^multipart\/form-data\b/.test(request.headers.get("content-type") ?? "");
  if (+(request.headers.get("content-length") ?? 0) > (form ? HEAVY : LARGEST)) throw new Stop(413, "large");
  let picture,
    worn = null;
  if (form) {
    let f, points;
    try {
      f = await request.formData();
      points = JSON.parse(f.get("points") ?? "null");
    } catch {
      throw new Stop(400, "form");
    }
    picture = await bytesOf(f.get("picture"), LARGEST);
    if (f.has("front")) {
      if (!Object.hasOwn(CUT_OF, kind) || whole) throw new Stop(400, "kind");
      const front = { ...(await bytesOf(f.get("front"), LARGEST_WORN)), points: pointsOf(points?.front, kind) },
        back = f.has("back")
          ? { ...(await bytesOf(f.get("back"), LARGEST_WORN)), points: pointsOf(points?.back, kind) }
          : null;
      worn = {
        front,
        back,
        color: front.points.mid
          .map(x => Math.round(x).toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase(),
        pattern: +front.points.same,
        size: front.data.length + (back?.data.length ?? 0),
      };
    }
  } else picture = await bytesOf(new Blob([await request.arrayBuffer()]), LARGEST);
  await limit(env, [["picture:" + user.id, 40, 60]]);
  const [mine, all] = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS n FROM clothes WHERE user_id = ?").bind(user.id),
    env.DB.prepare(
      "SELECT (SELECT COALESCE(SUM(size), 0) FROM clothes) + (SELECT COALESCE(SUM(size), 0) FROM worn) AS n",
    ),
  ]);
  if (mine.results[0].n >= PICTURES) throw new Stop(409, "full");
  if (all.results[0].n + picture.data.length + (worn?.size ?? 0) > ROOM) throw new Stop(507, "room");
  const id = "own-" + random(8),
    todo = [
      env.DB.prepare(
        "INSERT INTO clothes (id, user_id, wardrobe, kind, name, whole, type, size, picture, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).bind(
        id,
        user.id,
        wardrobe,
        kind,
        name,
        whole,
        picture.type,
        picture.data.length,
        picture.data.buffer,
        Date.now(),
      ),
    ];
  if (worn) {
    const { front, back, color, pattern, size } = worn;
    todo.push(
      env.DB.prepare(
        "INSERT INTO worn (id, user_id, color, pattern, size, front_points, front_type, front, back_points, back_type, back) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).bind(
        id,
        user.id,
        color,
        pattern,
        size,
        JSON.stringify(front.points),
        front.type,
        front.data.buffer,
        back && JSON.stringify(back.points),
        back?.type ?? null,
        back?.data.buffer ?? null,
      ),
    );
  }
  await env.DB.batch(todo);
  return reply(201, { id, wardrobe, kind, name, whole, ...(worn && { color: worn.color, pattern: worn.pattern }) });
}
// GET /api/clothes/own-…: the picture for the rail. /front and /back: the photos that a character wears, with their points in a header.
async function onePicture({ request, env, url }) {
  const user = await who(request, env),
    [id, side] = url.pathname.slice(13).split("/");
  if (request.method === "DELETE") {
    if (side) throw new Stop(404, "none");
    await env.DB.batch([
      env.DB.prepare("DELETE FROM worn WHERE id = ? AND user_id = ?").bind(id, user.id),
      env.DB.prepare("DELETE FROM clothes WHERE id = ? AND user_id = ?").bind(id, user.id),
      env.DB.prepare("DELETE FROM choices WHERE design = ? AND user_id = ?").bind(id, user.id),
    ]);
    return reply(200, {});
  }
  const x = await env.DB.prepare(
    side
      ? `SELECT ${side}_type AS type, ${side} AS picture, ${side}_points AS points, back IS NOT NULL AS both FROM worn WHERE id = ? AND user_id = ?`
      : "SELECT type, picture FROM clothes WHERE id = ? AND user_id = ?",
  )
    .bind(id, user.id)
    .first();
  if (!x?.picture) throw new Stop(404, "none");
  return new Response(new Uint8Array(x.picture), {
    headers: {
      ...HEADERS,
      "content-type": x.type,
      "cache-control": "private, max-age=2592000, immutable",
      "content-security-policy": "default-src 'none'",
      ...(side && { "x-points": x.points, "x-back": String(x.both) }),
    },
  });
}

// A NEW PASSWORD BY EMAIL. It works once the Worker has a "send_email" binding named EMAIL and a variable MAIL_FROM, an address of a domain in Cloudflare Email Service. Until then the app does not offer it.
const canMail = env => !!(env.EMAIL && env.MAIL_FROM),
  CODE_MINUTES = 30;
const LETTER = {
  en: code => [
    "Your Wear code: " + code,
    `Hi!\n\nHere's your code for a new password: ${code}\n\nIt works once, for the next ${CODE_MINUTES} minutes. Type it at https://mywear.pages.dev under "Forgot your password?".\n\nDidn't ask for it? Then just ignore this email. Your password stays the same.\n\nWear`,
  ],
  fa: code => [
    "کد Wear تو: " + code,
    `سلام!\n\nاین کد رو برای گذاشتن رمز تازه لازم داری: ${code}\n\nفقط یه بار و تا ۳۰ دقیقه کار می‌کنه. توی https://mywear.pages.dev قسمت «رمزت یادت رفته؟» بنویسش.\n\nاگه تو نخواسته بودی، این ایمیل رو نادیده بگیر. رمزت عوض نمی‌شه.\n\nWear`,
  ],
};
async function mailCode(env, email, language) {
  const user = await env.DB.prepare("SELECT id, email FROM users WHERE email = ?").bind(email).first();
  if (!user) return;
  const code = recoveryCode().slice(0, 9),
    [subject, text] = LETTER[language](code);
  await env.DB.prepare(
    "INSERT INTO resets (user_id, hash, expires_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET hash = excluded.hash, expires_at = excluded.expires_at",
  )
    .bind(user.id, await sign(env, "reset:" + user.id + plainCode(code)), Date.now() + CODE_MINUTES * MINUTE)
    .run();
  await env.EMAIL.send({ from: { email: env.MAIL_FROM, name: "Wear" }, to: user.email, subject, text });
}

// THE MORNING MESSAGE. The server only knocks: an empty push at the chosen time. The phone itself then gets the weather and writes the message (sw.js), so no place is kept here.
// VAPID is a secret with a P-256 private key as JWK. The five-minute cron trigger calls "scheduled" below.
const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const b64 = b =>
    btoa(String.fromCharCode(...new Uint8Array(b)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
  un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const publicKey = jwk => b64(Uint8Array.of(4, ...un64(jwk.x), ...un64(jwk.y)));
async function pass(env, origin) {
  const jwk = JSON.parse(env.VAPID),
    k = await crypto.subtle.importKey(
      "jwk",
      { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d },
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign"],
    ),
    part = x => b64(enc.encode(JSON.stringify(x))),
    head =
      part({ typ: "JWT", alg: "ES256" }) +
      "." +
      part({ aud: origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: HOME });
  return `vapid t=${head}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(head)))}, k=${publicKey(jwk)}`;
}
const offset = (zone, at) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(at)
      .map(x => [x.type, +x.value]),
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at / 1000) * 1000;
};
// The next time that a clock in that zone shows this hour, also when the clocks change in between.
export function nextTime(hour, minute, zone, now = Date.now()) {
  const local = new Date(now + offset(zone, now));
  for (let d = 0; ; d++) {
    const want = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d, hour, minute);
    let at = want - offset(zone, want);
    at = want - offset(zone, at);
    if (at > now + 30000) return at;
  }
}
const endpointOf = d => {
  let u;
  try {
    u = new URL(d.endpoint);
  } catch {}
  if (!u || u.protocol !== "https:" || u.port || u.username || !PUSH_HOSTS.test(u.hostname) || d.endpoint.length > 1500)
    throw new Stop(400, "endpoint");
  return u.href;
};
async function knock(env, now = Date.now()) {
  if (!env.VAPID) return 0;
  const due = (
    await env.DB.prepare(
      "SELECT endpoint, hour, minute, zone, next_at FROM reminders WHERE next_at <= ? ORDER BY next_at LIMIT 40",
    )
      .bind(now)
      .all()
  ).results;
  if (!due.length) return 0;
  await env.DB.batch(
    due.map(x =>
      env.DB.prepare("UPDATE reminders SET next_at = ? WHERE endpoint = ?").bind(
        nextTime(x.hour, x.minute, x.zone, now),
        x.endpoint,
      ),
    ),
  );
  const passes = {},
    gone = [];
  await Promise.all(
    due
      .filter(x => now - x.next_at < 120 * MINUTE)
      .map(async x => {
        try {
          const { origin } = new URL(x.endpoint),
            r = await fetch(x.endpoint, {
              method: "POST",
              headers: { authorization: await (passes[origin] ??= pass(env, origin)), ttl: "7200", urgency: "high" },
              redirect: "manual",
            });
          if (r.status === 404 || r.status === 410) gone.push(x.endpoint);
          else if (!r.ok) console.warn("push", new URL(x.endpoint).hostname, r.status);
          await r.body?.cancel();
        } catch (e) {
          console.warn("push", e.message);
        }
      }),
  );
  if (gone.length)
    await env.DB.batch(gone.map(x => env.DB.prepare("DELETE FROM reminders WHERE endpoint = ?").bind(x)));
  return due.length;
}

const ROUTES = {
  "POST /api/signup": async ({ request, env, ip }) => {
    const d = await body(request),
      email = emailOf(d),
      key = keyOf(d),
      name = nameOf(d);
    await limit(env, [["signup:" + ip, 12, 60]]);
    const id = crypto.randomUUID(),
      salt = random(16),
      code = recoveryCode();
    const made = await env.DB.prepare(
      "INSERT INTO users (id, email, name, salt, hash, recovery, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING",
    )
      .bind(
        id,
        email,
        name,
        salt,
        await sign(env, salt + key),
        await sign(env, "recovery:" + id + plainCode(code)),
        Date.now(),
      )
      .run();
    if (!made.meta.changes) throw new Stop(409, "taken");
    return reply(201, { email, name, choices: {}, clothes: [], recovery: code }, await open(env, id));
  },
  "POST /api/login": async ({ request, env, ctx, ip }) => {
    const d = await body(request),
      email = emailOf(d),
      key = keyOf(d),
      name = d.name ? nameOf(d) : null,
      keys = await limit(env, [
        ["login:" + ip + email, 8, 15],
        ["login:" + ip, 40, 15],
        ["login:" + email, 30, 15],
      ]);
    const user = await env.DB.prepare("SELECT id, email, name, salt, hash FROM users WHERE email = ?")
        .bind(email)
        .first(),
      hash = await sign(env, (user?.salt ?? "none") + key);
    if (!user || !same(hash, user.hash)) throw new Stop(401, "wrong");
    if (name) {
      await rename(env, user.id, name);
      user.name = name;
    } // the login form can give a name too
    ctx.waitUntil(
      env.DB.prepare("DELETE FROM attempts WHERE key = ?")
        .bind(keys[0])
        .run()
        .then(() => tidy(env)),
    );
    return reply(200, await profile(env, user), await open(env, user.id));
  },
  // A new password with the recovery code, or with the code of an email. All older sessions end, and the code is replaced.
  "POST /api/recover": async ({ request, env, ip }) => {
    const d = await body(request),
      email = emailOf(d),
      key = keyOf(d);
    await limit(env, [
      ["recover:" + ip, 10, 60],
      ["recover:" + email, 20, 60],
    ]);
    const user = await env.DB.prepare("SELECT id, email, name, recovery FROM users WHERE email = ?")
        .bind(email)
        .first(),
      given = await sign(env, "recovery:" + (user?.id ?? "none") + plainCode(d.recovery));
    const mailed = await env.DB.prepare("SELECT hash FROM resets WHERE user_id = ? AND expires_at > ?")
        .bind(user?.id ?? "none", Date.now())
        .first(),
      byMail = same(await sign(env, "reset:" + (user?.id ?? "none") + plainCode(d.recovery)), mailed?.hash ?? "none");
    if (!user || !(same(given, user.recovery) || byMail)) throw new Stop(401, "code");
    const salt = random(16),
      code = recoveryCode(),
      done = await env.DB.batch([
        env.DB.prepare("UPDATE users SET salt = ?, hash = ?, recovery = ? WHERE id = ? AND recovery = ?").bind(
          salt,
          await sign(env, salt + key),
          await sign(env, "recovery:" + user.id + plainCode(code)),
          user.id,
          user.recovery,
        ),
        env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
        env.DB.prepare("DELETE FROM resets WHERE user_id = ?").bind(user.id),
      ]);
    if (!done[0].meta.changes) throw new Stop(401, "code");
    return reply(200, { ...(await profile(env, user)), recovery: code }, await open(env, user.id));
  },
  "GET /api/mail": async ({ env }) => reply(200, { on: canMail(env) }),
  // The answer is the same with and without an account, so nobody can ask who has one.
  "POST /api/forgot": async ({ request, env, ctx, ip }) => {
    const d = await body(request),
      email = emailOf(d);
    if (!canMail(env)) throw new Stop(503, "mail");
    await limit(env, [
      ["forgot:" + ip, 8, 60],
      ["forgot:" + email, 4, 60],
    ]);
    ctx.waitUntil(mailCode(env, email, d.lang === "fa" ? "fa" : "en").catch(e => console.error("mail", e.message)));
    return reply(200, {});
  },
  // Questions and suggestions, from the profile. With an account the name and the email address come along, for an answer. They are read in the table "messages".
  "POST /api/message": async ({ request, env, ip }) => {
    const d = await body(request),
      text = textOf(d),
      user = d.member === true ? await who(request, env) : null;
    await limit(env, [
      ["message:" + ip, 5, 60],
      ["messages:" + ip, 20, 1440],
      ["messages", 1000, 1440],
    ]);
    await env.DB.prepare("INSERT INTO messages (text, name, email, language, user_id) VALUES (?, ?, ?, ?, ?)")
      .bind(text, user?.name ?? null, user?.email ?? null, d.lang === "fa" ? "fa" : "en", user?.id ?? null)
      .run();
    return reply(201, {});
  },
  "PUT /api/clothes": addPicture,
  "GET /api/push": async ({ env }) => reply(200, { key: env.VAPID ? publicKey(JSON.parse(env.VAPID)) : null }),
  "PUT /api/push": async ({ request, env, ip }) => {
    const d = await body(request),
      endpoint = endpointOf(d);
    if (
      !Number.isInteger(d.hour) ||
      d.hour < 0 ||
      d.hour > 23 ||
      !Number.isInteger(d.minute) ||
      d.minute < 0 ||
      d.minute > 59 ||
      typeof d.zone !== "string" ||
      d.zone.length > 60
    )
      throw new Stop(400, "time");
    let at;
    try {
      at = nextTime(d.hour, d.minute, d.zone);
    } catch {
      throw new Stop(400, "time");
    }
    await limit(env, [["push:" + ip, 30, 60]]);
    await env.DB.prepare(
      "INSERT INTO reminders (endpoint, hour, minute, zone, next_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (endpoint) DO UPDATE SET hour = excluded.hour, minute = excluded.minute, zone = excluded.zone, next_at = excluded.next_at",
    )
      .bind(endpoint, d.hour, d.minute, d.zone, at)
      .run();
    return reply(200, { at });
  },
  "DELETE /api/push": async ({ request, env }) => {
    await env.DB.prepare("DELETE FROM reminders WHERE endpoint = ?")
      .bind(endpointOf(await body(request)))
      .run();
    return reply(200, {});
  },
  "POST /api/logout": async ({ request, env }) => {
    const token = tokenOf(request);
    if (token)
      await env.DB.prepare("DELETE FROM sessions WHERE hash = ?")
        .bind(await sign(env, "session:" + token))
        .run();
    return reply(200, {}, CLOSED);
  },
  "GET /api/me": async ({ request, env }) => reply(200, await profile(env, await who(request, env))),
  "PUT /api/name": async ({ request, env }) => {
    const user = await who(request, env),
      name = nameOf(await body(request));
    await rename(env, user.id, name);
    return reply(200, { name });
  },
  "PUT /api/choices": async ({ request, env }) => {
    const user = await who(request, env),
      list = Object.entries(await body(request));
    if (!list.length || list.length > 60 || !list.every(([k, v]) => choosable(k, v))) throw new Stop(400, "choices");
    await env.DB.batch(
      list.map(([k, v]) =>
        env.DB.prepare(
          "INSERT INTO choices (user_id, kind, design) VALUES (?, ?, ?) ON CONFLICT (user_id, kind) DO UPDATE SET design = excluded.design",
        ).bind(user.id, k, v),
      ),
    );
    return reply(200, {});
  },
  "DELETE /api/me": async ({ request, env, ip }) => {
    const user = await who(request, env),
      key = keyOf(await body(request));
    await limit(env, [["delete:" + ip, 10, 60]]);
    if (!same(await sign(env, user.salt + key), user.hash)) throw new Stop(401, "wrong");
    await env.DB.batch(
      [
        "DELETE FROM choices WHERE user_id = ?",
        "DELETE FROM worn WHERE user_id = ?",
        "DELETE FROM clothes WHERE user_id = ?",
        "DELETE FROM resets WHERE user_id = ?",
        "DELETE FROM messages WHERE user_id = ?",
        "DELETE FROM sessions WHERE user_id = ?",
        "DELETE FROM users WHERE id = ?",
      ].map(q => env.DB.prepare(q).bind(user.id)),
    );
    return reply(200, {}, CLOSED);
  },
};
// The app lives at mywear.pages.dev, which passes its requests on to this Worker (see /address). Visitors of the Worker's own address are sent there.
const HOME = "https://mywear.pages.dev";
const RETIRE = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("wear-")).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
`; // ends the service worker that an older visit left there
const moved = url =>
  url.pathname === "/sw.js"
    ? new Response(RETIRE, { headers: { "content-type": "text/javascript", ...HEADERS } })
    : url.pathname.startsWith("/api/")
      ? reply(410, { error: "moved" })
      : Response.redirect(HOME + url.pathname + url.search, 301);
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url),
      route =
        ROUTES[request.method + " " + url.pathname] ??
        (/^\/api\/clothes\/own-[0-9a-f]{16}(\/(front|back))?$/.test(url.pathname) &&
        ["GET", "DELETE"].includes(request.method)
          ? onePicture
          : undefined);
    if (url.hostname.endsWith(".workers.dev")) return moved(url);
    if (url.protocol === "http:" && !/^(localhost|127\.)/.test(url.hostname))
      return Response.redirect("https://" + url.host + url.pathname + url.search, 301);
    const language = url.pathname.match(/^\/(fa|en)\/?$/)?.[1];
    if (language) return Response.redirect(url.origin + "/?lang=" + language, 302); // short links to one language
    if (!url.pathname.startsWith("/api/")) {
      const file = await env.ASSETS.fetch(request);
      if (file.status !== 404) return file;
      const none = new Response(file.body, file);
      none.headers.set("cache-control", "no-store");
      return none;
    } // nothing missing is remembered
    try {
      if (!route) throw new Stop(404, "none");
      if (request.method !== "GET" && request.headers.get("origin") !== url.origin) throw new Stop(403, "origin");
      return await route({ request, env, ctx, url, ip: network(request.headers.get("cf-connecting-ip") ?? "local") });
    } catch (e) {
      if (e instanceof Stop) return reply(e.status, { error: e.message });
      console.error(e.stack ?? e);
      return reply(500, { error: "server" });
    }
  },
  async scheduled(event, env) {
    await knock(env);
  },
};
