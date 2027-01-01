// What the parts of the API share: answers, the session, limits, and reading what is sent.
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
// Once a limit is reached nothing more is written, so that nobody can use up the writes of a day. Each attempt is written before it is counted, so that many at the same moment do not get past.
async function limit(env, rules) {
  const now = Date.now(),
    keys = await Promise.all(rules.map(([name]) => sign(env, "limit:" + name))),
    full = async more =>
      (
        await env.DB.batch(
          rules.map(([, , minutes], i) =>
            env.DB.prepare("SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?").bind(
              keys[i],
              now - minutes * MINUTE,
            ),
          ),
        )
      ).some((c, i) => c.results[0].n + more > rules[i][1]);
  if (await full(1)) throw new Stop(429, "wait");
  await env.DB.batch(keys.map(k => env.DB.prepare("INSERT INTO attempts (key, at) VALUES (?, ?)").bind(k, now)));
  if (await full(0)) throw new Stop(429, "wait");
  return keys;
}
// The same for what is not a secret to guess: once the limit is reached nothing more is written, so that nobody can use up the writes of a day.
async function calm(env, name, most, minutes) {
  const key = await sign(env, "limit:" + name),
    now = Date.now(),
    x = await env.DB.prepare("SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?")
      .bind(key, now - minutes * MINUTE)
      .first();
  if (x.n >= most) throw new Stop(429, "wait");
  await env.DB.prepare("INSERT INTO attempts (key, at) VALUES (?, ?)").bind(key, now).run();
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
const typeOf = b =>
  b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
    ? "image/png"
    : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff
      ? "image/jpeg"
      : String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) === "RIFFWEBP"
        ? "image/webp"
        : null;
async function bytesOf(file, most) {
  if (!(file instanceof Blob)) throw new Stop(400, "picture");
  if (file.size > most) throw new Stop(413, "large");
  const data = new Uint8Array(await file.arrayBuffer()),
    type = typeOf(data);
  if (!type) throw new Stop(415, "picture");
  return { data, type };
}
export {
  COOKIE,
  DAYS,
  MINUTE,
  enc,
  HEADERS,
  hex,
  random,
  reply,
  network,
  Stop,
  sign,
  same,
  limit,
  calm,
  tidy,
  body,
  tokenOf,
  who,
  typeOf,
  bytesOf,
};
