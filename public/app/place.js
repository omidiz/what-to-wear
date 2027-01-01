// The current location: after a tap on the icon, and again at each return while it is the chosen place.
let asking = false,
  locatedAt = 0;
async function nameHere(place) {
  try {
    const d = await get(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${place.lat}&longitude=${place.lon}&localityLanguage=${tongue()}`,
      ),
      name = d.city || d.locality || d.principalSubdivision;
    if (name && S.place === place) {
      place.name = name;
      place.area = d.countryName ?? "";
      place.land = d.countryCode;
      place.lang = L;
      save("place", place);
      draw();
    }
  } catch {}
} // with no name the forecast still shows
function locate() {
  if (asking || !navigator.geolocation) return;
  asking = true;
  $("here").classList.add("busy");
  if (!S.w) draw("Say yes to your location and I'll find your outfit.");
  const done = () => {
    asking = false;
    $("here").classList.remove("busy");
  };
  navigator.geolocation.getCurrentPosition(
    async g => {
      done();
      locatedAt = Date.now();
      const lat = +g.coords.latitude.toFixed(2),
        lon = +g.coords.longitude.toFixed(2),
        old = S.place,
        near = old?.here && Math.hypot(lat - old.lat, lon - old.lon) < 0.2,
        place = {
          name: near ? old.name : "Your location",
          area: near ? old.area : "",
          land: near ? old.land : undefined,
          lat,
          lon,
          here: true,
        };
      choosePlace(place);
      nameHere(place);
    },
    e => {
      done();
      const why =
        e.code === 1
          ? "Your location is off for this site. Turn it on in your browser's settings, or just type your city."
          : "Couldn't find you. Try again, or just type your city.";
      S.place ? load().then(() => draw(why)) : draw(why);
    },
    { maximumAge: 300000, timeout: 20000 },
  );
}
const refresh = () => (S.place?.here ? locate() : load());

// The search: places appear as the visitor types. The site's own list (places.json) has the countries, the provinces and the larger cities in many languages, Open-Meteo the smaller towns.
let places;
const plain = s =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\u200c/g, " ")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim();
const ownPlaces = () =>
  (places ??= Promise.all([get("places.json"), L === "fa" ? get("places-fa.json") : null])
    .then(([d, fa]) => {
      const big = new Set(d.cities.filter(x => x[5] > 100000).map(x => x[0] + x[2])),
        keys = (name, alt, here) => [plain(name), ...(here ? [plain(here)] : []), ...alt.split("|").filter(Boolean)],
        country = c => (fa ?? d).countryNames[c] || d.countryNames[c],
        comma = fa ? "، " : ", ";
      return {
        countries: d.countries.map(([name, lat, lon, alt], i) => ({
          name: fa?.countries[i] || name,
          area: "",
          kind: "country",
          lat,
          lon,
          rank: 8.5,
          keys: keys(name, alt, fa?.countries[i]),
        })),
        regions: d.regions.map(([name, c, lat, lon, alt], i) => ({
          name: fa?.regions[i] || name,
          area: country(c),
          kind: "region",
          lat,
          lon,
          rank: big.has(name + c) ? 4.8 : 6,
          keys: keys(name, alt, fa?.regions[i]),
        })), // a city goes before its province of the same name
        cities: d.cities.map(([name, region, c, lat, lon, people, z, alt], i) => {
          const [here, part, old] = fa?.cities[i].split("|") ?? [name, region]; // "old": another spelling that people may type
          return {
            name: here || name,
            area: [part !== here ? part : "", country(c)].filter(Boolean).join(comma),
            kind: "city",
            lat,
            lon,
            zone: d.zones[z],
            rank: Math.log10(people + 10),
            keys: [...keys(name, alt, fa && here), ...(old ? [plain(old)] : [])],
          };
        }),
      };
    })
    .catch(e => {
      places = null;
      throw e;
    }));
let alphabets; // the names in other alphabets come only when someone types in one
const listFor = async key => {
  const d = await ownPlaces();
  if (L !== "fa" && /[^\u0000-\u024f\u2000-\u206f]/.test(key))
    await (alphabets ??= get("places-alphabets.json")
      .then(o => {
        for (const k in o) o[k].forEach((alt, i) => alt && d[k][i].keys.push(...alt.split("|")));
      })
      .catch(e => {
        alphabets = null;
        throw e;
      }));
  return [...d.countries, ...d.regions, ...d.cities];
};
// One search box: what to do with the chosen place, and what stands in the box when nobody types.
function finder(form, input, ul, use, shown) {
  let found = [],
    active = -1,
    timer,
    stop;
  const pick = async ({ name, area, kind, lat, lon, zone, land }) => {
    shut();
    if (!zone)
      try {
        const far = x => Math.hypot(x.lat - lat, (x.lon - lon) * Math.cos(lat / 57.3));
        zone = (await ownPlaces()).cities.filter(x => x.zone).reduce((a, b) => (far(b) < far(a) ? b : a)).zone;
      } catch {}
    use({ name, area, kind, lat, lon, zone, land });
  };
  const shut = () => {
    clearTimeout(timer);
    stop?.abort();
    found = [];
    active = -1;
    ul.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };
  function show(text) {
    ul.innerHTML = found.length
      ? found
          .map(
            (x, i) =>
              `<li role="option" id="${ul.id}${i}" data-i="${i}" aria-selected="${i === active}"><b>${esc(x.name)}</b><span>${esc(x.kind === "country" ? t("Country") : x.kind === "region" ? [t("Province or state"), x.area].filter(Boolean).join(L === "fa" ? "، " : ", ") : x.area)}</span></li>`,
          )
          .join("")
      : `<li class="none">${t(text)}</li>`;
    ul.hidden = false;
    input.setAttribute("aria-expanded", "true");
    active >= 0
      ? input.setAttribute("aria-activedescendant", ul.id + active)
      : input.removeAttribute("aria-activedescendant");
  }
  async function search(q) {
    stop?.abort();
    const { signal } = (stop = new AbortController()),
      all = [],
      key = plain(q);
    let failed = 0;
    const add = list => {
      if (signal.aborted) return;
      for (const x of list)
        if (
          !all.some(
            y =>
              y.kind === x.kind &&
              (plain(y.name) === plain(x.name) ||
                (L === "fa" && x.kind === "city" && Math.hypot(x.lat - y.lat, x.lon - y.lon) < 0.05)) &&
              (x.kind === "country" || Math.hypot(x.lat - y.lat, x.lon - y.lon) < (x.kind === "city" ? 0.6 : 3)),
          )
        )
          all.push(x);
      const chosen = found[active];
      found = all.sort((a, b) => b.score - a.score).slice(0, 7);
      active = chosen ? found.indexOf(chosen) : -1;
      if (found.length) show();
    };
    const score = (keys, rank) =>
      Math.max(
        ...keys.map((k, i) =>
          k === key
            ? rank + 1.5
            : k.startsWith(key)
              ? rank - (i && key < "\u0250" ? 2 : 0)
              : k.includes(" " + key)
                ? rank - 2
                : -1,
        ),
      );
    await Promise.all([
      listFor(key)
        .then(list => add(list.map(x => ({ ...x, score: score(x.keys, x.rank) })).filter(x => x.score > 0)))
        .catch(() => failed++),
      get(
        `https://geocoding-api.open-meteo.com/v1/search?count=10&format=json&language=${tongue()}&name=${encodeURIComponent(q)}`,
        signal,
      )
        .then(d =>
          add(
            (d.results ?? [])
              .filter(x => /^PPL/.test(x.feature_code))
              .map(x => ({
                name: x.name,
                area: [x.admin1 !== x.name ? x.admin1 : "", x.country].filter(Boolean).join(L === "fa" ? "، " : ", "),
                kind: "city",
                lat: x.latitude,
                lon: x.longitude,
                zone: x.timezone,
                land: x.country_code,
                score: Math.max(0.5, score([plain(x.name)], x.population ? Math.log10(x.population) : 1.5)),
              })),
          ),
        )
        .catch(() => failed++),
    ]);
    if (!signal.aborted && !found.length)
      show(failed ? "The search isn't answering. Try again." : "Can't find that place");
  }
  input.oninput = () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) return shut();
    active = -1;
    timer = setTimeout(search, 220, q);
  };
  input.onfocus = () => {
    input.select();
    ownPlaces().catch(() => {});
  };
  input.onblur = () =>
    setTimeout(() => {
      if (document.activeElement !== input) {
        shut();
        input.value = shown();
      }
    }, 150);
  input.onkeydown = e => {
    if (e.key === "Escape") return shut();
    if (!found.length || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    active = (active + (e.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + found.length) % found.length;
    show();
  };
  ul.onpointerdown = e => e.preventDefault();
  ul.onclick = e => {
    const li = e.target.closest("[data-i]");
    if (li) pick(found[li.dataset.i]);
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q.length < 2) return;
    if (!found.length) {
      clearTimeout(timer);
      await search(q);
    }
    if (found.length) pick(found[Math.max(0, active)]);
  };
  return { shut };
}
const towns = finder($("search"), $("town"), $("list"), choosePlace, () => (S.place ? label(S.place) : ""));
$("here").onclick = $("here2").onclick = locate;
