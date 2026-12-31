// The line under the weather: the occasion, whose clothes, the week, and the outfit as a picture.
const used = () =>
    Object.keys(SETS).filter(
      s => s === set() || read("used", []).includes(s) || Object.keys(S.mine).some(k => k.startsWith(s + ".")),
    ),
  OCCASION = { "": "Everyday", work: "Work", sport: "Sport", party: "Going out" };
function tools(on, who) {
  $("tools").hidden = !on;
  if (!on) return;
  $("show").hidden = modest();
  $("show").textContent = t(who ? "My clothes" : "My character");
  $("occasion").parentElement.hidden = !!who;
  const all = used(),
    opt = (v, text, is) => `<option value="${v}"${v === is ? " selected" : ""}>${t(text)}</option>`;
  $("occasion").innerHTML = Object.entries(OCCASION)
    .map(([k, v]) => opt(k, k === "work" && set() === "children" ? "School" : v, S.occasion))
    .join("");
  $("whose").innerHTML = all.map(s => opt(s, SETS[s], set())).join("");
  $("whose").parentElement.hidden = who || all.length < 2;
}
$("occasion").onchange = e => {
  S.occasion = e.target.value;
  save("occasion", { is: S.occasion, day: today() });
  draw();
};
$("whose").onchange = e => {
  take({ wardrobe: e.target.value });
  draw();
};
let toastTimer;
// Windows can lie over each other. "raise" opens one on top, also when it is open further down.
let risen = 0;
function raise(box) {
  if (box.open) box.close();
  box.risen = ++risen;
  box.showModal();
  box.scrollTo(0, 0);
}
const topBox = () =>
  [...document.querySelectorAll("dialog[open]")].sort((a, b) => (a.risen ?? 0) - (b.risen ?? 0)).at(-1);
function toast(text) {
  clearTimeout(toastTimer);
  (topBox() ?? document.body).append($("toast"));
  $("toast").textContent = t(text);
  $("toast").hidden = false;
  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
  }, 3600);
}

async function load() {
  const p = S.place;
  if (!p) return draw();
  try {
    const w = await forecast(p);
    if (S.place !== p) return;
    S.w = w;
    cut = false;
    if (!p.zone && w.zone) {
      p.zone = w.zone;
      save("place", p);
    }
    save("w4", w);
    draw();
  } catch {
    // another place may have been chosen meanwhile
    if (S.place !== p) return;
    cut = true;
    draw(
      S.w && views(S.w, Date.now()).length ? undefined : "Can't reach the weather right now. Check your connection.",
    );
  }
}
function choosePlace(place) {
  const near = S.place && Math.hypot(place.lat - S.place.lat, place.lon - S.place.lon) < 0.2;
  if (!near) {
    S.w = null;
    view = null;
  }
  place.lang = L;
  S.place = place;
  save("place", place);
  towns.shut();
  $("town").blur();
  draw();
  return load();
}
