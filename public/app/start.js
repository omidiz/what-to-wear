// The language. The fixed texts of the page are translated in place, the others when their screen is drawn again.
const FIXED = [];
{
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
    nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const text = n.data.trim(),
      box = n.parentElement;
    if (FA[text])
      FIXED.push(
        box.childNodes.length === 1
          ? () => {
              box.textContent = t(text);
            }
          : () => {
              n.data = t(text);
            },
      );
  }
  for (const at of ["aria-label", "placeholder", "title"])
    for (const x of document.querySelectorAll(`[${at}]`)) {
      const text = x.getAttribute(at);
      if (FA[text]) FIXED.push(() => x.setAttribute(at, t(text)));
    }
}
const langs = () => {
  for (const b of $("langs").children) b.setAttribute("aria-pressed", b.dataset.lang === L);
};
function again() {
  if (!$("home").hidden) draw();
  else if (!$("setup").hidden) ask();
  else if (!$("sets").hidden) askSet();
  else if (!$("welcome").hidden) welcome();
  else if (!$("cast").hidden) askWho();
  else if (!$("explore").hidden) drawExplore();
  else if (!$("gate").hidden) {
    const kept = ["password", "recovery"].map(k => [k, $(k).value]);
    mode(doing);
    for (const [k, v] of kept) $(k).value = v;
  }
}
function dressPage() {
  const root = document.documentElement,
    other = L === "fa" ? "en" : "fa";
  root.lang = L;
  root.dir = L === "fa" ? "rtl" : "ltr";
  document.title = L === "fa" ? "Wear | امروز چی بپوشم؟" : "Wear";
  hours12();
  for (const f of FIXED) f();
  $("toast").hidden = true;
  $("here2").innerHTML = AIM + t("Use my current location");
  for (const id of ["tongue", "tongue2"]) Object.assign($(id), { textContent: LANGS[other], lang: other, dir: "auto" });
  for (const a of document.querySelectorAll('a[href^="/privacy"]')) a.href = "/privacy" + (L === "fa" ? "#fa" : "");
  $("peek").textContent = t($("password").type === "text" ? "Hide" : "Show");
}
// The chosen place in the new language: the current location is named again, another one is found in the site's own list.
async function namePlace() {
  const p = S.place;
  if (!p || (p.lang ?? "en") === L) return;
  if (p.here) return nameHere(p);
  try {
    const d = await ownPlaces(),
      x = d[{ country: "countries", region: "regions" }[p.kind] ?? "cities"].find(
        x => Math.hypot(x.lat - p.lat, x.lon - p.lon) < 0.03,
      );
    if (x && S.place === p) {
      p.name = x.name;
      p.area = x.area;
      p.lang = L;
      save("place", p);
      if (!$("home").hidden) draw();
    }
  } catch {}
}
function speak(to) {
  if (to === L || !LANGS[to]) return;
  L = to;
  save("lang", L);
  places = cities = null;
  towns.shut();
  sign = "";
  dressPage();
  again();
  if ($("profile").open) {
    wardrobe();
    langs();
    talk();
    settings();
    $("renamed").hidden = true;
  }
  namePlace();
}
$("tongue").onclick = $("tongue2").onclick = () => speak(L === "fa" ? "en" : "fa");
$("langs").onclick = e => speak(e.target.dataset.lang);

// Start: the clothes show at once for someone who was here before, while the server confirms the session.
let width = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === width) return;
  width = innerWidth;
  if ($("gate").hidden || document.activeElement?.tagName !== "INPUT") again();
});
setInterval(() => !$("home").hidden && S.place && refresh(), 600000);
addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !$("home").hidden && S.place)
    S.place.here && Date.now() - locatedAt < 600000 ? load() : refresh();
});
addEventListener("online", () => S.user && push());
(async () => {
  let link = null;
  {
    const url = new URL(location);
    if (url.searchParams.has("lang")) {
      save("lang", L);
      url.searchParams.delete("lang");
    }
    if (url.searchParams.has("look")) {
      link = url.searchParams.get("look");
      url.searchParams.delete("look");
    }
    if (url.href !== location.href) history.replaceState(null, "", url);
  }
  dressPage();
  namePlace();
  await Promise.race([
    Promise.all([
      document.fonts?.load("600 40px Playpen"),
      L === "fa" && document.fonts?.load("600 40px Playpen", "س"),
    ]),
    new Promise(done => setTimeout(done, 700)),
  ]).catch(() => {});
  if (S.user || S.mine.wardrobe) next();
  if (link !== null) openLinked(link);
  const r = await api("GET", "me");
  if (r.ok) {
    const first = !S.user || S.user !== r.data.email;
    enter(r.data);
    if (first || ($("home").hidden && $("explore").hidden)) next();
    else draw();
  } else if (r.status === 401 && S.user) forget();
  else if (!S.user && $("home").hidden && $("cast").hidden && $("sets").hidden && $("explore").hidden) next();
  {
    const on = read("morning", null);
    if (on && on.zone !== zone() && canPush()) ring(on.hour, on.minute).catch(() => {});
  } // the clock of a traveller
})();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
