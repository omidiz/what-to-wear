// THE WEEK, AND PACKING FOR A TRIP. Both ask for up to 16 days of weather.
const dayName = (at, w, long) =>
  new Intl.DateTimeFormat(locale(), {
    timeZone: "UTC",
    weekday: long ? "long" : "short",
    day: "numeric",
    month: long ? "long" : "short",
  }).format(at + w.off * 1000);
// The outfit of every whole day of a forecast.
function outfits(w, now) {
  const out = [],
    from = dayAt(w, now) + (hourAt(w, now) >= 21 ? 1 : 0);
  for (let d = from; ; d++) {
    const hours = between(w, now, d, 6, 23);
    if (!hours.length || (d > from && hours.length < 3)) return out;
    out.push({ day: d, hours, items: dress(choose(hours).map(([key]) => ({ key }))) });
  }
}
let far = null; // the long forecast of the chosen place
async function openWeek() {
  $("days").innerHTML = `<p>${t("Checking the week…")}</p>`;
  tripDays();
  if (!$("ahead").open) $("ahead").showModal();
  $("ahead").scrollTop = 0;
  const p = S.place;
  try {
    if (!far || far.p !== p || Date.now() - far.w.got > 1800000) far = { p, w: await forecast(p, 8) };
  } catch {
    $("days").innerHTML = `<p>${t("Can't reach the weather right now. Check your connection.")}</p>`;
    return;
  }
  const w = far.w,
    now = Date.now(),
    first = dayAt(w, now);
  $("days").innerHTML = outfits(w, now)
    .slice(0, 7)
    .map(d => {
      const names = d.items.map(x => design(x.key));
      return `<li><div><b>${d.day === first ? t("Today") : d.day === first + 1 ? t("Tomorrow") : dayName(d.hours[0].at, w)}</b><span>${range(d.hours)}</span><span>${skyOf(d.hours)}</span></div><div class="mini">${names.map(([art]) => pic(art, 92)).join("")}</div><small>${esc(names.map(x => x[1]).join(L === "fa" ? "، " : ", "))}</small></li>`;
    })
    .join("");
}
$("week").onclick = openWeek;
let goal = null;
const goals = finder(
  $("trips"),
  $("where"),
  $("wheres"),
  p => {
    goal = p;
    $("where").value = label(p);
    $("where").blur();
    pack();
  },
  () => (goal ? label(goal) : ""),
);
function tripDays() {
  const now = new Date(),
    days = Array.from(
      { length: 15 },
      (_, i) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + i)),
    ),
    old = [$("from").value, $("till").value],
    show = d =>
      new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(
        d,
      );
  for (const id of ["from", "till"])
    $(id).innerHTML = days.map(d => `<option value="${+d}">${show(d)}</option>`).join("");
  const has = v => days.some(d => String(+d) === v);
  $("from").value = has(old[0]) ? old[0] : +days[1];
  $("till").value = has(old[1]) ? old[1] : +days[4];
}
$("from").onchange = $("till").onchange = e => {
  if (+$("till").value < +$("from").value) (e.target === $("from") ? $("till") : $("from")).value = e.target.value;
  if (goal) pack();
};
// How many of a kind for some days. Tops are fresh every day, trousers last three.
const pieces = (kind, days) =>
  ["tee", "longtee", "tunic"].includes(kind)
    ? Math.min(days, 7)
    : ["jeans", "shorts", "sweater"].includes(kind)
      ? Math.min(Math.ceil(days / 3), 4)
      : kind === "headscarf"
        ? Math.min(Math.ceil(days / 2), 4)
        : 1;
async function pack() {
  const p = goal,
    box = $("trip"),
    a = +$("from").value / 24 / HOUR,
    b = +$("till").value / 24 / HOUR;
  box.innerHTML = `<p>${t("Packing…")}</p>`;
  let w;
  try {
    w = await forecast(p, 16);
  } catch {
    box.innerHTML = `<p>${t("Can't reach the weather right now. Check your connection.")}</p>`;
    return;
  }
  if (p !== goal) return;
  const days = [];
  for (let d = a; d <= b; d++) {
    const hours = w.hours.filter(x => dayAt(w, x.at) === d && hourAt(w, x.at) >= 6 && hourAt(w, x.at) < 23);
    if (hours.length > 2) days.push({ hours, items: dress(choose(hours).map(([key]) => ({ key }))) });
  }
  if (!days.length) {
    box.innerHTML = `<p>${t("The forecast doesn't reach that far yet. Try closer dates.")}</p>`;
    return;
  }
  const n = {};
  for (const d of days) for (const { key } of d.items) n[key] = (n[key] ?? 0) + 1;
  const items = Object.keys(n).sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y)),
    wet = days.filter(d => d.hours.some(x => x.r || x.s)).length,
    count = b - a + 1;
  box.innerHTML = `<p><b>${esc(p.name)}</b> ${t(
    "will be {0}, feels like {1}.",
    ...[false, true].map(feels =>
      range(
        days.flatMap(d => d.hours),
        feels,
      ),
    ),
  )} ${wet ? t(wet === 1 ? "1 wet day." : "{0} wet days.", D(wet)) : t("No rain in sight.")}${days.length < count ? " " + t("I can only see {0} of your {1} days so far.", D(days.length), D(count)) : ""}</p><p class="hint">${t("Tap things as you pack them.")}</p><div class="bag">${items
    .map(k => {
      const [art, name] = design(k),
        c = pieces(k, n[k]);
      return `<button type="button" class="item" aria-pressed="false">${pic(art, 118)}<b><bdi>${esc(name)}</bdi></b>${c > 1 ? `<span>× ${D(c)}</span>` : ""}</button>`;
    })
    .join(
      "",
    )}</div><p>${t("And don't forget: underwear and socks × {0}, pyjamas, a toothbrush and your charger.", D(Math.min(count + 1, 9)))}</p>`;
}
$("trip").onclick = e => {
  const b = e.target.closest(".bag .item");
  if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
};

