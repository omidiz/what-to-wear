// The app: a look around, login, choosing the clothes, the outfit of the day, the week and trips. What to wear is worked out in outfit.js, the clothes are in clothes.js, the background in sky.js, the server in src/worker.js.
// The language: that of the address (?lang=fa), else the one chosen here before, else that of the browser. The texts are in fa.js.
const LANGS = { en: "English", fa: "فارسی" };
L = (() => {
  let kept;
  try {
    kept = JSON.parse(localStorage.getItem("wear.lang"));
  } catch {}
  return [new URLSearchParams(location.search).get("lang"), kept].find(x => LANGS[x]) ?? (PERSIAN ? "fa" : "en");
})();
const $ = id => document.getElementById(id),
  read = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem("wear." + k)) ?? f;
    } catch {
      return f;
    }
  },
  save = (k, v) => {
    try {
      localStorage.setItem("wear." + k, JSON.stringify(v));
    } catch {}
  };
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"),
  tongue = () => (L === "fa" ? "fa" : PERSIAN ? "en" : navigator.language.slice(0, 2));
const today = () => new Date().toDateString();
Object.assign(S, {
  place: read("place", null),
  unit: read("unit", L !== "fa" && /-(US|LR|KY|BS|BZ|PW|FM|MH)\b/.test(navigator.language) ? "F" : "C"),
  w: read("w4", null),
  mine: read("mine", {}),
  clothes: read("clothes", []),
  name: read("name", null),
  user: read("user", null),
  person: read("person", null), // the public name, see post.js
  city: read("city", null), // for "My city" in Explore, see city.js
});
{
  const o = read("occasion", null);
  if (o?.day === today() && OCCASIONS[o.is]) S.occasion = o.is;
} // tomorrow starts as an ordinary day
const AIM =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/></svg>';
$("here").innerHTML = AIM;
const FACE = $("me").innerHTML;
const link = (to, name) => `<a href="${to}">${name}</a>`,
  credit = () =>
    t(
      "Weather: {0} and {1} (CC BY 4.0). Places: {0}, {2}, {3} and {4} (CC BY 4.0). They only see what you type and your place, rounded to about 1 km.",
      link("https://open-meteo.com/", "Open-Meteo"),
      link("https://www.met.no/en", "MET Norway"),
      link("https://www.naturalearthdata.com/", "Natural Earth"),
      link("https://www.bigdatacloud.com/", "BigDataCloud"),
      link("https://www.geonames.org/", "GeoNames"),
    );
