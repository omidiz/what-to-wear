// The app: a look around, login, choosing the clothes, the outfit of the day, the week and trips. What to wear is worked out in outfit.js, the clothes are in clothes.js, the background in sky.js, the server in src/worker.js.
// The language: that of the address (?lang=fa), else the one chosen here before, else that of the browser. The texts are in fa.js.
const LANGS = { en: "English", fa: "فارسی" };
L = (() => { let kept; try { kept = JSON.parse(localStorage.getItem("wear.lang")); } catch {} return [new URLSearchParams(location.search).get("lang"), kept].find(x => LANGS[x]) ?? (PERSIAN ? "fa" : "en"); })();
const $ = id => document.getElementById(id), read = (k, f) => { try { return JSON.parse(localStorage.getItem("wear." + k)) ?? f; } catch { return f; } }, save = (k, v) => { try { localStorage.setItem("wear." + k, JSON.stringify(v)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), tongue = () => L === "fa" ? "fa" : PERSIAN ? "en" : navigator.language.slice(0, 2);
const today = () => new Date().toDateString();
Object.assign(S, { place: read("place", null), unit: read("unit", L !== "fa" && /-(US|LR|KY|BS|BZ|PW|FM|MH)\b/.test(navigator.language) ? "F" : "C"), w: read("w4", null), mine: read("mine", {}), clothes: read("clothes", []), name: read("name", null), user: read("user", null) });
{ const o = read("occasion", null); if (o?.day === today() && OCCASIONS[o.is]) S.occasion = o.is; }   // tomorrow starts as an ordinary day
const AIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/></svg>';
$("here").innerHTML = AIM; const FACE = $("me").innerHTML;
const link = (to, name) => `<a href="${to}">${name}</a>`, credit = () => t("Weather: {0} and {1} (CC BY 4.0). Places: {0}, {2} and {3}. They only see what you type and your place, rounded to about 1 km.", link("https://open-meteo.com/", "Open-Meteo"), link("https://www.met.no/en", "MET Norway"), link("https://www.naturalearthdata.com/", "Natural Earth"), link("https://www.bigdatacloud.com/", "BigDataCloud"));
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
function hang(items, height) { const now = new Set(), key = items.map(x => design(x.key)[0] + (x.time ?? "")).join() + L + document.documentElement.clientWidth + "x" + innerHeight; if (key === sign) return; sign = key;
  $("rails").innerHTML = rails(items, (x, i, h) => { const [art, name] = design(x.key); now.add(art); return `<button class="item${hung.has(art) ? "" : " fresh"}" style="--i:${i}" data-kind="${x.key}" aria-haspopup="dialog">${pic(art, h)}<b><bdi>${esc(name)}</bdi></b>${x.time ? `<span>${x.time}</span>` : ""}</button>`; }, { width: 1500, height, outfit: true }); hung = now; }

// The sky of a view: that of now for the first one, else that of its wettest or middle hour. "?sky=95" shows the sky of a weather code.
const asked = new URLSearchParams(location.search).get("sky");
// The weather of now. A forecast of more than an hour ago, kept for when there is no connection, says it with its hour of now.
let cut = false; const old = w => Date.now() - w.got > HOUR, nowOf = w => old(w) ? moment(w.hours, Date.now()) : w.now;
function skyOver(v, live) { if (!v) return paintSky("", false); const w = S.w, x = live ? nowOf(w) : v.hours.find(h => h.s) ?? v.hours.find(h => h.r) ?? v.hours[v.hours.length >> 1], at = live ? Date.now() : v.hours[v.hours.length >> 1].at; paintSky(skyFor(asked ? +asked : !live && x.r && x.c < 51 ? 61 : x.c), isNight(at, S.place.lat, S.place.lon)); }

let view = null;
const label = p => [p.name === "Your location" ? t(p.name) : p.name, p.area].filter(Boolean).join(L === "fa" ? "، " : ", ");
function draw(note) {
  const who = person(); $("home").classList.toggle("with", !!who); $("person").hidden = !who; $("rails").hidden = !!who; if (who && S.occasion) { S.occasion = ""; save("occasion", { is: "", day: today() }); }   // a character dresses for the weather only
  const w = S.w, all = w ? views(w, Date.now()) : [], v = all.find(x => x.name === view) ?? all[0], p = S.place, H = innerHeight;
  if (document.activeElement !== $("town")) $("town").value = p ? label(p) : "";
  $("me").innerHTML = S.name ? esc([...S.name.trim()][0].toUpperCase()) : FACE; $("unit").innerHTML = S.unit === "C" ? "<b>°C</b>°F" : "°C<b>°F</b>"; $("unit").setAttribute("aria-label", "°C°F " + t(S.unit === "C" ? "Show Fahrenheit" : "Show Celsius"));
  $("here2").hidden = !!p || !navigator.geolocation; $("here").hidden = !navigator.geolocation; $("times").hidden = $("cond").hidden = !v; 
  $("note").textContent = note ? t(note) : v && cut && old(w) ? t("Can't reach the weather right now. This forecast is from {0}.", new Intl.DateTimeFormat(locale(), { weekday: "short", hour: "numeric", minute: "2-digit" }).format(w.got)) : (v && (p.kind === "country" || p.kind === "region") ? t("That's the weather in the middle of {0}. Pick a city to get closer.", p.name) : ""); $("note").hidden = !$("note").textContent; tools(!!v, who);
  $("credit").innerHTML = (v ? t("Updated {0}.", new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit" }).format(w.got)) + " " : "") + credit(); const live = v && v === all[0] && !/^Tom/.test(v.name); skyOver(v, live);
  if (v) { $("say").textContent = advice(v.items, v.hours, w); const n = nowOf(w);
    $("cond").innerHTML = live ? t("<b>{0}</b> right now, feels like {1}. {2}.", deg(n.t, S.unit), deg(n.f), t(wordFor(n.c))) : t("<b>{0}</b> {1}, feels like {2}. {3}.", t(/^T/.test(v.name) ? v.name : "This " + v.name.toLowerCase()), range(v.hours), range(v.hours, true), skyOf(v.hours));
    $("times").innerHTML = all.map(x => `<button type="button" aria-pressed="${x === v}" data-view="${x.name}"><b>${t(x.name)}</b> ${range(x.hours)}</button>`).join(""); }
  else $("say").textContent = t(p ? (note ? "No outfit yet" : "Picking your outfit…") : "What should you wear today?");
  const items = dress(v ? v.items : ["coat", "sweater", "jeans", "boots", "umbrella", "scarf"].map(key => ({ key })));
  if (who) { $("person").style.opacity = v || !p ? 1 : .4; stand(who, v); return forMorning(); }
  hang(items, H - $("now").offsetTop - $("now").offsetHeight - $("times").offsetHeight - 50); $("rails").style.opacity = v || !p ? 1 : .4; forMorning();
}
$("times").onclick = e => { const b = e.target.closest("[data-view]"); if (!b) return; view = b.dataset.view; draw(); $("times").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); };


// THE CHARACTER, dressed for the view. "show" is what this device shows: the character or the clothes on the rail. The characters have no modest clothes yet.
const person = () => !modest() && read("show", "") !== "clothes" && Object.hasOwn(PEOPLE, S.mine.character ?? "") ? S.mine.character : null;
// It stands in the middle, with what it wears around it. Its front is a picture; as soon as it turns, spinner in doll.js takes over.
let side = 0, seen = "", held = null, outfit = null, moving_ = 0, speed = 0; const TURN = 360, calm = matchMedia("(prefers-reduced-motion:reduce)"), figureOf = { made: [SPAN / HIGH, who => { const [a, , b] = BOXES[who].base, m = (HIGH - SPAN) / 2; return [(a - m) / SPAN, (b - m) / SPAN]; }] };
const thumb = art => `<img class="thumb${CLOTHES_OF[art] ? "" : " hung"}" src="${CLOTHES_OF[art] ? `/people/clothes/${art}.webp?1` : `/clothes/small/${art}.webp?1`}" alt="" draggable="false" decoding="async">`;
function stand(who, v) {
  const o = v ? outfitOf(who, v.items, v.hours) : { weather: "cool", worn: [], more: [] }, id = who + "-" + o.weather, W = document.documentElement.clientWidth, wide = W >= 900, comma = L === "fa" ? "، " : ", "; outfit = v ? { who, weather: o.weather, worn: madeLook(who, o.weather) ?? ownLook(who, o.weather), made: o.made } : null;
  const [from, to] = o.made ? figureOf.made[1](who) : PLACES[id] ?? [0, 1], k = o.made ? SPAN / HIGH : o.weather === "rain" ? .7 : .606, half = Math.max(.5 - from, to - .5) + .01;
  const tile = x => `<li><button type="button" class="wear" data-kind="${x.key}" aria-haspopup="dialog">${thumb(x.art)}<span><b>${t(x.name)}</b>${x.time ? `<small>${x.time}</small>` : ""}</span></button></li>`, n = o.worn.length + 1;
  $("worn").innerHTML = v ? o.worn.map(tile).join("") + `<li><button type="button" class="wear" data-kind="" aria-haspopup="dialog"><i class="thumb plus" aria-hidden="true"></i><span><b>${t("Add")}</b></span></button></li>` : ""; $("person").style.setProperty("--rows", Math.ceil(n / 2));
  $("more").innerHTML = o.more.length ? `${t("Don't forget:")} ` + o.more.map(x => `<b>${t(x.name)}</b>${x.time ? ` <span>(${x.time[0].toLowerCase() + x.time.slice(1)})</span>` : ""}`).join(comma) : ""; $("more").hidden = !o.more.length; $("drag").hidden = read("turned", false); $("undress").hidden = !o.made;
  const room = innerHeight - $("times").offsetHeight - (wide ? $("now").offsetTop + 6 : $("stage").offsetTop + $("under").offsetHeight) - 12, most = wide ? 860 : Math.min(640, (W - 2 * 92) / (2 * half * k)), h = Math.round(Math.min(Math.max(room, wide ? 420 : 330), most)), full = h * k, box = $("home").style;
  box.setProperty("--h", h + "px"); box.setProperty("--full", full.toFixed(1) + "px"); box.setProperty("--w", (2 * half * full).toFixed(1) + "px"); box.setProperty("--x", ((half - .5) * full).toFixed(1) + "px");
  box.setProperty("--foot", $("times").offsetHeight + "px"); box.setProperty("--below", wide ? $("under").offsetHeight + "px" : "0px");
  $("figure").setAttribute("aria-valuetext", [...o.worn, ...o.more].map(x => t(x.name)).join(comma));
  const key = id + (o.made ? S.mine[lookKey(who, o.weather)] : ""); if (seen === key) return turnTo(side); const same = seen.startsWith(id); seen = key; if (!same) side = 0; still(); spinner.clear(); turnTo(side); const alive = () => seen === key;
  (o.made ? showMade(who, outfit.worn, alive, same) : showOwn(who, o.weather, alive)).catch(() => { if (alive()) { seen = ""; $("front").style.opacity = ""; } });
}
const idle = () => new Promise(ok => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 700 }) : setTimeout(ok, 60));
const front = (src, come) => new Promise((ok, no) => { const f = $("front"); f.onload = ok; f.onerror = no; f.src = src; f.style.opacity = ""; if (come) { f.classList.remove("come"); void f.offsetWidth; f.classList.add("come"); } });
// Its own outfit: the front, then the other sides, and how far each point stands out.
async function showOwn(who, weather, alive) {
  await front(personPic(who, weather), true); if (!alive() || navigator.connection?.saveData && !held) { wanted = () => ownSides(who, weather, alive); return; } await ownSides(who, weather, alive);
}
let wanted = null, aim = 0;
async function ownSides(who, weather, alive) {
  wanted = null; await idle(); const first = $("front"), [turn, deep] = await Promise.all([loadPic(personPic(who, weather, "-turn")), loadPic(personPic(who, weather, "-depth"))]); if (!alive()) return; const w = turn.naturalWidth / 11, h = turn.naturalHeight, dw = deep.naturalWidth / 6, dh = deep.naturalHeight / 2, pics = [], deeps = [];
  for (let i = 0; i < 12; i++) { const c = sheetOf(w, h), g = c.getContext("2d"), d = sheetOf(dw, dh); g.imageSmoothingQuality = "high"; if (i) g.drawImage(turn, (i - 1) * w, 0, w, h, 0, 0, w, h); else g.drawImage(first, 0, 0, w, h); d.getContext("2d", { willReadFrequently: true }).drawImage(deep, i % 6 * dw, Math.floor(i / 6) * dh, dw, dh, 0, 0, dw, dh); pics.push(c); deeps.push(d); if (i % 4 === 3) await breath(); }
  if (!alive()) return; await spinner.load(pics, deeps, AWAY[who], alive); if (alive()) turnTo(side);
}
// An outfit put together here: colored and laid over each other on this device.
async function showMade(who, worn, alive, same) {
  if (same) $("front").style.opacity = .55; const layers = await layersOf(who, worn); if (!alive()) return; const c = dressedFront(layers); await front(c.toDataURL("image/webp", .95), !same); if (!alive()) return; await idle();
  const all = await dressedSides(layers, (navigator.deviceMemory ?? 8) < 4 ? 560 : 726, alive); if (!all || !alive()) return; await spinner.load(...all, AWAY[who], alive); if (alive()) turnTo(side);
}
// side: degrees, 0 is the front. The front has a sharper picture of its own.
function turnTo(at) { side = at; const a = (at % TURN + TURN) % TURN, on = spinner.ready > 0 && a > .01; if (on) spinner.show(a / TURN); $("sides").hidden = !on; $("front").style.visibility = on ? "hidden" : ""; $("figure").setAttribute("aria-valuenow", Math.round(a) % TURN); }
function still() { cancelAnimationFrame(moving_); moving_ = 0; speed = 0; }
// Every frame of the screen shows one step: while dragging it follows the finger, then it runs out and comes to rest on a picture.
function run(step) { cancelAnimationFrame(moving_); let last = performance.now(); const go = now => { const ms = Math.min(48, Math.max(1, now - last)); last = now; moving_ = step(ms) ? requestAnimationFrame(go) : 0; }; moving_ = requestAnimationFrame(go); }
function settle() {
  const T = 340, near = x => Math.round(x / 30) * 30; if (calm.matches) return turnTo(near(side)); const end = aim = near(side + speed * T); let left = end - side;
  run(ms => { left *= Math.exp(-ms / T * (Math.abs(left) < 6 ? 3 : 1)); if (Math.abs(left) < .12) { turnTo(end); return false; } turnTo(end - left); return true; });
}
function turned() { if (!read("turned", false)) { save("turned", true); $("drag").style.visibility = "hidden"; } }
{ const f = $("figure"); f.onpointerdown = e => { if (e.button) return; still(); const px = Math.max(110, f.offsetWidth); held = { x: e.clientX, from: side, to: side, k: 150 / px, past: [[e.timeStamp, side]] }; f.setPointerCapture(e.pointerId); wanted?.(); };
  f.onpointermove = e => { if (!held) return; held.to = held.from - (e.clientX - held.x) * held.k; held.past.push([e.timeStamp, held.to]); if (held.past.length > 6) held.past.shift(); if (Math.abs(held.to - held.from) > 3) turned(); if (!moving_) run(() => { if (!held) return false; turnTo(held.to); return true; }); };
  f.onpointerup = f.onpointercancel = e => { if (!held) return; const [[t0, a]] = held.past, ms = e.timeStamp - t0; speed = ms > 0 && ms < 160 ? Math.max(-1.4, Math.min(1.4, (held.to - a) / ms)) : 0; side = held.to; held = null; settle(); };
  f.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); wanted?.(); const end = aim = (moving_ ? aim : Math.round(side / 30) * 30) + d * 30; if (calm.matches || !spinner.ready) turnTo(end); else { let left = end - side; run(ms => { left *= Math.exp(-ms / 70); if (Math.abs(left) < .2) { turnTo(end); return false; } turnTo(end - left); return true; }); } turned(); }; }
// Choosing a character: once at the start, and again from the outfit.
function askWho() { $("people").innerHTML = Object.keys(PEOPLE).map((id, i) => `<button type="button" data-who="${id}" aria-pressed="${S.mine.character === id}" aria-label="${t("Character {0}", D(i + 1))}" style="--i:${i}"><img src="/people/small/${id}.webp?1" alt="" width="242" height="400" draggable="false" decoding="async"></button>`).join(""); go("cast"); }
$("people").onclick = e => { const b = e.target.closest("[data-who]"); if (!b) return; save("show", "character"); take({ character: b.dataset.who }); next(); };
$("noone").onclick = () => { take({ character: "none" }); next(); }; $("other").onclick = askWho;
$("show").onclick = () => { if (person()) save("show", "clothes"); else { save("show", "character"); if (!person()) return askWho(); } draw(); $("show").focus({ preventScroll: true }); };

// The line under the weather: the occasion, whose clothes, the week, and the outfit as a picture.
const used = () => Object.keys(SETS).filter(s => s === set() || read("used", []).includes(s) || Object.keys(S.mine).some(k => k.startsWith(s + "."))), OCCASION = { "": "Everyday", work: "Work", sport: "Sport", party: "Going out" };
function tools(on, who) { $("tools").hidden = !on; if (!on) return; $("show").hidden = modest(); $("show").textContent = t(who ? "My clothes" : "My character"); $("occasion").parentElement.hidden = !!who; const all = used(), opt = (v, text, is) => `<option value="${v}"${v === is ? " selected" : ""}>${t(text)}</option>`;
  $("occasion").innerHTML = Object.entries(OCCASION).map(([k, v]) => opt(k, k === "work" && set() === "children" ? "School" : v, S.occasion)).join(""); $("whose").innerHTML = all.map(s => opt(s, SETS[s], set())).join(""); $("whose").parentElement.hidden = who || all.length < 2; }
$("occasion").onchange = e => { S.occasion = e.target.value; save("occasion", { is: S.occasion, day: today() }); draw(); };
$("whose").onchange = e => { take({ wardrobe: e.target.value }); draw(); };
let toastTimer; function toast(text) { clearTimeout(toastTimer); const box = document.querySelector("dialog[open]:last-of-type"); (box ?? document.body).append($("toast")); $("toast").textContent = t(text); $("toast").hidden = false; toastTimer = setTimeout(() => { $("toast").hidden = true; }, 3600); }

async function load() {
  const p = S.place; if (!p) return draw();
  try { const w = await forecast(p); if (S.place !== p) return; S.w = w; cut = false; if (!p.zone && w.zone) { p.zone = w.zone; save("place", p); } save("w4", w); draw(); }   // another place may have been chosen meanwhile
  catch { if (S.place !== p) return; cut = true; draw(S.w && views(S.w, Date.now()).length ? undefined : "Can't reach the weather right now. Check your connection."); }
}
function choosePlace(place) { const near = S.place && Math.hypot(place.lat - S.place.lat, place.lon - S.place.lon) < 0.2; if (!near) { S.w = null; view = null; } place.lang = L; S.place = place; save("place", place); towns.shut(); $("town").blur(); draw(); return load(); }

// The current location: after a tap on the icon, and again at each return while it is the chosen place.
let asking = false, locatedAt = 0;
async function nameHere(place) { try { const d = await get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${place.lat}&longitude=${place.lon}&localityLanguage=${tongue()}`), name = d.city || d.locality || d.principalSubdivision; if (name && S.place === place) { place.name = name; place.area = d.countryName ?? ""; place.lang = L; save("place", place); draw(); } } catch {} }   // with no name the forecast still shows
function locate() {
  if (asking || !navigator.geolocation) return; asking = true; $("here").classList.add("busy"); if (!S.w) draw("Say yes to your location and I'll find your outfit.");
  const done = () => { asking = false; $("here").classList.remove("busy"); };
  navigator.geolocation.getCurrentPosition(async g => { done(); locatedAt = Date.now();
    const lat = +g.coords.latitude.toFixed(2), lon = +g.coords.longitude.toFixed(2), old = S.place, near = old?.here && Math.hypot(lat - old.lat, lon - old.lon) < 0.2, place = { name: near ? old.name : "Your location", area: near ? old.area : "", lat, lon, here: true }; choosePlace(place); nameHere(place);
  }, e => { done(); const why = e.code === 1 ? "Your location is off for this site. Turn it on in your browser's settings, or just type your city." : "Couldn't find you. Try again, or just type your city."; S.place ? load().then(() => draw(why)) : draw(why); }, { maximumAge: 300000, timeout: 20000 });
}
const refresh = () => S.place?.here ? locate() : load();

// The search: places appear as the visitor types. The site's own list (places.json) has the countries, the provinces and the larger cities in many languages, Open-Meteo the smaller towns.
let places;
const plain = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\u200c/g, " ").replace(/ي/g, "ی").replace(/ك/g, "ک").trim();
const ownPlaces = () => places ??= Promise.all([get("places.json"), L === "fa" ? get("places-fa.json") : null]).then(([d, fa]) => { const big = new Set(d.cities.filter(x => x[5] > 100000).map(x => x[0] + x[2])), keys = (name, alt, here) => [plain(name), ...(here ? [plain(here)] : []), ...alt.split("|").filter(Boolean)], country = c => (fa ?? d).countryNames[c] || d.countryNames[c], comma = fa ? "، " : ", ";
  return { countries: d.countries.map(([name, lat, lon, alt], i) => ({ name: fa?.countries[i] || name, area: "", kind: "country", lat, lon, rank: 8.5, keys: keys(name, alt, fa?.countries[i]) })),
    regions: d.regions.map(([name, c, lat, lon, alt], i) => ({ name: fa?.regions[i] || name, area: country(c), kind: "region", lat, lon, rank: big.has(name + c) ? 4.8 : 6, keys: keys(name, alt, fa?.regions[i]) })),   // a city goes before its province of the same name
    cities: d.cities.map(([name, region, c, lat, lon, people, z, alt], i) => { const [here, part] = fa?.cities[i].split("|") ?? [name, region]; return { name: here || name, area: [part !== here ? part : "", country(c)].filter(Boolean).join(comma), kind: "city", lat, lon, zone: d.zones[z], rank: Math.log10(people + 10), keys: keys(name, alt, fa && here) }; }) }; }).catch(e => { places = null; throw e; });
let alphabets;   // the names in other alphabets come only when someone types in one
const listFor = async key => { const d = await ownPlaces(); if (L !== "fa" && /[^\u0000-\u024f\u2000-\u206f]/.test(key)) await (alphabets ??= get("places-alphabets.json").then(o => { for (const k in o) o[k].forEach((alt, i) => alt && d[k][i].keys.push(...alt.split("|"))); }).catch(e => { alphabets = null; throw e; })); return [...d.countries, ...d.regions, ...d.cities]; };
// One search box: what to do with the chosen place, and what stands in the box when nobody types.
function finder(form, input, ul, use, shown) {
  let found = [], active = -1, timer, stop; const pick = async ({ name, area, kind, lat, lon, zone }) => { shut(); if (!zone) try { const far = x => Math.hypot(x.lat - lat, (x.lon - lon) * Math.cos(lat / 57.3)); zone = (await ownPlaces()).cities.filter(x => x.zone).reduce((a, b) => far(b) < far(a) ? b : a).zone; } catch {} use({ name, area, kind, lat, lon, zone }); };
  const shut = () => { clearTimeout(timer); stop?.abort(); found = []; active = -1; ul.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
  function show(text) {
    ul.innerHTML = found.length ? found.map((x, i) => `<li role="option" id="${ul.id}${i}" data-i="${i}" aria-selected="${i === active}"><b>${esc(x.name)}</b><span>${esc(x.kind === "country" ? t("Country") : x.kind === "region" ? [t("Province or state"), x.area].filter(Boolean).join(L === "fa" ? "، " : ", ") : x.area)}</span></li>`).join("") : `<li class="none">${t(text)}</li>`;
    ul.hidden = false; input.setAttribute("aria-expanded", "true"); active >= 0 ? input.setAttribute("aria-activedescendant", ul.id + active) : input.removeAttribute("aria-activedescendant");
  }
  async function search(q) {
    stop?.abort(); const { signal } = stop = new AbortController(), all = [], key = plain(q); let failed = 0;
    const add = list => { if (signal.aborted) return; for (const x of list) if (!all.some(y => y.kind === x.kind && (plain(y.name) === plain(x.name) || L === "fa" && x.kind === "city" && Math.hypot(x.lat - y.lat, x.lon - y.lon) < 0.05) && (x.kind === "country" || Math.hypot(x.lat - y.lat, x.lon - y.lon) < (x.kind === "city" ? 0.6 : 3)))) all.push(x);
      const chosen = found[active]; found = all.sort((a, b) => b.score - a.score).slice(0, 7); active = chosen ? found.indexOf(chosen) : -1; if (found.length) show(); };
    const score = (keys, rank) => Math.max(...keys.map((k, i) => k === key ? rank + 1.5 : k.startsWith(key) ? rank - (i && key < "\u0250" ? 2 : 0) : k.includes(" " + key) ? rank - 2 : -1));
    await Promise.all([
      listFor(key).then(list => add(list.map(x => ({ ...x, score: score(x.keys, x.rank) })).filter(x => x.score > 0))).catch(() => failed++),
      get(`https://geocoding-api.open-meteo.com/v1/search?count=10&format=json&language=${tongue()}&name=${encodeURIComponent(q)}`, signal).then(d => add((d.results ?? []).filter(x => /^PPL/.test(x.feature_code)).map(x => ({ name: x.name, area: [x.admin1 !== x.name ? x.admin1 : "", x.country].filter(Boolean).join(L === "fa" ? "، " : ", "), kind: "city", lat: x.latitude, lon: x.longitude, zone: x.timezone, score: Math.max(0.5, score([plain(x.name)], x.population ? Math.log10(x.population) : 1.5)) })))).catch(() => failed++)]);
    if (!signal.aborted && !found.length) show(failed ? "The search isn't answering. Try again." : "Can't find that place");
  }
  input.oninput = () => { clearTimeout(timer); const q = input.value.trim(); if (q.length < 2) return shut(); active = -1; timer = setTimeout(search, 220, q); };
  input.onfocus = () => { input.select(); ownPlaces().catch(() => {}); }; input.onblur = () => setTimeout(() => { if (document.activeElement !== input) { shut(); input.value = shown(); } }, 150);
  input.onkeydown = e => { if (e.key === "Escape") return shut(); if (!found.length || !["ArrowDown", "ArrowUp"].includes(e.key)) return; e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + found.length) % found.length; show(); };
  ul.onpointerdown = e => e.preventDefault(); ul.onclick = e => { const li = e.target.closest("[data-i]"); if (li) pick(found[li.dataset.i]); };
  form.onsubmit = async e => { e.preventDefault(); const q = input.value.trim(); if (q.length < 2) return; if (!found.length) { clearTimeout(timer); await search(q); } if (found.length) pick(found[Math.max(0, active)]); };
  return { shut };
}
const towns = finder($("search"), $("town"), $("list"), choosePlace, () => S.place ? label(S.place) : "");
$("here").onclick = $("here2").onclick = locate;

// One screen at a time.
const SCREENS = ["wait", "gate", "code", "named", "sets", "cast", "setup", "home"], KINDS = Object.keys(WARDROBE).filter(k => WARDROBE[k].men), kinds = () => !modest() ? KINDS : set() === "women" ? [...KINDS.filter(k => k !== "shorts" && k !== "tee"), "tunic", "headscarf"] : KINDS.filter(k => k !== "shorts");   // what those who dress modestly wear instead
function go(name) { for (const s of SCREENS) $(s).hidden = s !== name; scrollTo(0, 0); if (name === "home") { sign = ""; hung = new Set(); draw(); if (S.place) refresh(); } else if (name !== "wait") paintSky("", false); }

// The server. Every answer is { ok, status, data }, status 0 when there is no connection.
async function api(method, path, data) { try { const r = await fetch("/api/" + path, { signal: within(15000), method, headers: data ? { "content-type": "application/json" } : {}, body: data && JSON.stringify(data) }); return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) }; } catch { return { ok: false, status: 0, data: {} }; } }
// The password stays here. The server gets a key made from it, slow to guess. "what-to-wear:" is part of every key: with another text no password would work.
async function keyFrom(email, password) { const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]), b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: e.encode("what-to-wear:" + email.trim().toLowerCase()) }, k, 256); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function called(name) { S.name = name; save("name", name); }
function enter(user, fresh) { if (!S.user && !fresh) save("unsent", {}); S.user = user.email; called(user.name ?? null); S.clothes = user.clothes ?? []; save("clothes", S.clothes); S.mine = { ...user.choices, ...read("unsent", {}) }; if (fresh && S.mine.wardrobe) take(rest()); save("user", S.user); save("mine", S.mine); push(); }
// What is still to do before the outfit shows. A visitor without an account only picks a wardrobe.
const rest = () => Object.fromEntries(KINDS.filter(k => !picked(k)).map(k => [set() + "." + k, list(k)[0][0]]));
const next = () => { if (S.user && !S.name) { go("named"); return $("myname").focus(); } if (!S.mine.wardrobe) return askSet(); if (!modest() && read("show", "") !== "clothes" && !S.mine.character) return askWho(); if (!S.user) return go("home"); const open = KINDS.findIndex(k => !picked(k)); if (open < 0) go("home"); else { step = open; ask(); go("setup"); } };
function forget() { quiet(); globalThis.caches?.delete("wear-own"); for (const k of ["user", "name", "mine", "clothes", "unsent", "place", "w3", "w4", "occasion", "used", "show"]) try { localStorage.removeItem("wear." + k); } catch {} S.user = S.name = S.place = S.w = null; $("name").value = $("myname").value = $("words").value = ""; S.mine = {}; S.clothes = []; S.occasion = ""; view = null; $("trip").innerHTML = ""; $("mine").innerHTML = ""; mode("login"); go("gate"); }
// Choices are kept here first and sent to the server. Those that could not be sent wait for the next time.
async function push() { if (!S.user) return; const list = Object.fromEntries(Object.entries(read("unsent", {})).slice(0, 50)); if (!Object.keys(list).length) return; const r = await api("PUT", "choices", list); if (r.status === 401) return forget(); if (r.ok || r.status === 400) { const left = read("unsent", {}); for (const k in list) if (left[k] === list[k]) delete left[k]; save("unsent", left); if (Object.keys(left).some(k => !(k in list))) return push(); } }
function take(list) { if (list.wardrobe) save("used", [...new Set([...read("used", []), set(), list.wardrobe].slice(S.mine.wardrobe ? 0 : -1))]); S.mine = { ...S.mine, ...list }; save("mine", S.mine); save("unsent", { ...read("unsent", {}), ...list }); push(); }

// Login, a new account, or a new password.
let doing = "login";
const WORDS = { login: ["Welcome back! Log in to open your wardrobe.", "Log in", "Make an account", "Password", "current-password"], signup: ["Make an account and your clothes come with you, on every device.", "Make my account", "I already have one", "Password", "new-password"], recover: ["No worries. Type your recovery code and pick a new password.", "Save the new password", "Back to log in", "New password", "new-password"] };
function mode(name) { doing = name; const [lead, button, other, label, fill] = WORDS[name]; $("lead").textContent = t(lead); $("go").textContent = t(button); $("swap").textContent = t(other); $("passname").textContent = t(label); $("password").autocomplete = fill; $("passhelp").hidden = name === "login"; $("codebox").hidden = name !== "recover"; $("namebox").hidden = name === "recover"; $("namehelp").hidden = name !== "login"; $("forgot").hidden = name !== "login"; $("mailme").hidden = true; if (name === "recover") api("GET", "mail").then(r => { $("mailme").hidden = !(r.data.on && doing === "recover"); }); $("wrong").hidden = true; $("password").value = $("recovery").value = "";
  const W = document.documentElement.clientWidth, small = W <= 860, width = small ? W : Math.max(300, W - 460 - W * .1); $("shop").innerHTML = (small ? [["wrap", "cable", "jeans", "frogcoat"]] : [["wrap", "cable", "peacoat"], ["jeans", "frogcoat", "umbrella"]]).map((r, n) => { const h = Math.round(Math.min(width / r.length * 1.1, small ? 128 : Math.max(170, innerHeight / 2 - 60))); return `<div class="rail" style="--h:${h}px;--b:${Math.max(4, h * .019).toFixed(1)}px${small ? "" : ";margin-bottom:26px"}">${r.map((a, i) => `<div class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</div>`).join("")}</div>`; }).join(""); }
// Questions and suggestions. The text stays in the box until it has arrived.
$("letter").onsubmit = async e => { e.preventDefault(); const box = $("words"), text = box.value.trim(); $("unsent").hidden = true; $("posted").textContent = ""; if (text.length < 2) { fail($("unsent"), "Type something first."); box.focus(); return; }
  $("post").disabled = true; const r = await api("POST", "message", { text, lang: L, member: !!S.user }); $("post").disabled = false;
  if (r.status === 401) { $("profile").close(); forget(); box.value = text; return; } if (!r.ok) return fail($("unsent"), r.status === 429 ? "That's plenty for now. Try again later." : r); box.value = ""; $("posted").textContent = t("Got it, thank you!"); };
const talk = () => { $("talkhint").textContent = t(S.user ? "I read every message." : "I read every message. Want an answer? Add your email address."); $("unsent").hidden = true; $("posted").textContent = ""; };
const fail = (box, r) => { box.textContent = t(typeof r === "string" ? r : r.status === 0 ? "You're offline. Try again in a bit." : r.status === 429 ? "That's a lot of tries. Take a 15 minute break, then try again." : r.status === 409 ? "This email already has an account. Log in instead." : r.data.error === "name" ? "That name doesn't work. Try another." : r.data.error === "email" ? "That email doesn't look right." : r.data.error === "code" ? "That code doesn't go with this email." : r.status === 401 ? "Wrong email or password." : "Something broke on our side. Try again."); box.hidden = false; };
$("enter").onsubmit = async e => { e.preventDefault(); const name = $("name").value.trim(), email = latin($("email").value), password = $("password").value, was = doing; $("wrong").hidden = true;
  if (was === "signup" && !name) { fail($("wrong"), "What should I call you?"); return $("name").focus(); }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) { fail($("wrong"), "That email doesn't look right."); return $("email").focus(); } if (password.length < (was === "login" ? 1 : 8)) { fail($("wrong"), was === "login" ? "Type your password." : "Make it at least 8 characters."); return $("password").focus(); }
  $("go").disabled = true; const r = await api("POST", was, { email, key: await keyFrom(email, password), ...(was === "recover" ? { recovery: latin($("recovery").value) } : name ? { name } : {}) }).catch(() => ({ status: 500, data: {} })); $("go").disabled = false;
  if (!r.ok) return fail($("wrong"), r); $("password").value = ""; enter(r.data, was === "signup"); if (r.data.recovery) { $("secret").textContent = r.data.recovery; $("copy").textContent = t("Copy it"); go("code"); } else next(); };
$("swap").onclick = () => { mode(doing === "login" ? "signup" : "login"); $(doing === "signup" ? "name" : "email").focus(); }; $("forgot").onclick = () => { mode("recover"); $("email").focus(); };
$("peek").onclick = () => { const shown = $("password").type === "text"; $("password").type = shown ? "password" : "text"; $("peek").textContent = t(shown ? "Show" : "Hide"); };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText($("secret").textContent); $("copy").textContent = t("Copied!"); } catch { $("copy").textContent = t("Select it and copy"); } }; $("kept").onclick = () => { $("secret").textContent = ""; next(); };
$("mailme").onclick = async () => { const email = latin($("email").value).trim(); $("wrong").hidden = true; if (!/^\S+@\S+\.\S+$/.test(email)) { fail($("wrong"), "That email doesn't look right."); return $("email").focus(); } $("mailme").disabled = true; const r = await api("POST", "forgot", { email, lang: L }); $("mailme").disabled = false; if (!r.ok) return fail($("wrong"), r); toast("Sent! If that email has an account, the code is on its way."); $("recovery").focus(); };
$("skip").onclick = () => S.mine.wardrobe ? go("home") : askSet(); $("tolog").onclick = () => { mode("login"); go("gate"); };

// The name: asked once of an account that has none, and changed in the profile.
async function rename(input, box) { const name = input.value.trim(); box.hidden = true; if (!name) { fail(box, "What should I call you?"); input.focus(); return false; } const r = await api("PUT", "name", { name }); if (r.status === 401) { $("profile").close(); forget(); return false; } if (!r.ok) { fail(box, r); return false; } called(r.data.name); return true; }
$("naming").onsubmit = async e => { e.preventDefault(); if (await rename($("myname"), $("noname"))) next(); };
$("rename").onsubmit = async e => { e.preventDefault(); if (await rename($("newname"), $("renamed"))) { fail($("renamed"), "Saved!"); draw(); } };

// Whose clothes: the first screen of a visitor, and later of a new account. Every wardrobe keeps its choices.
function askSet() { const guest = !S.user; $("asked").textContent = t(guest ? "What should you wear today?" : "Pick your wardrobe."); $("asked2").textContent = t(guest ? "Pick a wardrobe and have a look. No account needed." : "You can switch anytime in your profile."); $("guest").hidden = !guest; const W = document.documentElement.clientWidth, small = W <= 700, h = Math.round(small ? Math.max(84, Math.min(150, (innerHeight - 530) / 3)) : Math.min(230, W / 9 * 1.15)); $("both").innerHTML = Object.entries({ women: ["wrap", "midi", "tall"], men: ["peacoat", "chinos", "chelsea"], children: ["frogcoat", "patchjeans", "velcros"] }).map(([k, arts], n) => `<button type="button" data-set="${k}" aria-pressed="${S.mine.wardrobe === k}"><span class="rail" style="--h:${h}px;--b:${Math.max(4, h * .019).toFixed(1)}px">${arts.map((a, i) => `<span class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</span>`).join("")}</span><b>${t(SETS[k])}</b></button>`).join(""); go("sets"); }
$("both").onclick = e => { const b = e.target.closest("[data-set]"); if (b) { take({ wardrobe: b.dataset.set }); next(); } };

// Choosing one design of each kind, one kind after the other.
let step = 0, moving = 0;
const options = (kind, top) => rails(list(kind), ([art, name], i, h) => `<button type="button" class="item choice${top.fresh ? " fresh" : ""}" style="--i:${i}" data-art="${art}" aria-pressed="${(top.now ?? chosen(kind)?.[0]) === art}">${pic(art, h)}<b><bdi>${esc(name)}</bdi></b></button>`, top);
function ask() { const kind = KINDS[step]; $("step").textContent = title(kind); $("count").textContent = t("Pick one. {0} of {1}.", D(step + 1), D(KINDS.length)); $("bar").setAttribute("aria-valuemax", KINDS.length); $("bar").setAttribute("aria-valuenow", step); $("bar").firstChild.style.width = step / KINDS.length * 100 + "%"; $("pickers").innerHTML = options(kind, { width: 1500, height: innerHeight - 300, fresh: true }); }
$("pickers").onclick = e => { const b = e.target.closest("[data-art]"); if (!b || moving) return; take({ [set() + "." + KINDS[step]]: b.dataset.art }); for (const x of $("pickers").querySelectorAll("[data-art]")) x.setAttribute("aria-pressed", x === b); moving = setTimeout(() => { moving = 0; const more = KINDS.findIndex((k, i) => i > step && !picked(k)); if (more < 0) return next(); step = more; ask(); $("step").focus({ preventScroll: true }); scrollTo(0, 0); }, 420); };
$("back").onclick = () => { if (moving) return; if (!step) return askSet(); step--; ask(); }; $("rest").onclick = () => { if (moving) return; take(rest()); go("home"); };

// Changing a design later: from the rail or from the profile. Or, "dressing", what the character wears.
let kindOpen = null, dressing = false; const shelf = (all, now) => `<div class="shelf">${all.map(([art, name]) => `<button type="button" class="item choice" data-art="${art}" aria-pressed="${art === now}">${pic(art, 146).replace("<img ", '<img loading="lazy" ')}<b><bdi>${esc(name)}</bdi></b></button>`).join("")}</div>`;
function fillPick() {
  const kind = kindOpen, now = dressing ? outfit.worn.find(x => x.key === kind)?.art : design(kind)[0], mine = !dressing && own(now), theirs = closet(kind, dressing ? outfit.who : S.mine.character).filter(x => !modest() || !/^(tee|shorts)$/.test(kind));
  $("kindsof").hidden = !dressing; $("options").innerHTML = (dressing ? `<h3>${t("From the wardrobe")}</h3>` + shelf(everyDesign(kind), now) : options(kind, { width: 940, height: innerHeight * .7, now })) + (theirs.length ? `<h3>${t("From the characters")}</h3>` + shelf(theirs, now) : "");
  $("drop").hidden = !(mine || dressing && canGo(kind)); $("drop").textContent = mine ? t("Delete {0}", mine.name) : t("Take it off"); $("addown").hidden = dressing;
  $("forocc").hidden = !dressing && !S.occasion; $("forocc").textContent = dressing ? t({ cold: "This outfit is for cold days.", cool: "This outfit is for cool days.", mild: "This outfit is for mild days.", hot: "This outfit is for hot days.", rain: "This outfit is for rainy days." }[outfit.weather]) : S.occasion ? t("This is just for: {0}", t(S.occasion === "work" && set() === "children" ? "School" : OCCASION[S.occasion])) : "";
  if (dressing) $("kindsof").innerHTML = DRESS_KINDS.map(k => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}"${outfit.worn.some(x => x.key === k) ? ' class="has"' : ""}>${title(k)}</button>`).join("");
}
function choose5(kind) { dressing = false; openPick(kind); }
function openPick(kind) { kindOpen = kind; $("kind").textContent = title(kind); fillPick(); if (!$("pick").open) $("pick").showModal(); $("pick").scrollTop = 0; $("options").querySelector("[aria-pressed=true]")?.focus({ preventScroll: true }); }
$("options").onclick = e => { const b = e.target.closest("[data-art]"); if (!b) return; if (dressing) return wearIt(putOn(outfit.who, outfit.worn, kindOpen, b.dataset.art)); take({ [[set(), S.occasion, kindOpen].filter(Boolean).join(".")]: b.dataset.art, ...(own(b.dataset.art) ? { [set() + "." + kindOpen]: b.dataset.art } : {}) }); $("pick").close(); draw(); if ($("profile").open) wardrobe(); ($("profile").open ? $("mine") : $("rails")).querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true }); };
// Dressing the character. Every design of a kind is there, those of the wardrobe in use first.
const DRESS_KINDS = ["coat", "jacket", "raincoat", "sweater", "longtee", "tee", "jeans", "shorts", "shoes", "sandals", "boots", "scarf", "woolhat", "sunhat", "umbrella"];
const everyDesign = kind => { const all = WARDROBE[kind], more = Object.values(OCCASIONS).flatMap(o => Object.values(o).flatMap(x => x[kind]?.split(" ") ?? [])).filter(x => KIND_OF[x] === kind); return [...new Set([...(all[set()] ?? []), ...all.women, ...all.men, ...all.children, ...more])].filter(x => DOLL[x]).map(look); };
const KIND_OF = {}; for (const k in WARDROBE) for (const s in SETS) for (const x of WARDROBE[k][s] ?? []) KIND_OF[x] ??= k; for (const o of Object.values(OCCASIONS)) for (const x of Object.values(o)) for (const k in x) for (const a of x[k].split(" ")) KIND_OF[a] ??= k;
const canGo = kind => { const x = outfit.worn.find(x => x.key === kind); if (!x) return false; const left = takeOff(outfit.who, outfit.worn, SLOT[kind]); return !left.some(y => y.art === x.art); };
function wearIt(list) { const { who, weather } = outfit, text = list.map(x => x.key + ":" + x.art).join("|"), first = ownLook(who, weather).map(x => x.key + ":" + x.art).join("|"); take({ [lookKey(who, weather)]: text === first ? "" : text }); $("pick").close(); draw(); $("worn").querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true }); }
$("worn").onclick = e => { const b = e.target.closest("[data-kind]"); if (!b || !outfit) return; dressing = true; const has = s => covers(outfit.worn, s) || outfit.worn.some(x => SLOT[x.key] === s); let kind = b.dataset.kind; if (kind === "socks") kind = "shoes"; openPick(kind || (!has("hat") ? /cold|cool|rain/.test(outfit.weather) ? "woolhat" : "sunhat" : !has("scarf") ? "scarf" : !has("outer") ? "jacket" : "sweater")); $("kindsof").querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" }); };
$("kindsof").onclick = e => { const b = e.target.closest("[data-kind]"); if (!b) return; openPick(b.dataset.kind); const now = $("kindsof").querySelector("[aria-pressed=true]"); now.focus({ preventScroll: true }); now.scrollIntoView({ inline: "center", block: "nearest" }); };
$("undress").onclick = () => { take({ [lookKey(outfit.who, outfit.weather)]: "" }); draw(); $("other").focus({ preventScroll: true }); };
$("rails").onclick = $("mine").onclick = e => { const b = e.target.closest("[data-kind]"); if (b) choose5(b.dataset.kind); };
const wardrobe = () => { $("mine").innerHTML = kinds().map(k => { const [art, name] = design(k); return `<button type="button" class="item" data-kind="${k}" aria-haspopup="dialog">${pic(art, 150)}<b><bdi>${esc(name)}</bdi></b></button>`; }).join(""); };
const sets = () => { for (const b of $("which").children) b.setAttribute("aria-pressed", b.dataset.set === set()); };
$("which").onclick = e => { const k = e.target.dataset.set; if (!k || k === set()) return; take({ wardrobe: k }); sets(); wardrobe(); settings(); if (!S.user || KINDS.every(picked)) draw(); else { $("profile").close(); next(); } };
$("me").onclick = () => { const short = S.name?.length > 18 ? S.name.split(" ")[0] : S.name; $("hello").textContent = S.name ? t("Hey {0}!", L === "fa" ? `\u2068${short}\u2069` : short) : t("Profile"); $("mail").textContent = S.user ?? ""; $("mail").hidden = $("account").hidden = !S.user; $("join").hidden = !!S.user; talk(); settings(); $("newname").value = S.name ?? ""; $("renamed").hidden = true; $("who").value = S.user ?? ""; $("erase").hidden = true; $("wipe").setAttribute("aria-expanded", "false"); $("sure").value = ""; wardrobe(); sets(); langs(); $("profile").showModal(); $("profile").scrollTop = 0; };
$("unit").onclick = () => { S.unit = S.unit === "F" ? "C" : "F"; save("unit", S.unit); draw(); };
$("leave").onclick = async () => { await push(); const r = await api("POST", "logout", {}); if (!r.ok) return $("mail").textContent = t("You're still logged in. Check your connection and try again."); $("profile").close(); forget(); };
$("wipe").onclick = () => { $("erase").hidden = !$("erase").hidden; $("wipe").setAttribute("aria-expanded", !$("erase").hidden); $("kept2").hidden = true; if (!$("erase").hidden) $("sure").focus(); };
$("erase").onsubmit = async e => { e.preventDefault(); const r = await api("DELETE", "me", { key: await keyFrom(S.user, $("sure").value) }); if (!r.ok) return fail($("kept2"), r.status === 401 ? "Wrong password." : r); $("profile").close(); forget(); };
for (const b of document.querySelectorAll("[data-close]")) b.onclick = () => b.closest("dialog").close(); for (const d of document.querySelectorAll("dialog")) d.onclick = e => { if (e.target === d) d.close(); };

// The settings that change what hangs on the rail: how warm someone feels, and modest clothes.
function settings() { for (const b of $("warmth").children) b.setAttribute("aria-pressed", b.dataset.warmth === (S.mine.warmth ?? "normal")); for (const b of $("modest").children) b.setAttribute("aria-pressed", b.dataset.modest === (S.mine.modest ?? "no")); $("modestbox").hidden = set() === "children"; morningButtons(); }
$("warmth").onclick = e => { const v = e.target.dataset.warmth; if (v) { take({ warmth: v }); settings(); draw(); } }; $("modest").onclick = e => { const v = e.target.dataset.modest; if (v) { take({ modest: v }); settings(); wardrobe(); draw(); } };
$("join1").onclick = () => { $("profile").close(); mode("signup"); go("gate"); $("name").focus(); }; $("join2").onclick = () => { $("profile").close(); mode("login"); go("gate"); $("email").focus(); };

// THE WEEK, AND PACKING FOR A TRIP. Both ask for up to 16 days of weather.
const dayName = (at, w, long) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short" }).format(at + w.off * 1000);
// The outfit of every whole day of a forecast.
function outfits(w, now) { const out = [], from = dayAt(w, now) + (hourAt(w, now) >= 21 ? 1 : 0); for (let d = from; ; d++) { const hours = between(w, now, d, 6, 23); if (!hours.length || d > from && hours.length < 3) return out; out.push({ day: d, hours, items: dress(choose(hours).map(([key]) => ({ key }))) }); } }
let far = null;   // the long forecast of the chosen place
async function openWeek() {
  $("days").innerHTML = `<p>${t("Checking the week…")}</p>`; tripDays(); if (!$("ahead").open) $("ahead").showModal(); $("ahead").scrollTop = 0; const p = S.place;
  try { if (!far || far.p !== p || Date.now() - far.w.got > 1800000) far = { p, w: await forecast(p, 8) }; } catch { $("days").innerHTML = `<p>${t("Can't reach the weather right now. Check your connection.")}</p>`; return; }
  const w = far.w, now = Date.now(), first = dayAt(w, now); $("days").innerHTML = outfits(w, now).slice(0, 7).map(d => { const names = d.items.map(x => design(x.key)); return `<li><div><b>${d.day === first ? t("Today") : d.day === first + 1 ? t("Tomorrow") : dayName(d.hours[0].at, w)}</b><span>${range(d.hours)}</span><span>${skyOf(d.hours)}</span></div><div class="mini">${names.map(([art]) => pic(art, 92)).join("")}</div><small>${esc(names.map(x => x[1]).join(L === "fa" ? "، " : ", "))}</small></li>`; }).join("");
}
$("week").onclick = openWeek;
let goal = null;
const goals = finder($("trips"), $("where"), $("wheres"), p => { goal = p; $("where").value = label(p); $("where").blur(); pack(); }, () => goal ? label(goal) : "");
function tripDays() { const now = new Date(), days = Array.from({ length: 15 }, (_, i) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + i))), old = [$("from").value, $("till").value], show = d => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(d); for (const id of ["from", "till"]) $(id).innerHTML = days.map(d => `<option value="${+d}">${show(d)}</option>`).join("");
  const has = v => days.some(d => String(+d) === v); $("from").value = has(old[0]) ? old[0] : +days[1]; $("till").value = has(old[1]) ? old[1] : +days[4]; }
$("from").onchange = $("till").onchange = e => { if (+$("till").value < +$("from").value) (e.target === $("from") ? $("till") : $("from")).value = e.target.value; if (goal) pack(); };
// How many of a kind for some days. Tops are fresh every day, trousers last three.
const pieces = (kind, days) => ["tee", "longtee", "tunic"].includes(kind) ? Math.min(days, 7) : ["jeans", "shorts", "sweater"].includes(kind) ? Math.min(Math.ceil(days / 3), 4) : kind === "headscarf" ? Math.min(Math.ceil(days / 2), 4) : 1;
async function pack() {
  const p = goal, box = $("trip"), a = +$("from").value / 24 / HOUR, b = +$("till").value / 24 / HOUR; box.innerHTML = `<p>${t("Packing…")}</p>`; let w;
  try { w = await forecast(p, 16); } catch { box.innerHTML = `<p>${t("Can't reach the weather right now. Check your connection.")}</p>`; return; } if (p !== goal) return;
  const days = []; for (let d = a; d <= b; d++) { const hours = w.hours.filter(x => dayAt(w, x.at) === d && hourAt(w, x.at) >= 6 && hourAt(w, x.at) < 23); if (hours.length > 2) days.push({ hours, items: dress(choose(hours).map(([key]) => ({ key }))) }); }
  if (!days.length) { box.innerHTML = `<p>${t("The forecast doesn't reach that far yet. Try closer dates.")}</p>`; return; }
  const n = {}; for (const d of days) for (const { key } of d.items) n[key] = (n[key] ?? 0) + 1; const items = Object.keys(n).sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y)), wet = days.filter(d => d.hours.some(x => x.r || x.s)).length, count = b - a + 1;
  box.innerHTML = `<p><b>${esc(p.name)}</b> ${t("will be {0}, feels like {1}.", ...[false, true].map(feels => range(days.flatMap(d => d.hours), feels)))} ${wet ? t(wet === 1 ? "1 wet day." : "{0} wet days.", D(wet)) : t("No rain in sight.")}${days.length < count ? " " + t("I can only see {0} of your {1} days so far.", D(days.length), D(count)) : ""}</p><p class="hint">${t("Tap things as you pack them.")}</p><div class="bag">${items.map(k => { const [art, name] = design(k), c = pieces(k, n[k]); return `<button type="button" class="item" aria-pressed="false">${pic(art, 118)}<b><bdi>${esc(name)}</bdi></b>${c > 1 ? `<span>× ${D(c)}</span>` : ""}</button>`; }).join("")}</div><p>${t("And don't forget: underwear and socks × {0}, pyjamas, a toothbrush and your charger.", D(Math.min(count + 1, 9)))}</p>`;
}
$("trip").onclick = e => { const b = e.target.closest(".bag .item"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); };

// THE OUTFIT AS A PICTURE, without the place.
const drawn = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// The character with the names of the clothes beside it.
async function posing(g, o, who, W, H, top, font, fa, css) {
  const i = o.made ? await layersOf(who, madeLook(who, o.weather)).then(dressedFront) : await drawn(personPic(who, o.weather)), h = H - 80 - top, w = h * (i.naturalWidth ?? i.width) / (i.naturalHeight ?? i.height), [from, to] = o.made ? figureOf.made[1](who) : PLACES[who + "-" + o.weather] ?? [0, 1], wide = (to - from) * w, room = W - 72 * 2 - 40 - wide, x = fa ? 72 : W - 72 - wide; g.save(); g.translate(x - from * w + w / 2, top + h * .948); g.scale(1, .12); const shade = g.createRadialGradient(0, 0, 0, 0, 0, w * .36); shade.addColorStop(0, "#0007"); shade.addColorStop(1, "#0000"); g.fillStyle = shade; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); g.drawImage(i, x - from * w, top, w, h);
  const X = fa ? W - 72 : 72, all = [...o.worn, ...o.more.map(x => ({ ...x, extra: true }))], step = Math.min(104, h * .84 / all.length); let y = top + (h - step * all.length) / 2 + 30; for (const x of all) { g.fillStyle = x.extra ? css.getPropertyValue("--soft").trim() : "#F1F4F0"; g.font = `600 ${Math.min(46, step * .46)}px ${font}`; g.fillText((x.extra ? "+ " : "") + t(x.name), X, y, room); y += step; }
}
async function poster() {
  const w = S.w, all = views(w, Date.now()), v = all.find(x => x.name === view) ?? all[0], items = dress(v.items).map(x => design(x.key)), W = 1080, H = 1350, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), fa = L === "fa", X = fa ? W - 72 : 72, css = getComputedStyle(document.documentElement);
  const sky = g.createLinearGradient(0, 0, 0, H); ["--high", "--mid", "--low"].forEach((k, i) => sky.addColorStop(i / 2, css.getPropertyValue(k).trim())); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const font = getComputedStyle(document.body).fontFamily; g.direction = fa ? "rtl" : "ltr"; g.textAlign = "start"; g.fillStyle = "#F1F4F0"; g.font = `600 78px ${font}`; let y = 150, line = ""; const lines = []; for (const word of advice(v.items, v.hours, w).split(" ")) { if (line && g.measureText(line + " " + word).width > W - 144) { lines.push(line); line = word; } else line = line ? line + " " + word : word; } lines.push(line); for (const x of lines) { g.fillText(x, X, y); y += 90; }
  g.fillStyle = css.getPropertyValue("--soft").trim(); g.font = `500 36px ${font}`; g.fillText(`${range(v.hours)}${fa ? "، " : ", "}${skyOf(v.hours)}`, X, y - 14); const top = y + 40, rowsOf = items.length > 3 ? [items.slice(0, Math.floor(items.length / 2)), items.slice(Math.floor(items.length / 2))] : [items], room = (H - 90 - top) / rowsOf.length;
  const who = person(); if (who) await posing(g, outfitOf(who, v.items, v.hours), who, W, H, top, font, fa, css); else
  for (const [r, row] of rowsOf.entries()) { const wide = (W - 60) / row.length, h = Math.min(room - 74, wide * 1.24, 520), y0 = top + r * room; const bar = g.createLinearGradient(0, y0, 0, y0 + 10); bar.addColorStop(0, "#F2F5F5"); bar.addColorStop(.45, "#AAB6B9"); bar.addColorStop(1, "#5B6A6E"); g.fillStyle = bar; g.fillRect(0, y0, W, 10);
    const pics = await Promise.all(row.map(x => drawn(x[0].startsWith("own-") ? "/api/clothes/" + x[0] : `/clothes/${x[0]}.webp?1`))); row.forEach((x, i) => { const cx = fa ? W - 30 - wide * (i + .5) : 30 + wide * (i + .5), hw = h / 1.24; g.drawImage(pics[i], cx - hw / 2, y0 + 5 - h * .027, hw, h); g.fillStyle = "#F1F4F0"; g.font = `600 28px ${font}`; g.textAlign = "center"; g.fillText(x[1], cx, y0 + h + 38, wide - 14); g.textAlign = "start"; }); }
  g.fillStyle = css.getPropertyValue("--soft").trim(); g.font = `600 28px ${font}`; g.textAlign = "center"; g.direction = "ltr"; g.fillText("mywear.pages.dev", W / 2, H - 34); return new Promise(ok => c.toBlob(ok, "image/png"));
}
$("share").onclick = async () => { $("share").disabled = true; try { const blob = await poster(), file = new File([blob], "wear.png", { type: "image/png" }); if (navigator.canShare?.({ files: [file] }) && matchMedia("(pointer:coarse)").matches) await navigator.share({ files: [file] }); else { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "wear.png" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast("Saved the picture. Send it to a friend!"); } } catch (e) { if (e.name !== "AbortError") toast("Couldn't make the picture. Try again."); } $("share").disabled = false; };

// YOUR OWN CLOTHES. The photo is cut out here, hung on a hanger and made small. Only that picture goes to the server.
const HANG = { coat: "ownhanger", jacket: "ownhanger", raincoat: "ownhanger", sweater: "ownhanger", longtee: "ownhanger", tee: "ownhanger", tunic: "ownhanger", jeans: "ownclips", shorts: "ownclips", scarf: "ownclip", woolhat: "ownclip", sunhat: "ownclip", umbrella: "ownclip", headscarf: "ownclip" };   // shoes stand on the floor
let photo = null;
// Takes the background away: from the edges inwards, as long as the color stays that of the edges.
function cutOut(source) {
  const c = document.createElement("canvas"), W = c.width = source.width, H = c.height = source.height, g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(source, 0, 0); const img = g.getImageData(0, 0, W, H), d = img.data, n = W * H, edge = []; for (let x = 0; x < W; x++) edge.push(x, n - 1 - x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
  const mid = k => { const v = edge.map(i => d[i * 4 + k]).sort((a, b) => a - b); return v[v.length >> 1]; }, bg = [mid(0), mid(1), mid(2)], away = i => { const j = i * 4, r = d[j] - bg[0], gr = d[j + 1] - bg[1], b = d[j + 2] - bg[2], l = (r + gr + b) / 3; return Math.hypot(r - l, gr - l, b - l) * 1.6 + Math.abs(l) * .75; }, step = (i, k) => Math.abs(d[i * 4] - d[k * 4]) + Math.abs(d[i * 4 + 1] - d[k * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[k * 4 + 2]);
  const seen = new Uint8Array(n), line = new Int32Array(n); let a = 0, z = 0; const go = (i, from) => { if (seen[i]) return; const far = away(i); if (far < 26 || far < 62 && from >= 0 && step(i, from) < 15) { seen[i] = 1; line[z++] = i; } }; for (const i of edge) go(i, -1);
  while (a < z) { const i = line[a++], x = i % W; if (x) go(i - 1, i); if (x < W - 1) go(i + 1, i); if (i >= W) go(i - W, i); if (i < n - W) go(i + W, i); }
  const left = 1 - z / n; if (left < .05 || left > .9) return null;   // nothing found, or no plain background
  let x0 = W, x1 = 0, y0 = H, y1 = 0; const alpha = new Float32Array(n); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let s = 0; for (const k of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) s += seen[i + k] ? 0 : 1; alpha[i] = s < 5 ? 0 : (s - 4) / 5; }
  const cols = new Uint32Array(W), lines = new Uint32Array(H); for (let i = 0; i < n; i++) { d[i * 4 + 3] = alpha[i] * 255; if (alpha[i] > .5) { cols[i % W]++; lines[i / W | 0]++; } } for (let x = 0; x < W; x++) if (cols[x] > 3) { x0 = Math.min(x0, x); x1 = x; } for (let y = 0; y < H; y++) if (lines[y] > 3) { y0 = Math.min(y0, y); y1 = y; } if (x1 <= x0 || y1 <= y0) return null;
  g.putImageData(img, 0, 0); return { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
async function hangUp(cut) {
  const c = $("ownpic"), g = c.getContext("2d"), hook = HANG[kindOpen], part = cut && photo.cut || { c: photo.whole, x: 0, y: 0, w: photo.whole.width, h: photo.whole.height }, top = !hook ? 34 : hook === "ownhanger" ? 17.4 : hook === "ownclips" ? 20 : 23, low = !hook ? 112 : 119, wide = 92, k = Math.min(wide / part.w, (low - top) / part.h) * 7, w = part.w * k, h = part.h * k, x = 350 - w / 2, y = hook ? top * 7 : low * 7 - h; g.clearRect(0, 0, 700, 868);
  const art = hook && await drawn(`/clothes/${hook}.webp?1`); if (hook === "ownhanger") g.drawImage(art, 0, 0, 700, 868); g.save(); g.shadowColor = "#0008"; g.shadowBlur = 20; g.shadowOffsetX = 5; g.shadowOffsetY = 16; if (!cut || !photo.cut) { g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 18) : g.rect(x, y, w, h); g.fill(); g.shadowColor = "transparent"; g.clip(); } g.drawImage(part.c, part.x, part.y, part.w, part.h, x, y, w, h); g.restore(); if (hook && hook !== "ownhanger") g.drawImage(art, 0, 0, 700, 868);
}
$("addown").onclick = () => { if (!S.user) { $("pick").close(); if (!$("profile").open) $("me").click(); toast("Make a free account first, so your photos have a home."); $("join1").focus(); return; } if (S.clothes.length >= 20) return toast("You've got 20 already. Delete one first."); $("file").value = ""; $("file").click(); };
$("file").onchange = async () => { const f = $("file").files[0]; if (!f) return; let bmp; try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { return toast("Can't open that photo. Try another one."); }
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height)), whole = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) }); whole.getContext("2d").drawImage(bmp, 0, 0, whole.width, whole.height); bmp.close?.(); photo = { whole, cut: cutOut(whole) };
  $("owncut").hidden = !photo.cut; $("owncut").setAttribute("aria-pressed", true); $("ownhint").textContent = t(photo.cut ? "Looks good? Give it a name." : "I couldn't cut this one out. A photo on a plain background works best."); $("ownname").value = ""; $("ownbad").hidden = true; $("owndress").parentElement.hidden = !["longtee", "tee", "tunic"].includes(kindOpen); $("owndress").checked = false; await hangUp(true); if (!$("own").open) $("own").showModal(); };
$("owncut").onclick = () => { const on = $("owncut").getAttribute("aria-pressed") !== "true"; $("owncut").setAttribute("aria-pressed", on); hangUp(on); }; $("again").onclick = () => $("file").click();
// WebP where the browser can write it, else a smaller PNG.
async function small(c) { for (const w of [560, 440, 350, 260]) { const s = Object.assign(document.createElement("canvas"), { width: w, height: Math.round(w * 1.24) }), g = s.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, s.width, s.height); const b = await new Promise(ok => s.toBlob(ok, "image/webp", .84)); if (b && b.size < 380000) return b; } }
$("ownform").onsubmit = async e => { e.preventDefault(); const name = $("ownname").value.trim(), bad = $("ownbad"); bad.hidden = true; if (!name) { fail(bad, "Give it a name first."); return $("ownname").focus(); } $("ownsave").disabled = true; let r;
  try { const q = new URLSearchParams({ wardrobe: set(), kind: kindOpen, name, whole: +$("owndress").checked }), a = await fetch("/api/clothes?" + q, { method: "PUT", body: await small($("ownpic")), signal: within(40000) }); r = { ok: a.ok, status: a.status, data: await a.json().catch(() => ({})) }; } catch { r = { ok: false, status: 0, data: {} }; } $("ownsave").disabled = false; if (r.status === 401) { closeAll(); return forget(); }
  if (!r.ok) return fail(bad, r.status === 409 ? "You've got 20 already. Delete one first." : r.status === 507 ? "The wardrobe is full for everyone right now. Try again later." : r); S.clothes = [...S.clothes, r.data]; save("clothes", S.clothes); take({ [set() + "." + kindOpen]: r.data.id }); $("own").close(); $("pick").close(); draw(); if ($("profile").open) wardrobe(); toast("It's on the rail!"); };
$("drop").onclick = async () => { if (dressing) return wearIt(takeOff(outfit.who, outfit.worn, SLOT[kindOpen])); const id = design(kindOpen)[0], x = own(id); if (!x) return; if ($("drop").dataset.sure !== id) { $("drop").dataset.sure = id; $("drop").textContent = t("Sure? Tap again to delete {0}", x.name); return; } const r = await api("DELETE", "clothes/" + id); if (!r.ok) return toast(r.status ? "Something broke on our side. Try again." : "You're offline. Try again in a bit."); S.clothes = S.clothes.filter(y => y.id !== id); save("clothes", S.clothes); for (const box of [S.mine, read("unsent", {})]) { for (const k in box) if (box[k] === id) delete box[k]; save(box === S.mine ? "mine" : "unsent", box); } fillPick(); draw(); if ($("profile").open) wardrobe(); };
const closeAll = () => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); };

// THE MORNING MESSAGE. The service worker writes it, from what is put aside for it here.
const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && isSecureContext, zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
let aside = ""; async function forMorning() { if (!read("morning", null) || !globalThis.caches || !S.place) return; const text = JSON.stringify({ L, S: { place: S.place, unit: S.unit, mine: S.mine, clothes: S.clothes } }); if (text === aside) return; aside = text; try { await (await caches.open("wear-own")).put("/morning.json", new Response(text)); } catch {} }
function morningButtons() { const on = read("morning", null), can = canPush(), phone = /iPhone|iPad/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1; $("bell").hidden = !can; $("time").parentElement.hidden = !can; $("time").innerHTML = Array.from({ length: 13 }, (_, i) => { const m = 300 + i * 30; return `<option value="${m}"${m === (on ? on.hour * 60 + on.minute : 420) ? " selected" : ""}>${new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(m * 60000)}</option>`; }).join(""); $("bell").textContent = t(on ? "Turn it off" : "Turn it on"); $("bell").setAttribute("aria-pressed", !!on);
  $("bellhint").textContent = t(can ? on ? "You'll get today's outfit every morning." : "Today's outfit, on your screen before you get dressed." : phone ? "On iPhone and iPad: tap Share, then Add to Home Screen. Open Wear from there and you can turn this on." : "This browser can't show notifications."); }
async function ring(hour, minute) {
  if (!S.place) throw "Pick your place first."; if (await Notification.requestPermission() !== "granted") throw "Notifications are blocked. Allow them for this site in your browser's settings.";
  const k = await api("GET", "push"); if (!k.data.key) throw "Something broke on our side. Try again."; const r = await navigator.serviceWorker.ready, key = Uint8Array.from(atob(k.data.key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), sub = await r.pushManager.getSubscription() ?? await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const a = await api("PUT", "push", { endpoint: sub.endpoint, hour, minute, zone: zone() }); if (!a.ok) throw a.status ? "Something broke on our side. Try again." : "You're offline. Try again in a bit."; save("morning", { hour, minute, zone: zone(), endpoint: sub.endpoint }); aside = ""; await forMorning(); return r;
}
async function quiet() { const on = read("morning", null); try { localStorage.removeItem("wear.morning"); } catch {} if (!on) return; api("DELETE", "push", { endpoint: on.endpoint }); try { const r = await navigator.serviceWorker.ready; await (await r.pushManager.getSubscription())?.unsubscribe(); } catch {} }
const chosenTime = () => [Math.floor($("time").value / 60), $("time").value % 60];
$("bell").onclick = async () => { $("bell").disabled = true; try { if (read("morning", null)) await quiet(); else { const r = await ring(...chosenTime()); r.active?.postMessage("morning"); toast("Done! Here's what it looks like."); } } catch (e) { toast(typeof e === "string" ? e : "Couldn't turn it on in this browser."); } $("bell").disabled = false; morningButtons(); };
$("time").onchange = async () => { if (!read("morning", null)) return; try { await ring(...chosenTime()); toast("Saved!"); } catch (e) { toast(typeof e === "string" ? e : "Something broke on our side. Try again."); } };

// The language. The fixed texts of the page are translated in place, the others when their screen is drawn again.
const FIXED = []; { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) { const text = n.data.trim(), box = n.parentElement; if (FA[text]) FIXED.push(box.childNodes.length === 1 ? () => { box.textContent = t(text); } : () => { n.data = t(text); }); }
  for (const at of ["aria-label", "placeholder", "title"]) for (const x of document.querySelectorAll(`[${at}]`)) { const text = x.getAttribute(at); if (FA[text]) FIXED.push(() => x.setAttribute(at, t(text))); } }
const langs = () => { for (const b of $("langs").children) b.setAttribute("aria-pressed", b.dataset.lang === L); };
function again() { if (!$("home").hidden) draw(); else if (!$("setup").hidden) ask(); else if (!$("sets").hidden) askSet(); else if (!$("cast").hidden) askWho(); else if (!$("gate").hidden) { const kept = ["password", "recovery"].map(k => [k, $(k).value]); mode(doing); for (const [k, v] of kept) $(k).value = v; } }
function dressPage() { const root = document.documentElement, other = L === "fa" ? "en" : "fa"; root.lang = L; root.dir = L === "fa" ? "rtl" : "ltr"; document.title = L === "fa" ? "Wear | امروز چی بپوشم؟" : "Wear"; hours12(); for (const f of FIXED) f(); $("toast").hidden = true; $("here2").innerHTML = AIM + t("Use my current location"); for (const id of ["tongue", "tongue2"]) Object.assign($(id), { textContent: LANGS[other], lang: other, dir: "auto" }); for (const a of document.querySelectorAll('a[href^="/privacy"]')) a.href = "/privacy" + (L === "fa" ? "#fa" : ""); $("peek").textContent = t($("password").type === "text" ? "Hide" : "Show"); }
// The chosen place in the new language: the current location is named again, another one is found in the site's own list.
async function namePlace() { const p = S.place; if (!p || (p.lang ?? "en") === L) return; if (p.here) return nameHere(p); try { const d = await ownPlaces(), x = d[{ country: "countries", region: "regions" }[p.kind] ?? "cities"].find(x => Math.hypot(x.lat - p.lat, x.lon - p.lon) < 0.03); if (x && S.place === p) { p.name = x.name; p.area = x.area; p.lang = L; save("place", p); if (!$("home").hidden) draw(); } } catch {} }
function speak(to) { if (to === L || !LANGS[to]) return; L = to; save("lang", L); places = null; towns.shut(); sign = ""; dressPage(); again(); if ($("profile").open) { wardrobe(); langs(); talk(); settings(); $("renamed").hidden = true; } namePlace(); }
$("tongue").onclick = $("tongue2").onclick = () => speak(L === "fa" ? "en" : "fa"); $("langs").onclick = e => speak(e.target.dataset.lang);

// Start: the clothes show at once for someone who was here before, while the server confirms the session.
let width = innerWidth; addEventListener("resize", () => { if (innerWidth === width) return; width = innerWidth; if ($("gate").hidden || document.activeElement?.tagName !== "INPUT") again(); });
setInterval(() => !$("home").hidden && S.place && refresh(), 600000);
addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !$("home").hidden && S.place) S.place.here && Date.now() - locatedAt < 600000 ? load() : refresh(); }); addEventListener("online", () => S.user && push());
(async () => {
  { const url = new URL(location); if (url.searchParams.has("lang")) { save("lang", L); url.searchParams.delete("lang"); history.replaceState(null, "", url); } } dressPage(); namePlace();
  await Promise.race([Promise.all([document.fonts?.load("600 40px Playpen"), L === "fa" && document.fonts?.load("600 40px Playpen", "س")]), new Promise(done => setTimeout(done, 700))]).catch(() => {});
  if (S.user || S.mine.wardrobe) next(); const r = await api("GET", "me");
  if (r.ok) { const first = !S.user || S.user !== r.data.email; enter(r.data); if (first || $("home").hidden) next(); else draw(); } else if (r.status === 401 && S.user) forget(); else if (!S.user && $("home").hidden && $("cast").hidden) next();
  { const on = read("morning", null); if (on && on.zone !== zone() && canPush()) ring(on.hour, on.minute).catch(() => {}); }   // the clock of a traveller
})();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
