let hung = new Set(); // what hangs already stays still, the rest slides in
// The rows of a rail: how many hang in each, and how high they are. On a phone the outfit gets one row of two large pieces.
function rows(n, top) {
  const W = Math.min(top.width, document.documentElement.clientWidth),
    cols = W / n >= 150 ? n : n > 3 ? Math.ceil(n / 2) : n,
    even = Array.from({ length: Math.ceil(n / cols) }, (_, i) => Math.min(cols, n - i * cols));
  const size = list => {
    const full = list.map(c => Math.min(((W * 0.97) / Math.max(c, list.length > 1 ? 2 : 1)) * 1.2, 430)),
      fit = Math.min(1, (top.height - list.length * 66) / full.reduce((a, b) => a + b));
    return list.map((c, i) => [c, Math.max(Math.min(128, full[i]), full[i] * fit)]);
  };
  const same = (() => {
      const h = Math.max(128, Math.min(((W * 0.97) / cols) * 1.2, top.height / even.length - 66, 430));
      return even.map(c => [c, h]);
    })(),
    big = { 3: [2, 1], 4: [2, 2], 5: [2, 3], 7: [3, 4] }[n];
  if (!top.outfit || W >= 560 || !big) return same;
  const other = size(big);
  return other[0][1] > same[0][1] * 1.08 ? other : same;
}
const rails = (items, make, top) => {
  let i = 0;
  return rows(items.length, top)
    .map(
      ([n, h]) =>
        `<div class="rail" style="--h:${h.toFixed()}px;--b:${Math.max(4, h * 0.019).toFixed(1)}px${innerWidth < 560 ? ";--t:15px" : ""}">${items
          .slice(i, (i += n))
          .map((x, k) => make(x, i - n + k, h))
          .join("")}</div>`,
    )
    .join("");
};
let sign = "";
function hang(items, height) {
  const now = new Set(),
    key =
      items.map(x => design(x.key)[0] + (x.time ?? "")).join() +
      L +
      document.documentElement.clientWidth +
      "x" +
      innerHeight;
  if (key === sign) return;
  sign = key;
  $("rails").innerHTML = rails(
    items,
    (x, i, h) => {
      const [art, name] = design(x.key);
      now.add(art);
      return `<button class="item${hung.has(art) ? "" : " fresh"}" style="--i:${i}" data-kind="${x.key}" aria-haspopup="dialog">${pic(art, h)}<b><bdi>${esc(name)}</bdi></b>${x.time ? `<span>${x.time}</span>` : ""}</button>`;
    },
    { width: 1500, height, outfit: true },
  );
  hung = now;
}

// The sky of a view: that of now for the first one, else that of its wettest or middle hour. "?sky=95" shows the sky of a weather code.
const asked = new URLSearchParams(location.search).get("sky");
// The weather of now. A forecast of more than an hour ago, kept for when there is no connection, says it with its hour of now.
let cut = false;
// THE PLACE behind the character. Its picture is fetched first, and the plain sky is there as long as it is not. "sky_" is what was asked for last, "ground_" the place that is on.
let sky_ = {},
  ground_ = null;
const placesOn = () => read("places", true) && !navigator.connection?.saveData;
// Moves the place to where the character stands now.
const settle_ = () => {
  if (ground_ && $("figure").offsetHeight) placeScene(ground_.box, ground_.name, $("figure"));
};
function showSky(kind, night, name = "") {
  if (sky_.kind === kind && sky_.night === night && sky_.name === name) return settle_();
  sky_.box?.remove(); // one that is still on its way
  const mine = (sky_ = { kind, night, name }),
    plain = () => {
      if (mine !== sky_) return;
      ground_ = null;
      paintSky(kind, night);
    };
  if (!name) return plain();
  if (ground_?.name === name && document.documentElement.dataset.now === kind + night + name) return settle_(); // it is still there: something else was asked for, and had not come yet
  const box = (mine.box = Object.assign(document.createElement("div"), { className: "place" }));
  $("sky").append(box);
  placeScene(box, name, $("figure"));
  const late = setTimeout(plain, 300);
  (box.firstChild?.decode() ?? Promise.reject())
    .then(() => {
      if (mine !== sky_) return;
      mine.box = null;
      ground_ = { name, box };
      paintSky(kind, night, name, box);
      settle_();
    })
    .catch(() => {
      if (mine !== sky_) return;
      box.remove();
      plain();
      sky_ = {}; // the next time it is tried again
    })
    .finally(() => clearTimeout(late));
}
{
  let asked = 0;
  const soon = () => (asked ||= requestAnimationFrame(() => ((asked = 0), settle_())));
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  const o = new ResizeObserver(soon);
  for (const id of ["figure", "now", "tools", "roombar"]) o.observe($(id));
}
const old = w => Date.now() - w.got > HOUR,
  nowOf = w => (old(w) ? moment(w.hours, Date.now()) : w.now);
function skyOver(v, live) {
  if (!v) return showSky("", false);
  const w = S.w,
    x = live ? nowOf(w) : (v.hours.find(h => h.s) ?? v.hours.find(h => h.r) ?? v.hours[v.hours.length >> 1]),
    at = live ? Date.now() : v.hours[v.hours.length >> 1].at,
    kind = skyFor(asked ? +asked : !live && x.r && x.c < 51 ? 61 : x.c),
    night = isNight(at, S.place.lat, S.place.lon);
  showSky(
    kind,
    night,
    person() && outfit && placesOn() && !$("home").hidden ? placeFor(kind, night, x.f, outfit.weather) : "",
  );
}

let view = null;
const label = p =>
  [p.name === "Your location" ? t(p.name) : p.name, p.area].filter(Boolean).join(L === "fa" ? "، " : ", ");
function draw(note) {
  const who = person();
  $("home").classList.toggle("with", !!who);
  $("person").hidden = !who;
  $("rails").hidden = !!who;
  if (who && S.occasion) {
    S.occasion = "";
    save("occasion", { is: "", day: today() });
  } // a character dresses for the weather only
  const w = S.w,
    all = w ? views(w, Date.now()) : [],
    v = all.find(x => x.name === view) ?? all[0],
    p = S.place,
    H = innerHeight;
  if (document.activeElement !== $("town")) $("town").value = p ? label(p) : "";
  $("me").innerHTML = S.name ? esc([...S.name.trim()][0].toUpperCase()) : FACE;
  $("unit").innerHTML = S.unit === "C" ? "<b>°C</b>°F" : "°C<b>°F</b>";
  $("unit").setAttribute("aria-label", "°C°F " + t(S.unit === "C" ? "Show Fahrenheit" : "Show Celsius"));
  $("here2").hidden = !!p || !navigator.geolocation;
  $("here").hidden = !navigator.geolocation;
  $("times").hidden = $("cond").hidden = !v;
  $("note").textContent = note
    ? t(note)
    : v && cut && old(w)
      ? t(
          "Can't reach the weather right now. This forecast is from {0}.",
          new Intl.DateTimeFormat(locale(), { weekday: "short", hour: "numeric", minute: "2-digit" }).format(w.got),
        )
      : v && (p.kind === "country" || p.kind === "region")
        ? t("That's the weather in the middle of {0}. Pick a city to get closer.", p.name)
        : p
          ? ""
          : t("Tap your city and I'll dress you for its weather.");
  $("note").hidden = !$("note").textContent;
  tools(!!v, who);
  $("credit").innerHTML =
    (v
      ? t("Updated {0}.", new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit" }).format(w.got)) + " "
      : "") + credit();
  const live = v && v === all[0] && !/^Tom/.test(v.name);
  if (v) {
    $("say").textContent = advice(v.items, v.hours, w);
    const n = nowOf(w);
    $("cond").innerHTML = live
      ? t("<b>{0}</b> right now, feels like {1}. {2}.", deg(n.t, S.unit), deg(n.f), t(wordFor(n.c)))
      : t(
          "<b>{0}</b> {1}, feels like {2}. {3}.",
          t(/^T/.test(v.name) ? v.name : "This " + v.name.toLowerCase()),
          range(v.hours),
          range(v.hours, true),
          skyOf(v.hours),
        );
    $("times").innerHTML = all
      .map(
        x =>
          `<button type="button" aria-pressed="${x === v}" data-view="${x.name}"><b>${t(x.name)}</b> ${range(x.hours)}</button>`,
      )
      .join("");
  } else $("say").textContent = t(p ? (note ? "No outfit yet" : "Picking your outfit…") : "Where are you?");
  lostNow(!p);
  if (!p) return forMorning();
  const items = dress(v ? v.items : ["coat", "sweater", "jeans", "boots", "umbrella", "scarf"].map(key => ({ key })));
  if (who) {
    $("person").style.opacity = v ? 1 : 0.4;
    stand(who, v);
    skyOver(v, live);
    return forMorning();
  }
  skyOver(v, live);
  hang(items, H - $("now").offsetTop - $("now").offsetHeight - $("times").offsetHeight - barHeight() - 50);
  $("rails").style.opacity = v ? 1 : 0.4;
  forMorning();
}
$("times").onclick = e => {
  const b = e.target.closest("[data-view]");
  if (!b) return;
  view = b.dataset.view;
  draw();
  $("times").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
};
