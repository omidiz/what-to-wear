// THE CITIES for "My city" in Explore: larger ones near a place, and the names of countries. The list is public/cities.json, made from GeoNames by tools/cities.mjs.
// All of this is worked out on the device. The server only ever gets the number of a city that someone picked.
const AROUND = 60, // km
  WIDER = 150; // where there are fewer than three that close
// Every city as { id, land, name, lat, lon, people }, the last in thousands. "fa": the names in Persian, where there are any.
const citiesFrom = (d, fa) =>
  Object.entries(d).flatMap(([land, all]) =>
    all.map(([id, name, lat, lon, people], i) => ({ id, land, name: fa?.[land]?.[i] || name, lat, lon, people })),
  );
const kmTo = (a, b) => {
  const east = ((b.lon - a.lon + 540) % 360) - 180;
  return 111.2 * Math.hypot(b.lat - a.lat, east * Math.cos((a.lat * Math.PI) / 180));
};
// What a country is called, as it stands in a sentence.
const LAND_NAMES = {
  en: { US: "the United States", GB: "the United Kingdom" },
  fa: { US: "آمریکا", AE: "امارات", GB: "بریتانیا" },
};
function landName(land, lang = L) {
  const name =
    LAND_NAMES[lang]?.[land] ?? new Intl.DisplayNames(lang, { type: "region", style: "short" }).of(land) ?? land;
  return lang === "en" &&
    /(Islands|Republic|Emirates|Netherlands|Philippines|Bahamas|Maldives|Comoros|Gambia)$|^Isle /.test(name)
    ? "the " + name
    : name;
}
// The country of a place: from the service that found it, else by its name, else that of the nearest city.
function landOfPlace(list, place) {
  if (place.land && list.some(x => x.land === place.land)) return place.land;
  const named = (place.kind === "country" ? place.name : (place.area ?? "")).split(/[,،]/).at(-1).trim();
  if (named)
    for (const land of new Set(list.map(x => x.land)))
      if (["en", "fa"].some(l => [landName(land, l), landName(land, l).replace(/^the /, "")].includes(named)))
        return land;
  let best = null,
    km = Infinity;
  for (const x of list) {
    const k = kmTo(place, x);
    if (k < km) [best, km] = [x, k];
  }
  return best?.land;
}
// What someone there can pick: up to five cities, then the whole country. What is large and above all what is close comes first, and more so in the own country.
// For a whole country as the place: that country, then its largest cities.
function choicesNear(list, place) {
  const land = landOfPlace(list, place);
  if (place.kind === "country")
    return [
      { id: land, land, name: landName(land) },
      ...list
        .filter(x => x.land === land)
        .sort((a, b) => b.people - a.people)
        .slice(0, 5),
    ];
  const weight = x => ((x.land === land ? 4 : 1) * Math.sqrt(x.people)) / (x.km + 6) ** 2,
    wide = list
      .filter(x => Math.abs(x.lat - place.lat) < 1.5)
      .map(x => ({ ...x, km: kmTo(place, x) }))
      .filter(x => x.km <= WIDER),
    near = wide.filter(x => x.km <= AROUND),
    cities = (near.length < 3 ? wide : near).sort((a, b) => weight(b) - weight(a)).slice(0, 5),
    lands = [...new Set([land, ...cities.map(x => x.land)])].map(x => ({ id: x, land: x, name: landName(x) }));
  return [...cities, ...lands];
}
