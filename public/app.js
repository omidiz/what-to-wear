// The app: login, choosing the clothes, and the outfit of the day. The clothes are in clothes.js, the background in sky.js, the server in src/worker.js.
const HOUR = 3600000;
// The language: that of the address (?lang=fa), else the one chosen here before, else that of the browser. The texts are in fa.js.
const LANGS = { en: "English", fa: "فارسی" }, PERSIAN = /^fa\b/i.test(navigator.language);
let L = (() => { let kept; try { kept = JSON.parse(localStorage.getItem("wear.lang")); } catch {} return [new URLSearchParams(location.search).get("lang"), kept].find(x => LANGS[x]) ?? (PERSIAN ? "fa" : "en"); })();
const PERSIAN_TEXTS = new Map(Object.entries(FA)), t = (text, ...parts) => (L === "fa" ? PERSIAN_TEXTS.get(text) ?? text : text).replace(/\{(\d)\}/g, (_, i) => parts[i]), D = n => L === "fa" ? String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n);
const locale = () => L === "fa" ? "fa-IR" : PERSIAN ? "en-GB" : navigator.language, latin = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
// An hour: at (ms), f (feels like, °C), c (weather code), r (rain), s (snow), u (UV index), v (wind, km/h).
// The clothes for some hours, each with the test for the hours that need it.
function choose(hours) {
  const cold = Math.min(...hours.map(x => x.f)), hot = Math.max(...hours.map(x => x.f)), rain = hours.filter(x => x.r).length, snow = hours.some(x => x.s), calm = Math.max(...hours.map(x => x.v)) < 45, all = () => true, wear = [];
  if (cold < 6 || snow) wear.push(["coat", x => x.f < 11 || x.s]); else if (rain && cold < 17) wear.push(["raincoat", x => x.r || x.f < 13]); else if (cold < 15) wear.push(["jacket", x => x.f < 16]);
  if (rain && calm) wear.push(["umbrella", x => x.r]);
  if (cold < 13) wear.push(["sweater", x => x.f < 14]);
  if (hot >= 14 || cold >= 13) wear.push([hot >= 21 ? "tee" : "longtee", all]);
  const bare = hot >= 25 && cold >= 16; wear.push([bare ? "shorts" : "jeans", all], [snow || rain > 2 ? "boots" : bare ? "sandals" : "shoes", all]);
  if (hours.some(x => x.u >= 6)) wear.push(["sunhat", x => x.u >= 5]);
  if (cold < 5) wear.push(["scarf", x => x.f < 8]);
  if (cold < 1) wear.push(["woolhat", x => x.f < 4]);
  return wear.map(([key, test]) => [key, hours.map(test)]).filter(([, on]) => on.includes(true));
}
const localHour = (w, at) => (at / 1000 + w.off) / 3600, hourAt = (w, at) => ((Math.floor(localHour(w, at)) % 24) + 24) % 24, dayAt = (w, at) => Math.floor(localHour(w, at) / 24);
const between = (w, now, day, from, to) => w.hours.filter(x => dayAt(w, x.at) === day && hourAt(w, x.at) >= from && hourAt(w, x.at) < to && x.at + HOUR > now);
// The rest of today, from 9 PM on tomorrow: each item with the hours to wear it.
function plan(w, now) {
  const late = hourAt(w, now) >= 21, hours = between(w, now, dayAt(w, now) + (late ? 1 : 0), 6, 23); if (!hours.length) return null;
  const items = choose(hours).map(([key, on]) => { const first = on.indexOf(true), last = on.lastIndexOf(true); let off = null;
    if (first === 0) { const a = on.indexOf(false); let b = a; while (b < last && !on[b]) b++; if (a > 0 && a < last && b - a >= 3) off = [hours[a].at, hours[b].at]; }
    return { key, open: first === 0, last: last === hours.length - 1, from: hours[first].at, till: hours[last].at + HOUR, off, worn: first === 0 && hours[0].at <= now }; });
  return { late, hours, items: [...items.filter(x => x.open), ...items.filter(x => !x.open)] };
}
// The next 3 parts of the day, each with those clothes of its day that are needed then.
function dayParts(w, now) {
  const out = [], today = dayAt(w, now);
  for (const day of [today, today + 1]) { const all = between(w, now, day, 6, 23); if (!all.length) continue; const worn = choose(all);
    for (const [name, from, to] of [["Morning", 6, 12], ["Afternoon", 12, 18], ["Evening", 18, 23]]) { const inPart = all.map(x => hourAt(w, x.at) >= from && hourAt(w, x.at) < to), hours = all.filter((_, i) => inPart[i]);
      if (hours.length && out.length < 3) out.push({ name: day > today ? "Tomorrow " + name.toLowerCase() : name, hours, keys: worn.filter(([, on]) => on.some((yes, i) => yes && inPart[i])).map(x => x[0]) }); } }
  return out;
}
const wordFor = c => (c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : [56, 57, 66, 67].includes(c) ? "Freezing rain" : c <= 57 ? "Drizzle" : c === 61 ? "Light rain" : c === 65 ? "Heavy rain" : c <= 67 ? "Rain" : c === 71 ? "Light snow" : c === 75 ? "Heavy snow" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");

const $ = id => document.getElementById(id), read = (k, f) => { try { return JSON.parse(localStorage.getItem("wear." + k)) ?? f; } catch { return f; } }, save = (k, v) => { try { localStorage.setItem("wear." + k, JSON.stringify(v)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), tongue = () => L === "fa" ? "fa" : PERSIAN ? "en" : navigator.language.slice(0, 2);
const S = { place: read("place", null), unit: read("unit", L !== "fa" && /-(US|LR|KY|BS|BZ|PW|FM|MH)\b/.test(navigator.language) ? "F" : "C"), w: read("w3", null), mine: read("mine", {}), name: read("name", null) };
const AIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/></svg>';
$("here").innerHTML = AIM; const FACE = $("me").innerHTML;
const link = (to, name) => `<a href="${to}">${name}</a>`, credit = () => t("Weather: {0} and {1} (CC BY 4.0). Places: {0}, {2} and {3}. They get only what you type and your place, rounded to about 1 km.", link("https://open-meteo.com/", "Open-Meteo"), link("https://www.met.no/en", "MET Norway"), link("https://www.naturalearthdata.com/", "Natural Earth"), link("https://www.bigdatacloud.com/", "BigDataCloud"));
// Numbers in Persian text keep their own direction: \u2066 starts and \u2069 ends a left-to-right part.
const degrees = c => Math.round(S.unit === "F" ? c * 1.8 + 32 : c), ltr = s => L === "fa" ? "\u2066" + D(s) + "\u2069" : s, deg = (c, unit = "") => ltr(degrees(c) + "°" + unit);
let twelve; const hours12 = () => { twelve = L !== "fa" && new Intl.DateTimeFormat(locale(), { hour: "numeric" }).resolvedOptions().hour12; };
const clock = (h, bare) => L === "fa" ? D(h) : (twelve ? (h % 12 || 12) + (bare ? "" : h % 24 < 12 ? " AM" : " PM") : h + (bare ? "" : ":00"));
const span = (a, b) => L === "fa" ? `ساعت ${D(a)} تا ${D(b)}` : clock(a, !twelve || a < 12 === b % 24 < 12) + "–" + clock(b);
const when = (x, w) => { const h = ms => hourAt(w, ms); return x.off ? t("Off {0}", span(h(x.off[0]), h(x.off[1]))) : x.open && x.last ? t("All day") : x.open ? t("Till {0}", clock(h(x.till))) : x.last ? t("From {0}", clock(h(x.from))) : span(h(x.from), h(x.till)); };
// The chosen designs. A dress takes the place of trousers and shorts.
const SETS = { women: "Women", men: "Men" }, set = () => S.mine.wardrobe ?? "women", title = kind => t(WARDROBE[kind].title[set()] ?? WARDROBE[kind].title), list = kind => WARDROBE[kind][set()].map(id => { const [name, whole] = [NAMES[id]].flat(); return [id, t(name), whole]; });
const chosen = kind => list(kind).find(x => x[0] === (S.mine[set() + "." + kind] ?? S.mine[kind])), design = kind => chosen(kind) ?? list(kind)[0], ORDER = ["raincoat", "coat", "jacket", "sweater", "longtee", "tee", "jeans", "shorts", "boots", "shoes", "sandals", "umbrella", "scarf", "woolhat", "sunhat"];
const dress = items => items.filter(x => !["jeans", "shorts"].includes(x.key) || !items.some(y => design(y.key)[2] === "whole")).sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
let hung = new Set();   // what hangs already stays still, the rest slides in
// The rows of a rail: how many hang in each, and how high they are. On a phone the outfit gets one row of two large pieces.
function rows(n, top) {
  const W = Math.min(top.width, document.documentElement.clientWidth), cols = W / n >= 150 ? n : n > 3 ? Math.ceil(n / 2) : n, even = Array.from({ length: Math.ceil(n / cols) }, (_, i) => Math.min(cols, n - i * cols));
  const size = list => { const full = list.map(c => Math.min(W * .97 / Math.max(c, list.length > 1 ? 2 : 1) * 1.2, 430)), fit = Math.min(1, (top.height - list.length * 66) / full.reduce((a, b) => a + b)); return list.map((c, i) => [c, Math.max(Math.min(128, full[i]), full[i] * fit)]); };
  const same = (() => { const h = Math.max(128, Math.min(W * .97 / cols * 1.2, top.height / even.length - 66, 430)); return even.map(c => [c, h]); })(), big = { 3: [2, 1], 4: [2, 2], 5: [2, 3], 7: [3, 4] }[n];
  if (!top.outfit || W >= 560 || !big) return same; const other = size(big); return other[0][1] > same[0][1] * 1.08 ? other : same;
}
const rails = (items, make, top) => { let i = 0; return rows(items.length, top).map(([n, h]) => `<div class="rail" style="--h:${h.toFixed()}px;--b:${Math.max(4, h * .019).toFixed(1)}px${innerWidth < 560 ? ";--t:15px" : ""}">${items.slice(i, i += n).map((x, k) => make(x, i - n + k, h)).join("")}</div>`).join(""); };
let sign = "";
function hang(items, height) { const now = new Set(), key = items.map(x => design(x.key)[0] + (x.time ?? "")).join() + document.documentElement.clientWidth + "x" + innerHeight; if (key === sign) return; sign = key;
  $("rails").innerHTML = rails(items, (x, i, h) => { const [art, name] = design(x.key); now.add(art); return `<button class="item${hung.has(art) ? "" : " fresh"}" style="--i:${i}" data-kind="${x.key}" aria-haspopup="dialog">${pic(art, h)}<b>${name}</b>${x.time ? `<span>${x.time}</span>` : ""}</button>`; }, { width: 1500, height, outfit: true }); hung = now; }

// One short line of advice.
function advice(items, hours, w) {
  const has = k => items.some(x => x.key === k), wet = hours.findIndex(x => x.r), jacket = items.find(x => x.key === "jacket");
  if (hours.some(x => x.s)) return t("Wrap up for snow.");
  if (has("umbrella")) return wet > 0 ? t("Rain from {0}. Take an umbrella.", clock(hourAt(w, hours[wet].at))) : t("Take an umbrella.");
  if (has("woolhat") || has("scarf")) return t("Wrap up warm."); if (has("coat")) return t("Wear a warm coat."); if (has("raincoat")) return t("Wear a raincoat.");
  if (jacket) return t(jacket.open === false || jacket.last === false ? "Bring a jacket." : "Wear a jacket."); if (has("sunhat")) return t("Dress light, wear a hat."); return t(has("shorts") ? "Dress light." : has("sweater") ? "A sweater is enough." : "No jacket needed.");
}
const range = hours => { const f = hours.map(x => x.f), lo = degrees(Math.min(...f)), hi = degrees(Math.max(...f)); return lo === hi ? ltr(hi + "°") : ltr(String(lo)) + (L === "fa" ? " تا " : lo < 0 || hi < 0 ? " to " : "–") + ltr(hi + "°"); };
const skyOf = hours => { const wet = hours.find(x => x.s) ?? hours.find(x => x.r); return t(wet ? (wet.c < 51 ? "Rain likely" : wordFor(wet.c)) : wordFor(hours[hours.length >> 1].c)); };
// The views: the whole day while more than one part of it is left, then the next 3 parts.
function views(w, now) {
  const p = plan(w, now), parts = dayParts(w, now).map(q => ({ name: q.name, hours: q.hours, items: q.keys.map(key => ({ key })) })); if (!p) return parts;
  const day = { name: p.late ? "Tomorrow" : "Today", hours: p.hours, items: p.items.map(x => ({ ...x, time: when(x, w) })) }, left = parts.filter(q => !q.name.startsWith("Tomorrow")).length;
  if (p.late) { parts.splice(left, 0, day); return parts.slice(0, 4); } return left > 1 ? [day, ...parts] : parts;
}
// The sky of a view: that of now for the first one, else that of its wettest or middle hour. "?sky=95" shows the sky of a weather code.
const asked = new URLSearchParams(location.search).get("sky");
function skyOver(v, live) { if (!v) return paintSky("", false); const w = S.w, x = live ? w.now : v.hours.find(h => h.s) ?? v.hours.find(h => h.r) ?? v.hours[v.hours.length >> 1], at = live ? Date.now() : v.hours[v.hours.length >> 1].at; paintSky(skyFor(asked ? +asked : !live && x.r && x.c < 51 ? 61 : x.c), isNight(at, S.place.lat, S.place.lon)); }

let view = null;
const label = p => [p.name === "Your location" ? t(p.name) : p.name, p.area].filter(Boolean).join(L === "fa" ? "، " : ", ");
function draw(note) {
  const w = S.w, all = w ? views(w, Date.now()) : [], v = all.find(x => x.name === view) ?? all[0], p = S.place, H = innerHeight;
  if (document.activeElement !== $("town")) $("town").value = p ? label(p) : "";
  $("me").innerHTML = S.name ? esc([...S.name.trim()][0].toUpperCase()) : FACE; $("unit").innerHTML = S.unit === "C" ? "<b>°C</b>°F" : "°C<b>°F</b>"; $("unit").setAttribute("aria-label", "°C°F " + t(S.unit === "C" ? "Show Fahrenheit" : "Show Celsius"));
  $("here2").hidden = !!p || !navigator.geolocation; $("here").hidden = !navigator.geolocation; $("times").hidden = $("cond").hidden = !v; 
  $("note").textContent = note ? t(note) : (v && (p.kind === "country" || p.kind === "region") ? t("This is the weather in the middle of {0}. Pick a city for a closer match.", p.name) : ""); $("note").hidden = !$("note").textContent;
  $("credit").innerHTML = (v ? t("Updated {0}.", new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit" }).format(w.got)) + " " : "") + credit(); const live = v && v === all[0] && !/^Tom/.test(v.name); skyOver(v, live);
  if (v) { $("say").textContent = advice(v.items, v.hours, w); const n = w.now;
    $("cond").innerHTML = live ? t("<b>{0}</b> now, feels like {1}. {2}.", deg(n.t, S.unit), deg(n.f), t(wordFor(n.c))) : t("<b>{0}</b> feels like {1}. {2}.", t(/^T/.test(v.name) ? v.name : "This " + v.name.toLowerCase()), range(v.hours), skyOf(v.hours));
    $("times").innerHTML = all.map(x => `<button type="button" aria-pressed="${x === v}" data-view="${x.name}"><b>${t(x.name)}</b> ${range(x.hours)}</button>`).join(""); }
  else $("say").textContent = t(p ? (note ? "No outfit yet" : "Finding your outfit") : "What should you wear today?");
  const items = dress(v ? v.items : ["coat", "sweater", "jeans", "boots", "umbrella", "scarf"].map(key => ({ key })));
  hang(items, H - $("now").offsetTop - $("now").offsetHeight - $("times").offsetHeight - 50); $("rails").style.opacity = v || !p ? 1 : .4;
}
$("times").onclick = e => { const b = e.target.closest("[data-view]"); if (!b) return; view = b.dataset.view; draw(); $("times").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); };

const within = ms => AbortSignal.timeout?.(ms);   // older browsers wait as long as it takes
const get = async (url, signal) => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); };
const isSnow = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
async function openMeteo(p) {
  const d = await get(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}&current=temperature_2m,apparent_temperature,weather_code&hourly=apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index&forecast_days=3&timezone=auto&timeformat=unixtime`, within(7000)), q = d.hourly, c = d.current;
  // Rain and its chance are given for the hour before each time: read them at i + 1.
  return { off: d.utc_offset_seconds, now: { t: c.temperature_2m, f: c.apparent_temperature, c: c.weather_code },
    hours: q.time.map((s, i) => { const wet = (q.precipitation_probability[i + 1] ?? 0) >= 50 || (q.precipitation[i + 1] ?? 0) >= 0.3, snow = isSnow(q.weather_code[i]); return { at: s * 1000, f: q.apparent_temperature[i], c: q.weather_code[i], r: wet && !snow, s: snow, u: q.uv_index[i] ?? 0, v: q.wind_speed_10m[i] ?? 0 }; }) };
}
async function metNorway(p) {   // the second source. How warm it feels is worked out from the air, its damp and the wind
  const d = await get(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat.toFixed(2)}&lon=${p.lon.toFixed(2)}`, within(7000)), now = Date.now();
  const code = s => /thunder/.test(s) ? 95 : /snow/.test(s) ? (/light/.test(s) ? 71 : /heavy/.test(s) ? 75 : 73) : /sleet/.test(s) ? 67 : /rain/.test(s) ? (/light/.test(s) ? 61 : /heavy/.test(s) ? 65 : 63) : /fog/.test(s) ? 45 : /partly/.test(s) ? 2 : /fair/.test(s) ? 1 : /clear/.test(s) ? 0 : 3;
  const all = d.properties.timeseries.map(x => { const a = x.data.instant.details, t = a.air_temperature, v = a.wind_speed ?? 0, n = x.data.next_1_hours ?? x.data.next_6_hours, c = code(n?.summary?.symbol_code ?? ""), damp = (a.relative_humidity ?? 60) / 100 * 6.105 * Math.exp(17.27 * t / (237.7 + t));
    return { at: Date.parse(x.time), t, f: t + 0.33 * damp - 0.7 * v - 4, c, r: (n?.details?.precipitation_amount ?? 0) >= 0.3 && !isSnow(c), s: isSnow(c), u: 0, v: v * 3.6 }; });
  const zone = p.zone ?? (p.here ? Intl.DateTimeFormat().resolvedOptions().timeZone : null), off = zone ? Math.round((Date.parse(new Date(now).toLocaleString("en-US", { timeZone: zone }) + " UTC") - now) / 60000) * 60 : Math.round(p.lon / 15) * 3600;
  return { off, now: all.filter(x => x.at <= now).at(-1) ?? all[0], hours: all };
}
// A source that does not answer in 7 seconds counts as failed, so the second one gets its turn.
async function load() {
  const p = S.place; if (!p) return draw();
  try { let w; try { w = await openMeteo(p); } catch { w = await metNorway(p); } if (S.place !== p) return;   // another place was chosen meanwhile
    S.w = { ...w, got: Date.now(), hours: w.hours.filter(x => typeof x.f === "number").slice(0, 72) }; save("w3", S.w); draw(); }
  catch { if (S.place === p) draw(S.w ? undefined : "The weather services did not answer. Check your connection."); }
}
function choosePlace(place) { const near = S.place && Math.hypot(place.lat - S.place.lat, place.lon - S.place.lon) < 0.2; if (!near) { S.w = null; view = null; } place.lang = L; S.place = place; save("place", place); shut(); $("town").blur(); draw(); return load(); }

// The current location: after a tap on the icon, and again at each return while it is the chosen place.
let asking = false, locatedAt = 0;
async function nameHere(place) { try { const d = await get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${place.lat}&longitude=${place.lon}&localityLanguage=${tongue()}`), name = d.city || d.locality || d.principalSubdivision; if (name && S.place === place) { place.name = name; place.area = d.countryName ?? ""; place.lang = L; save("place", place); draw(); } } catch {} }   // with no name the forecast still shows
function locate() {
  if (asking || !navigator.geolocation) return; asking = true; $("here").classList.add("busy"); if (!S.w) draw("Allow your location to see your outfit.");
  const done = () => { asking = false; $("here").classList.remove("busy"); };
  navigator.geolocation.getCurrentPosition(async g => { done(); locatedAt = Date.now();
    const lat = +g.coords.latitude.toFixed(2), lon = +g.coords.longitude.toFixed(2), old = S.place, near = old?.here && Math.hypot(lat - old.lat, lon - old.lon) < 0.2, place = { name: near ? old.name : "Your location", area: near ? old.area : "", lat, lon, here: true }; choosePlace(place); nameHere(place);
  }, e => { done(); const why = e.code === 1 ? "Location is off for this site. Allow it in your browser's settings, or search for your place." : "Your location could not be found. Try again, or search for your place."; S.place ? load().then(() => draw(why)) : draw(why); }, { maximumAge: 300000, timeout: 20000 });
}
const refresh = () => S.place?.here ? locate() : load();

// The search: places appear as the visitor types. The site's own list (places.json) has the countries, the provinces and the larger cities in many languages, Open-Meteo the smaller towns.
let found = [], active = -1, timer, stop, own;
const plain = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\u200c/g, " ").replace(/ي/g, "ی").replace(/ك/g, "ک").trim();
const ownPlaces = () => own ??= Promise.all([get("places.json"), L === "fa" ? get("places-fa.json") : null]).then(([d, fa]) => { const big = new Set(d.cities.filter(x => x[5] > 100000).map(x => x[0] + x[2])), keys = (name, alt, here) => [plain(name), ...(here ? [plain(here)] : []), ...alt.split("|").filter(Boolean)], country = c => (fa ?? d).countryNames[c] || d.countryNames[c], comma = fa ? "، " : ", ";
  return { countries: d.countries.map(([name, lat, lon, alt], i) => ({ name: fa?.countries[i] || name, area: "", kind: "country", lat, lon, rank: 8.5, keys: keys(name, alt, fa?.countries[i]) })),
    regions: d.regions.map(([name, c, lat, lon, alt], i) => ({ name: fa?.regions[i] || name, area: country(c), kind: "region", lat, lon, rank: big.has(name + c) ? 4.8 : 6, keys: keys(name, alt, fa?.regions[i]) })),   // a city goes before its province of the same name
    cities: d.cities.map(([name, region, c, lat, lon, people, z, alt], i) => { const [here, part] = fa?.cities[i].split("|") ?? [name, region]; return { name: here || name, area: [part !== here ? part : "", country(c)].filter(Boolean).join(comma), kind: "city", lat, lon, zone: d.zones[z], rank: Math.log10(people + 10), keys: keys(name, alt, fa && here) }; }) }; }).catch(e => { own = null; throw e; });
let alphabets;   // the names in other alphabets come only when someone types in one
const listFor = async key => { const d = await ownPlaces(); if (L !== "fa" && /[^\u0000-\u024f\u2000-\u206f]/.test(key)) await (alphabets ??= get("places-alphabets.json").then(o => { for (const k in o) o[k].forEach((alt, i) => alt && d[k][i].keys.push(...alt.split("|"))); }).catch(e => { alphabets = null; throw e; })); return [...d.countries, ...d.regions, ...d.cities]; };
const shut = () => { clearTimeout(timer); stop?.abort(); found = []; active = -1; $("list").hidden = true; $("town").setAttribute("aria-expanded", "false"); $("town").removeAttribute("aria-activedescendant"); };
function show(text) {
  $("list").innerHTML = found.length ? found.map((x, i) => `<li role="option" id="opt${i}" data-i="${i}" aria-selected="${i === active}"><b>${esc(x.name)}</b><span>${esc(x.kind === "country" ? t("Country") : x.kind === "region" ? [t("Province or state"), x.area].filter(Boolean).join(L === "fa" ? "، " : ", ") : x.area)}</span></li>`).join("") : `<li class="none">${t(text)}</li>`;
  $("list").hidden = false; $("town").setAttribute("aria-expanded", "true"); active >= 0 ? $("town").setAttribute("aria-activedescendant", "opt" + active) : $("town").removeAttribute("aria-activedescendant");
}
async function search(q) {
  stop?.abort(); const { signal } = stop = new AbortController(), all = [], key = plain(q); let failed = 0;
  const add = list => { if (signal.aborted) return; for (const x of list) if (!all.some(y => y.kind === x.kind && (plain(y.name) === plain(x.name) || L === "fa" && x.kind === "city" && Math.hypot(x.lat - y.lat, x.lon - y.lon) < 0.05) && (x.kind === "country" || Math.hypot(x.lat - y.lat, x.lon - y.lon) < (x.kind === "city" ? 0.6 : 3)))) all.push(x);
    const chosen = found[active]; found = all.sort((a, b) => b.score - a.score).slice(0, 7); active = chosen ? found.indexOf(chosen) : -1; if (found.length) show(); };
  const score = (keys, rank) => Math.max(...keys.map((k, i) => k === key ? rank + 1.5 : k.startsWith(key) ? rank - (i && key < "\u0250" ? 2 : 0) : k.includes(" " + key) ? rank - 2 : -1));
  await Promise.all([
    listFor(key).then(list => add(list.map(x => ({ ...x, score: score(x.keys, x.rank) })).filter(x => x.score > 0))).catch(() => failed++),
    get(`https://geocoding-api.open-meteo.com/v1/search?count=10&format=json&language=${tongue()}&name=${encodeURIComponent(q)}`, signal).then(d => add((d.results ?? []).filter(x => /^PPL/.test(x.feature_code)).map(x => ({ name: x.name, area: [x.admin1 !== x.name ? x.admin1 : "", x.country].filter(Boolean).join(L === "fa" ? "، " : ", "), kind: "city", lat: x.latitude, lon: x.longitude, zone: x.timezone, score: Math.max(0.5, score([plain(x.name)], x.population ? Math.log10(x.population) : 1.5)) })))).catch(() => failed++)]);
  if (!signal.aborted && !found.length) show(failed ? "The search did not answer. Try again." : "No place of that name");
}
$("town").oninput = () => { clearTimeout(timer); const q = $("town").value.trim(); if (q.length < 2) return shut(); active = -1; timer = setTimeout(search, 220, q); };
$("town").onfocus = () => { $("town").select(); ownPlaces().catch(() => {}); }; $("town").onblur = () => setTimeout(() => { if (document.activeElement !== $("town")) { shut(); $("town").value = S.place ? label(S.place) : ""; } }, 150);
$("town").onkeydown = e => { if (e.key === "Escape") return shut(); if (!found.length || !["ArrowDown", "ArrowUp"].includes(e.key)) return; e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + found.length) % found.length; show(); };
$("list").onpointerdown = e => e.preventDefault(); $("list").onclick = e => { const li = e.target.closest("[data-i]"); if (li) pick(found[li.dataset.i]); };
const pick = ({ name, area, kind, lat, lon, zone }) => choosePlace({ name, area, kind, lat, lon, zone });
$("search").onsubmit = async e => { e.preventDefault(); const q = $("town").value.trim(); if (q.length < 2) return; if (!found.length) { clearTimeout(timer); await search(q); } if (found.length) pick(found[Math.max(0, active)]); };
$("here").onclick = $("here2").onclick = locate;

// One screen at a time.
const SCREENS = ["wait", "gate", "code", "named", "sets", "setup", "home"], KINDS = Object.keys(WARDROBE);
function go(name) { for (const s of SCREENS) $(s).hidden = s !== name; scrollTo(0, 0); if (name === "home") { sign = ""; hung = new Set(); draw(); if (S.place) refresh(); } else if (name !== "wait") paintSky("", false); }

// The server. Every answer is { ok, status, data }, status 0 when there is no connection.
async function api(method, path, data) { try { const r = await fetch("/api/" + path, { signal: within(15000), method, headers: data ? { "content-type": "application/json" } : {}, body: data && JSON.stringify(data) }); return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) }; } catch { return { ok: false, status: 0, data: {} }; } }
// The password stays here. The server gets a key made from it, slow to guess. "what-to-wear:" is part of every key: with another text no password would work.
async function keyFrom(email, password) { const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]), b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: e.encode("what-to-wear:" + email.trim().toLowerCase()) }, k, 256); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function called(name) { S.name = name; save("name", name); }
function enter(user) { S.user = user.email; called(user.name ?? null); S.mine = { ...user.choices, ...read("unsent", {}) }; save("user", S.user); save("mine", S.mine); push(); }
const next = () => { if (!S.name) { go("named"); return $("myname").focus(); } if (!S.mine.wardrobe) return askSet(); const open = KINDS.findIndex(k => !chosen(k)); if (open < 0) go("home"); else { step = open; ask(); go("setup"); } };
function forget() { for (const k of ["user", "name", "mine", "unsent", "place", "w3"]) try { localStorage.removeItem("wear." + k); } catch {} S.user = S.name = S.place = S.w = null; $("name").value = $("myname").value = ""; S.mine = {}; view = null; $("mine").innerHTML = ""; mode("login"); go("gate"); }
// Choices are kept here first and sent to the server. Those that could not be sent wait for the next time.
async function push() { const list = read("unsent", {}); if (!Object.keys(list).length) return; const r = await api("PUT", "choices", list); if (r.status === 401) return forget(); if (r.ok || r.status === 400) { const left = read("unsent", {}); for (const k in list) if (left[k] === list[k]) delete left[k]; save("unsent", left); } }
function take(list) { S.mine = { ...S.mine, ...list }; save("mine", S.mine); save("unsent", { ...read("unsent", {}), ...list }); push(); }

// Login, a new account, or a new password.
let doing = "login";
const WORDS = { login: ["Log in to open your wardrobe.", "Log in", "Create an account", "Password", "current-password"], signup: ["Create an account, choose your clothes, and see what to wear every day.", "Create account", "I have an account", "Password", "new-password"], recover: ["Set a new password with your recovery code.", "Set the new password", "Back to log in", "New password", "new-password"] };
function mode(name) { doing = name; const [lead, button, other, label, fill] = WORDS[name]; $("lead").textContent = t(lead); $("go").textContent = t(button); $("swap").textContent = t(other); $("passname").textContent = t(label); $("password").autocomplete = fill; $("passhelp").hidden = name === "login"; $("codebox").hidden = name !== "recover"; $("namebox").hidden = name === "recover"; $("namehelp").hidden = name !== "login"; $("forgot").hidden = name !== "login"; $("wrong").hidden = true; $("password").value = $("recovery").value = "";
  const W = document.documentElement.clientWidth, small = W <= 860, width = small ? W : Math.max(300, W - 460 - W * .1); $("shop").innerHTML = (small ? [["wrap", "cable", "jeans", "city"]] : [["wrap", "cable", "peacoat"], ["jeans", "tartan", "umbrella"]]).map((r, n) => { const h = Math.round(Math.min(width / r.length * 1.1, small ? 128 : Math.max(170, innerHeight / 2 - 60))); return `<div class="rail" style="--h:${h}px;--b:${Math.max(4, h * .019).toFixed(1)}px${small ? "" : ";margin-bottom:26px"}">${r.map((a, i) => `<div class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</div>`).join("")}</div>`; }).join(""); }
const fail = (box, r) => { box.textContent = t(typeof r === "string" ? r : r.status === 0 ? "No connection. Try again." : r.status === 429 ? "Too many tries. Wait 15 minutes and try again." : r.status === 409 ? "This email has an account. Log in instead." : r.data.error === "name" ? "Check the name." : r.data.error === "email" ? "Check the email address." : r.data.error === "code" ? "The email and the code do not match." : r.status === 401 ? "The email or the password is wrong." : "The server had a problem. Try again."); box.hidden = false; };
$("enter").onsubmit = async e => { e.preventDefault(); const name = $("name").value.trim(), email = latin($("email").value), password = $("password").value, was = doing; $("wrong").hidden = true;
  if (was === "signup" && !name) { fail($("wrong"), "Enter your name."); return $("name").focus(); }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) { fail($("wrong"), "Check the email address."); return $("email").focus(); } if (password.length < (was === "login" ? 1 : 8)) { fail($("wrong"), was === "login" ? "Enter your password." : "Use at least 8 characters."); return $("password").focus(); }
  $("go").disabled = true; const r = await api("POST", was, { email, key: await keyFrom(email, password), ...(was === "recover" ? { recovery: latin($("recovery").value) } : name ? { name } : {}) }).catch(() => ({ status: 500, data: {} })); $("go").disabled = false;
  if (!r.ok) return fail($("wrong"), r); $("password").value = ""; enter(r.data); if (r.data.recovery) { $("secret").textContent = r.data.recovery; $("copy").textContent = t("Copy the code"); go("code"); } else next(); };
$("swap").onclick = () => { mode(doing === "login" ? "signup" : "login"); $(doing === "signup" ? "name" : "email").focus(); }; $("forgot").onclick = () => { mode("recover"); $("email").focus(); };
$("peek").onclick = () => { const shown = $("password").type === "text"; $("password").type = shown ? "password" : "text"; $("peek").textContent = t(shown ? "Show" : "Hide"); };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText($("secret").textContent); $("copy").textContent = t("Copied"); } catch { $("copy").textContent = t("Select it and copy"); } }; $("kept").onclick = () => { $("secret").textContent = ""; next(); };

// The name: asked once of an account that has none, and changed in the profile.
async function rename(input, box) { const name = input.value.trim(); box.hidden = true; if (!name) { fail(box, "Enter your name."); input.focus(); return false; } const r = await api("PUT", "name", { name }); if (r.status === 401) { $("profile").close(); forget(); return false; } if (!r.ok) { fail(box, r); return false; } called(r.data.name); return true; }
$("naming").onsubmit = async e => { e.preventDefault(); if (await rename($("myname"), $("noname"))) next(); };
$("rename").onsubmit = async e => { e.preventDefault(); if (await rename($("newname"), $("renamed"))) { fail($("renamed"), "Saved."); draw(); } };

// Women's or men's clothes. Both wardrobes keep their choices.
function askSet() { const W = document.documentElement.clientWidth, small = W <= 700, h = Math.round(small ? Math.min(150, (innerHeight - 330) / 2) : Math.min(270, W / 6 * 1.15)); $("both").innerHTML = Object.entries({ women: ["wrap", "midi", "tall"], men: ["peacoat", "chinos", "chelsea"] }).map(([k, arts], n) => `<button type="button" data-set="${k}" aria-pressed="${S.mine.wardrobe === k}"><span class="rail" style="--h:${h}px;--b:${Math.max(4, h * .019).toFixed(1)}px">${arts.map((a, i) => `<span class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</span>`).join("")}</span><b>${t(SETS[k])}</b></button>`).join(""); go("sets"); }
$("both").onclick = e => { const b = e.target.closest("[data-set]"); if (b) { take({ wardrobe: b.dataset.set }); next(); } };

// Choosing one design of each kind, one kind after the other.
let step = 0, moving = 0;
const options = (kind, top) => rails(list(kind), ([art, name], i, h) => `<button type="button" class="item choice${top.fresh ? " fresh" : ""}" style="--i:${i}" data-art="${art}" aria-pressed="${chosen(kind)?.[0] === art}">${pic(art, h)}<b>${name}</b></button>`, top);
function ask() { const kind = KINDS[step]; $("step").textContent = title(kind); $("count").textContent = t("Choose one. {0} of {1}.", D(step + 1), D(KINDS.length)); $("bar").setAttribute("aria-valuemax", KINDS.length); $("bar").setAttribute("aria-valuenow", step); $("bar").firstChild.style.width = step / KINDS.length * 100 + "%"; $("pickers").innerHTML = options(kind, { width: 1500, height: innerHeight - 300, fresh: true }); }
$("pickers").onclick = e => { const b = e.target.closest("[data-art]"); if (!b || moving) return; take({ [set() + "." + KINDS[step]]: b.dataset.art }); for (const x of $("pickers").querySelectorAll("[data-art]")) x.setAttribute("aria-pressed", x === b); moving = setTimeout(() => { moving = 0; const more = KINDS.findIndex((k, i) => i > step && !chosen(k)); if (more < 0) return next(); step = more; ask(); $("step").focus({ preventScroll: true }); scrollTo(0, 0); }, 420); };
$("back").onclick = () => { if (moving) return; if (!step) return askSet(); step--; ask(); }; $("rest").onclick = () => { if (moving) return; take(Object.fromEntries(KINDS.filter(k => !chosen(k)).map(k => [set() + "." + k, list(k)[0][0]]))); go("home"); };

// Changing a design later: from the rail or from the profile.
let kindOpen = null;
function choose5(kind) { kindOpen = kind; $("kind").textContent = title(kind); $("options").innerHTML = options(kind, { width: 940, height: innerHeight * .8 }); $("pick").showModal(); $("options").querySelector("[aria-pressed=true]")?.focus(); }
$("options").onclick = e => { const b = e.target.closest("[data-art]"); if (!b) return; take({ [set() + "." + kindOpen]: b.dataset.art }); $("pick").close(); draw(); if ($("profile").open) wardrobe(); ($("profile").open ? $("mine") : $("rails")).querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true }); };
$("rails").onclick = $("mine").onclick = e => { const b = e.target.closest("[data-kind]"); if (b) choose5(b.dataset.kind); };
const wardrobe = () => { $("mine").innerHTML = KINDS.map(k => { const [art, name] = design(k); return `<button type="button" class="item" data-kind="${k}" aria-haspopup="dialog">${pic(art, 150)}<b>${name}</b></button>`; }).join(""); };
const sets = () => { for (const b of $("which").children) b.setAttribute("aria-pressed", b.dataset.set === set()); };
$("which").onclick = e => { const k = e.target.dataset.set; if (!k || k === set()) return; take({ wardrobe: k }); sets(); wardrobe(); if (KINDS.every(chosen)) draw(); else { $("profile").close(); next(); } };
$("me").onclick = () => { const short = S.name?.length > 18 ? S.name.split(" ")[0] : S.name; $("hello").textContent = S.name ? t("Hello, {0}", L === "fa" ? `\u2068${short}\u2069` : short) : t("Profile"); $("mail").textContent = S.user; $("newname").value = S.name ?? ""; $("renamed").hidden = true; $("who").value = S.user; $("erase").hidden = true; $("wipe").setAttribute("aria-expanded", "false"); $("sure").value = ""; wardrobe(); sets(); langs(); $("profile").showModal(); $("profile").scrollTop = 0; };
$("unit").onclick = () => { S.unit = S.unit === "F" ? "C" : "F"; save("unit", S.unit); draw(); };
$("leave").onclick = async () => { await push(); const r = await api("POST", "logout", {}); if (!r.ok) return $("mail").textContent = t("You are still logged in. Check your connection and try again."); $("profile").close(); forget(); };
$("wipe").onclick = () => { $("erase").hidden = !$("erase").hidden; $("wipe").setAttribute("aria-expanded", !$("erase").hidden); $("kept2").hidden = true; if (!$("erase").hidden) $("sure").focus(); };
$("erase").onsubmit = async e => { e.preventDefault(); const r = await api("DELETE", "me", { key: await keyFrom(S.user, $("sure").value) }); if (!r.ok) return fail($("kept2"), r.status === 401 ? "The password is wrong." : r); $("profile").close(); forget(); };
for (const b of document.querySelectorAll("[data-close]")) b.onclick = () => b.closest("dialog").close(); for (const d of document.querySelectorAll("dialog")) d.onclick = e => { if (e.target === d) d.close(); };

// The language. The fixed texts of the page are translated in place, the others when their screen is drawn again.
const FIXED = []; { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) { const text = n.data.trim(), box = n.parentElement; if (FA[text]) FIXED.push(box.childNodes.length === 1 ? () => { box.textContent = t(text); } : () => { n.data = t(text); }); }
  for (const at of ["aria-label", "placeholder", "title"]) for (const x of document.querySelectorAll(`[${at}]`)) { const text = x.getAttribute(at); if (FA[text]) FIXED.push(() => x.setAttribute(at, t(text))); } }
const langs = () => { for (const b of $("langs").children) b.setAttribute("aria-pressed", b.dataset.lang === L); };
function again() { if (!$("home").hidden) draw(); else if (!$("setup").hidden) ask(); else if (!$("sets").hidden) askSet(); else if (!$("gate").hidden) { const kept = ["password", "recovery"].map(k => [k, $(k).value]); mode(doing); for (const [k, v] of kept) $(k).value = v; } }
function dressPage() { const root = document.documentElement, other = L === "fa" ? "en" : "fa"; root.lang = L; root.dir = L === "fa" ? "rtl" : "ltr"; document.title = L === "fa" ? "Wear | امروز چی بپوشم؟" : "Wear"; hours12(); for (const f of FIXED) f(); $("here2").innerHTML = AIM + t("Use my current location"); $("tongue").textContent = LANGS[other]; $("tongue").lang = other; $("tongue").dir = "auto"; for (const a of document.querySelectorAll('a[href^="/privacy"]')) a.href = "/privacy" + (L === "fa" ? "#fa" : ""); $("peek").textContent = t($("password").type === "text" ? "Hide" : "Show"); }
// The chosen place in the new language: the current location is named again, another one is found in the site's own list.
async function namePlace() { const p = S.place; if (!p || (p.lang ?? "en") === L) return; if (p.here) return nameHere(p); try { const d = await ownPlaces(), x = d[{ country: "countries", region: "regions" }[p.kind] ?? "cities"].find(x => Math.hypot(x.lat - p.lat, x.lon - p.lon) < 0.03); if (x && S.place === p) { p.name = x.name; p.area = x.area; p.lang = L; save("place", p); if (!$("home").hidden) draw(); } } catch {} }
function speak(to) { if (to === L || !LANGS[to]) return; L = to; save("lang", L); own = null; shut(); sign = ""; dressPage(); again(); if ($("profile").open) { wardrobe(); langs(); $("renamed").hidden = true; } namePlace(); }
$("tongue").onclick = () => speak(L === "fa" ? "en" : "fa"); $("langs").onclick = e => speak(e.target.dataset.lang);

// Start: the clothes show at once for someone who was here before, while the server confirms the session.
let width = innerWidth; addEventListener("resize", () => { if (innerWidth === width) return; width = innerWidth; if ($("gate").hidden || document.activeElement?.tagName !== "INPUT") again(); });
setInterval(() => !$("home").hidden && S.place && refresh(), 600000);
addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !$("home").hidden && S.place) S.place.here && Date.now() - locatedAt < 600000 ? load() : refresh(); }); addEventListener("online", () => S.user && push());
(async () => {
  { const url = new URL(location); if (url.searchParams.has("lang")) { save("lang", L); url.searchParams.delete("lang"); history.replaceState(null, "", url); } } dressPage(); namePlace();
  await Promise.race([Promise.all([document.fonts?.load("600 40px Albert"), L === "fa" && document.fonts?.load("600 40px Vazirmatn", "س")]), new Promise(done => setTimeout(done, 700))]).catch(() => {});
  S.user = read("user", null); if (S.user) next(); const r = await api("GET", "me");
  if (r.ok) { const first = !S.user || S.user !== r.data.email; enter(r.data); if (first || $("home").hidden) next(); else draw(); } else if (r.status === 401) forget(); else if (!S.user) { mode("login"); go("gate"); }
})();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
