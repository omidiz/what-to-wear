// What to wear in which weather. The page and its service worker (sw.js, for the morning message) share this file. The texts are in fa.js, the clothes in clothes.js.
const HOUR = 3600000,
  PERSIAN = /^fa\b/i.test(navigator.language);
let L = "en";
// place, unit, w: the weather, mine: the choices and settings, clothes: the visitor's own ones, occasion: "", "work", "sport" or "party".
const S = { place: null, unit: "C", w: null, mine: {}, clothes: [], name: null, occasion: "" };
const PERSIAN_TEXTS = new Map(Object.entries(FA)),
  t = (text, ...parts) =>
    (L === "fa" ? (PERSIAN_TEXTS.get(text) ?? text) : text).replace(/\{(\d)\}/g, (_, i) => parts[i]),
  D = n => (L === "fa" ? String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n));
const locale = () => (L === "fa" ? "fa-IR" : PERSIAN ? "en-GB" : navigator.language),
  latin = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
// An hour: at (ms), t (air, °C), f (feels like, °C), c (weather code), r (rain), s (snow), u (UV index), v (wind, km/h).
// Some people are always cold, others always warm, and sport warms everyone: for them it feels some degrees colder or warmer.
const shift = () => ({ cold: -4, warm: 4 })[S.mine.warmth] ?? 0,
  felt = x => x.f + shift() + (S.occasion === "sport" ? 5 : 0);
const modest = () => S.mine.modest === "yes" && set() !== "children";
// The clothes for some hours, each with the test for the hours that need it.
function choose(real) {
  const hours = real.map(x => ({ ...x, f: felt(x) }));
  const cold = Math.min(...hours.map(x => x.f)),
    hot = Math.max(...hours.map(x => x.f)),
    rain = hours.filter(x => x.r).length,
    snow = hours.some(x => x.s),
    calm = Math.max(...hours.map(x => x.v)) < 45,
    all = () => true,
    wear = [];
  if (cold < 6 || snow) wear.push(["coat", x => x.f < 11 || x.s]);
  else if (rain && cold < 17) wear.push(["raincoat", x => x.r || x.f < 13]);
  else if (cold < 15) wear.push(["jacket", x => x.f < 16]);
  if (rain && calm) wear.push(["umbrella", x => x.r]);
  if (cold < 13) wear.push(["sweater", x => x.f < 14]);
  if (hot >= 14 || cold >= 13) wear.push([hot >= 21 ? "tee" : "longtee", all]);
  const bare = hot >= 25 && cold >= 16;
  wear.push([bare ? "shorts" : "jeans", all], [snow || rain > 2 ? "boots" : bare ? "sandals" : "shoes", all]);
  if (hours.some(x => x.u >= 6)) wear.push(["sunhat", x => x.u >= 5]);
  if (cold < 5) wear.push(["scarf", x => x.f < 8]);
  if (cold < 1) wear.push(["woolhat", x => x.f < 4]);
  if (modest()) {
    for (const x of wear)
      if (x[0] === "shorts") x[0] = "jeans";
      else if (x[0] === "tee" && set() === "women") x[0] = "tunic";
    if (set() === "women") wear.push(["headscarf", all]);
  }
  return wear.map(([key, test]) => [key, hours.map(test)]).filter(([, on]) => on.includes(true));
}
const localHour = (w, at) => (at / 1000 + w.off) / 3600,
  hourAt = (w, at) => ((Math.floor(localHour(w, at)) % 24) + 24) % 24,
  dayAt = (w, at) => Math.floor(localHour(w, at) / 24);
const between = (w, now, day, from, to) =>
  w.hours.filter(x => dayAt(w, x.at) === day && hourAt(w, x.at) >= from && hourAt(w, x.at) < to && x.at + HOUR > now);
// The rest of today, from 9 PM on tomorrow: each item with the hours to wear it.
function plan(w, now) {
  const late = hourAt(w, now) >= 21,
    hours = between(w, now, dayAt(w, now) + (late ? 1 : 0), 6, 23);
  if (!hours.length) return null;
  const items = choose(hours).map(([key, on]) => {
    const first = on.indexOf(true),
      last = on.lastIndexOf(true);
    let off = null;
    if (first === 0) {
      const a = on.indexOf(false);
      let b = a;
      while (b < last && !on[b]) b++;
      if (a > 0 && a < last && b - a >= 3) off = [hours[a].at, hours[b].at];
    }
    return {
      key,
      open: first === 0,
      last: last === hours.length - 1,
      from: hours[first].at,
      till: hours[last].at + HOUR,
      off,
      worn: first === 0 && hours[0].at <= now,
    };
  });
  return { late, hours, items: [...items.filter(x => x.open), ...items.filter(x => !x.open)] };
}
// The next 3 parts of the day, each with those clothes of its day that are needed then.
function dayParts(w, now) {
  const out = [],
    today = dayAt(w, now);
  for (const day of [today, today + 1]) {
    const all = between(w, now, day, 6, 23);
    if (!all.length) continue;
    const worn = choose(all);
    for (const [name, from, to] of [
      ["Morning", 6, 12],
      ["Afternoon", 12, 18],
      ["Evening", 18, 23],
    ]) {
      const inPart = all.map(x => hourAt(w, x.at) >= from && hourAt(w, x.at) < to),
        hours = all.filter((_, i) => inPart[i]);
      if (hours.length && out.length < 3)
        out.push({
          name: day > today ? "Tomorrow " + name.toLowerCase() : name,
          hours,
          keys: worn.filter(([, on]) => on.some((yes, i) => yes && inPart[i])).map(x => x[0]),
        });
    }
  }
  return out;
}
const wordFor = c =>
  c === 0
    ? "Clear skies"
    : c === 1
      ? "Mostly clear"
      : c === 2
        ? "A bit cloudy"
        : c === 3
          ? "Cloudy"
          : c <= 48
            ? "Foggy"
            : [56, 57, 66, 67].includes(c)
              ? "Freezing rain"
              : c <= 57
                ? "Drizzly"
                : c === 61
                  ? "Light rain"
                  : c === 65
                    ? "Heavy rain"
                    : c <= 67
                      ? "Rainy"
                      : c <= 69
                        ? "Sleet"
                        : c === 71
                          ? "Light snow"
                          : c === 75
                            ? "Heavy snow"
                            : c <= 77
                              ? "Snowy"
                              : c <= 82
                                ? "Showers"
                                : c <= 86
                                  ? "Snow showers"
                                  : "Thunderstorm";

// Numbers in Persian text keep their own direction: \u2066 starts and \u2069 ends a left-to-right part.
const degrees = c => Math.round(S.unit === "F" ? c * 1.8 + 32 : c),
  ltr = s => (L === "fa" ? "\u2066" + D(s) + "\u2069" : s),
  deg = (c, unit = "") => ltr(degrees(c) + "°" + unit);
let twelve;
const hours12 = () => {
  twelve = L !== "fa" && new Intl.DateTimeFormat(locale(), { hour: "numeric" }).resolvedOptions().hour12;
};
const clock = (h, bare) =>
  L === "fa" ? D(h) : twelve ? (h % 12 || 12) + (bare ? "" : h % 24 < 12 ? " AM" : " PM") : h + (bare ? "" : ":00");
const span = (a, b) =>
  L === "fa" ? `ساعت ${D(a)} تا ${D(b)}` : clock(a, !twelve || a < 12 === b % 24 < 12) + "–" + clock(b);
const when = (x, w) => {
  const h = ms => hourAt(w, ms);
  return x.off
    ? t("Off {0}", span(h(x.off[0]), h(x.off[1])))
    : x.open && x.last
      ? t("All day")
      : x.open
        ? t("Till {0}", clock(h(x.till)))
        : x.last
          ? t("From {0}", clock(h(x.from)))
          : span(h(x.from), h(x.till));
};
// The chosen designs, one for each kind in each wardrobe, and others for an occasion where the choice does not suit it.
const SETS = { women: "Women", men: "Men", children: "Children" },
  set = () => S.mine.wardrobe ?? "women",
  title = kind => t(WARDROBE[kind].title[set()] ?? WARDROBE[kind].title);
let draft = null; // a piece of the visitor's own that is just being added
const guests = new Map(); // clothes of others, from the looks they posted: see app/explore.js
const own = id => (draft?.id === id ? draft : (S.clothes.find(x => x.id === id) ?? guests.get(id))),
  look = id => {
    const mine = own(id);
    if (mine) return [id, mine.name, mine.whole ? "whole" : undefined];
    const [name, whole] = [NAMES[id]].flat();
    return [id, t(name), whole];
  };
const suits = id => !modest() || !BARE.includes(id),
  suited = (kind, occasion = S.occasion) => (OCCASIONS[occasion]?.[set()]?.[kind]?.split(" ") ?? []).filter(suits);
const list = kind => {
  const every = WARDROBE[kind][set()] ?? WARDROBE[kind].women,
    all = every.some(suits) ? every.filter(suits) : [...every];
  if (kind === "tee" && modest()) all.push("bandshirt");
  return [
    ...new Set([
      ...suited(kind),
      ...all,
      ...S.clothes.filter(x => x.kind === kind && x.wardrobe === set()).map(x => x.id),
    ]),
  ].map(look);
};
const kept = (kind, occasion) => {
  const id = S.mine[[set(), occasion, kind].filter(Boolean).join(".")];
  return id && (own(id) || (NAMES[id] && suits(id))) ? id : undefined;
};
const chosen = kind => {
  const id = kept(kind) ?? (NAMES[S.mine[kind]] ? S.mine[kind] : undefined);
  return id && look(id);
};
const picked = kind => !!(S.mine[set() + "." + kind] ?? S.mine[kind]);
const design = kind => {
  const id = chosen(kind)?.[0],
    fit = suited(kind);
  return look(
    (S.occasion && kept(kind, S.occasion)) ||
      (!fit.length || own(id) || fit.includes(id) ? id : fit[0]) ||
      list(kind)[0][0],
  );
};
const ORDER = [
  "raincoat",
  "coat",
  "jacket",
  "sweater",
  "longtee",
  "tee",
  "tunic",
  "jeans",
  "shorts",
  "boots",
  "shoes",
  "sandals",
  "headscarf",
  "umbrella",
  "scarf",
  "woolhat",
  "sunhat",
];
const dress = items =>
  items
    .filter(x => !["jeans", "shorts"].includes(x.key) || !items.some(y => design(y.key)[2] === "whole"))
    .sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
// One short line of advice.
function advice(items, hours, w) {
  const has = k => items.some(x => x.key === k),
    wet = hours.findIndex(x => x.r),
    jacket = items.find(x => x.key === "jacket");
  if (hours.some(x => x.s)) return t("Snow day! Bundle up.");
  if (has("umbrella"))
    return wet > 0
      ? t("Rain's coming around {0}. Grab an umbrella!", clock(hourAt(w, hours[wet].at)))
      : t("Grab an umbrella!");
  if (has("woolhat") || has("scarf")) return t("Brr! Bundle up.");
  if (has("coat")) return t("It's a cold one. Grab your coat!");
  if (has("raincoat")) return t("Might get wet. Throw on a raincoat.");
  if (jacket)
    return t(jacket.open === false || jacket.last === false ? "Take a jacket, just in case." : "It's jacket weather!");
  if (has("sunhat")) return t("Hot and sunny. Dress light, grab a hat.");
  return t(
    has("shorts") || has("sandals") || (S.mine.modest === "yes" && has("tunic"))
      ? "It's warm out. Dress light!"
      : has("sweater")
        ? "A sweater will do."
        : "You're good without a jacket.",
  );
}
// The lowest and highest temperature of some hours: of the air, or how it feels.
const range = (hours, feels) => {
  const f = hours.map(x => (feels ? x.f : (x.t ?? x.f))),
    lo = degrees(Math.min(...f)),
    hi = degrees(Math.max(...f));
  return lo === hi
    ? ltr(hi + "°")
    : ltr(String(lo)) + (L === "fa" ? " تا " : lo < 0 || hi < 0 ? " to " : "–") + ltr(hi + "°");
};
const skyOf = hours => {
  const wet = hours.find(x => x.s) ?? hours.find(x => x.r);
  return t(wet ? (wet.c < 51 ? "Might rain" : wordFor(wet.c)) : wordFor(hours[hours.length >> 1].c));
};
// The views: the whole day while more than one part of it is left, then the next 3 parts.
function views(w, now) {
  const p = plan(w, now),
    parts = dayParts(w, now).map(q => ({ name: q.name, hours: q.hours, items: q.keys.map(key => ({ key })) }));
  if (!p) return parts;
  const day = {
      name: p.late ? "Tomorrow" : "Today",
      hours: p.hours,
      items: p.items.map(x => ({ ...x, time: when(x, w) })),
    },
    left = parts.filter(q => !q.name.startsWith("Tomorrow")).length;
  if (p.late) {
    parts.splice(left, 0, day);
    return parts.slice(0, 4);
  }
  return left > 1 ? [day, ...parts] : parts;
}
const within = ms => AbortSignal.timeout?.(ms); // older browsers wait as long as it takes
const get = async (url, signal) => {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
};
const isSnow = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
// The weather of a moment between two hours of a forecast.
function moment(hours, now) {
  const i = hours.filter(x => x.at <= now).length - 1,
    a = hours[i] ?? hours[0],
    b = hours[i + 1];
  if (i < 0 || !b) return a;
  const part = (now - a.at) / (b.at - a.at),
    mix = k => a[k] + (b[k] - a[k]) * part;
  return { ...a, t: mix("t"), f: mix("f") };
}
async function openMeteo(p, days) {
  const d = await get(
      `https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}&current=temperature_2m,apparent_temperature,weather_code&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index&forecast_days=${days}&timezone=auto&timeformat=unixtime`,
      within(7000),
    ),
    q = d.hourly,
    c = d.current;
  // Rain, its chance, its kind and the UV index are given for the hour before each time: read them at i + 1. Clouds and fog are of the moment itself.
  const kind = i => {
    const a = q.weather_code[i],
      b = q.weather_code[i + 1] ?? a;
    return a >= 51 || b >= 51 ? b : a;
  };
  return {
    off: d.utc_offset_seconds,
    zone: d.timezone,
    now: { t: c.temperature_2m, f: c.apparent_temperature, c: c.weather_code },
    hours: q.time.map((s, i) => {
      const wet = (q.precipitation_probability[i + 1] ?? 0) >= 50 || (q.precipitation[i + 1] ?? 0) >= 0.3,
        c = kind(i),
        snow = isSnow(c);
      return {
        at: s * 1000,
        t: q.temperature_2m?.[i],
        f: q.apparent_temperature[i],
        c,
        r: wet && !snow,
        s: snow,
        u: q.uv_index[i + 1] ?? q.uv_index[i] ?? 0,
        v: q.wind_speed_10m[i] ?? 0,
      };
    }),
  };
}
async function metNorway(p) {
  // the second source. How warm it feels is worked out from the air, its damp and the wind
  const d = await get(
      `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat.toFixed(2)}&lon=${p.lon.toFixed(2)}`,
      within(7000),
    ),
    now = Date.now();
  const code = s =>
    /thunder/.test(s)
      ? 95
      : /snow/.test(s)
        ? /light/.test(s)
          ? 71
          : /heavy/.test(s)
            ? 75
            : 73
        : /sleet/.test(s)
          ? 68
          : /rain/.test(s)
            ? /light/.test(s)
              ? 61
              : /heavy/.test(s)
                ? 65
                : 63
            : /fog/.test(s)
              ? 45
              : /partly/.test(s)
                ? 2
                : /fair/.test(s)
                  ? 1
                  : /clear/.test(s)
                    ? 0
                    : 3;
  const all = d.properties.timeseries.map(x => {
    const a = x.data.instant.details,
      t = a.air_temperature,
      v = a.wind_speed ?? 0,
      n = x.data.next_1_hours ?? x.data.next_6_hours,
      c = code(n?.summary?.symbol_code ?? ""),
      damp = ((a.relative_humidity ?? 60) / 100) * 6.105 * Math.exp((17.27 * t) / (237.7 + t));
    return {
      at: Date.parse(x.time),
      t,
      f: t + 0.33 * damp - 0.7 * v - 4,
      c,
      r: (n?.details?.precipitation_amount ?? 0) >= (x.data.next_1_hours ? 0.3 : 1) && !isSnow(c),
      s: isSnow(c),
      u: 0,
      v: v * 3.6,
    };
  });
  const zone = p.zone ?? (p.here ? Intl.DateTimeFormat().resolvedOptions().timeZone : null),
    off = zone
      ? Math.round((Date.parse(new Date(now).toLocaleString("en-US", { timeZone: zone }) + " UTC") - now) / 60000) * 60
      : Math.round(p.lon / 15) * 3600;
  return { off, now: moment(all, now), hours: all };
}
// A source that does not answer in 7 seconds counts as failed, so the second one gets its turn.
async function forecast(p, days = 3) {
  let w;
  try {
    w = await openMeteo(p, days);
  } catch {
    w = await metNorway(p);
  }
  return { ...w, got: Date.now(), hours: w.hours.filter(x => typeof x.f === "number").slice(0, days * 24) };
}
