// The background: the sky of the moment, with the clouds of sky-*.webp (made by drawings/clouds.py), rain, snow, fog, stars and lightning. Codes are those of the World Meteorological Organization.
const skyFor = code =>
  code >= 95
    ? "thunder"
    : (code >= 71 && code <= 77) || code === 85 || code === 86
      ? "snow"
      : code === 65 || code === 82
        ? "pour"
        : code >= 60
          ? "rain"
          : code >= 51
            ? "drizzle"
            : code >= 45
              ? "fog"
              : code === 3
                ? "clouds"
                : code === 2
                  ? "partly"
                  : "clear";
// Is it dark there? From the height of the sun over the place.
function isNight(at, lat, lon) {
  const rad = Math.PI / 180,
    d = at / 86400000 - 10957.5,
    g = (357.529 + 0.98560028 * d) * rad,
    l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad,
    e = 23.439 * rad,
    dec = Math.asin(Math.sin(e) * Math.sin(l)),
    ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)),
    hour = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * rad - ra;
  return (
    Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(hour) < Math.sin(-2 * rad)
  );
}
// The colours of each sky: at the top, in the middle, at the bottom, and of the sheets that open over it. First by day, then by night. All dark enough for white letters.
const SKIES = {
  clear: ["#0D4674 #1A5C8A #235C7E #0F4467", "#050B1F #101D42 #232E58 #121A3B"],
  partly: ["#12486F #1E587F #285A78 #11425F", "#070D20 #141F40 #252F54 #131B39"],
  clouds: ["#2C4352 #3E5868 #385160 #233B49", "#0E1623 #1C273A #1A2538 #172136"],
  fog: ["#3D515A #495E66 #40545D #2C4049", "#1A2632 #293743 #25323E #1B2833"],
  drizzle: ["#233844 #375060 #2B424E #1F343F", "#0C141F #1A2938 #14202C #131E2A"],
  rain: ["#1B2933 #304554 #22333E #1B2C37", "#090F18 #152230 #101A25 #101A25"],
  pour: ["#141F28 #263945 #1A2831 #16242D", "#070C13 #111C27 #0D161E #0D161E"],
  snow: ["#34495D #486075 #4B6376 #2F475B", "#16233A #293A53 #2C3D55 #1D2B43"],
  thunder: ["#12142B #282947 #1C1D38 #1A1B36", "#080916 #16173A #101129 #101129"],
};
// The clouds: which picture, where it starts and how high it is (vh), how strong, how many seconds for one round.
const CLOUDS = {
  clear: [["fair", 34, 62, 0.2, 420]],
  partly: [
    ["fair", 6, 58, 0.32, 360],
    ["fair", 38, 74, 0.3, 260],
  ],
  clouds: [
    ["cover", -8, 86, 0.36, 420],
    ["cover", 26, 90, 0.28, 300],
  ],
  fog: [
    ["cover", 0, 110, 0.18, 380],
    ["cover", 30, 90, 0.2, 200],
  ],
  drizzle: [
    ["cover", -6, 70, 0.34, 380],
    ["storm", -10, 80, 0.5, 260],
  ],
  rain: [
    ["storm", -8, 84, 0.7, 320],
    ["storm", -14, 62, 0.55, 210],
  ],
  pour: [
    ["storm", -8, 100, 0.85, 240],
    ["storm", -14, 70, 0.7, 150],
  ],
  snow: [["cover", -8, 90, 0.3, 420]],
  thunder: [
    ["storm", -8, 104, 0.85, 260],
    ["storm", -14, 72, 0.7, 170],
  ],
};
const some = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""),
  dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
  tile = (w, h, inside) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inside}</svg>`)}")`;
// Small pictures that repeat without a seam: what crosses an edge is drawn on the other side too.
const rainTile = (n, long, wide, w, h) => {
  const r = dice(n * 7 + long);
  return tile(
    w,
    h,
    some(n, () => {
      const x = (4 + r() * (w - 8)).toFixed(1),
        y = r() * h,
        l = long * (0.6 + r() * 0.8),
        o = (0.35 + r() * 0.65).toFixed(2),
        s = (wide * (0.6 + r() * 0.7)).toFixed(2);
      return [0, -h]
        .map(
          d =>
            `<path d="M${x} ${(y + d).toFixed(1)}v${l.toFixed(1)}" stroke="#DCEBF2" stroke-width="${s}" stroke-linecap="round" opacity="${o}"/>`,
        )
        .join("");
    }),
  );
};
const snowTile = (n, size, w, h, soft) => {
  const r = dice(n * 11 + size * 10);
  return tile(
    w,
    h,
    (soft
      ? `<filter id="b" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="${soft}"/></filter>`
      : "") +
      some(
        n,
        () =>
          `<circle cx="${(10 + r() * (w - 20)).toFixed(1)}" cy="${(10 + r() * (h - 20)).toFixed(1)}" r="${(size * (0.65 + r() * 0.7)).toFixed(1)}" fill="#fff" opacity="${(0.55 + r() * 0.45).toFixed(2)}"${soft ? ' filter="url(#b)"' : ""}/>`,
      ),
  );
};
const starTile = () => {
  const r = dice(9);
  return tile(
    720,
    720,
    some(
      210,
      () =>
        `<circle cx="${(r() * 716 + 2).toFixed(1)}" cy="${(r() * 716 + 2).toFixed(1)}" r="${(0.35 + r() ** 3 * 1.1).toFixed(2)}" fill="${["#EAF0FF", "#FFF4DF", "#DDE8FF"][(r() * 3) | 0]}" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`,
    ),
  );
};
const MOON = `<svg class="moon" viewBox="0 0 200 200"><defs><radialGradient id="mo" cx=".4" cy=".36"><stop offset="0" stop-color="#FFFDF2"/><stop offset=".8" stop-color="#E6E4D6"/><stop offset="1" stop-color="#C6C7BC"/></radialGradient><radialGradient id="mg"><stop offset=".24" stop-color="#CFE0FF" stop-opacity=".42"/><stop offset="1" stop-color="#CFE0FF" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#mg)"/><circle cx="100" cy="100" r="30" fill="url(#mo)"/><g fill="#B4B5A9" opacity=".5"><circle cx="91" cy="94" r="7"/><circle cx="108" cy="109" r="8.5"/><circle cx="111" cy="90" r="4"/><circle cx="94" cy="115" r="3.5"/><circle cx="102" cy="82" r="2.5"/></g></svg>`;
const BOLT = `<svg class="bolt" viewBox="0 0 120 300" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M70 0L52 58L66 66L38 132L56 140L22 226L34 230L12 300M56 140L84 188L78 214L98 250" stroke="#B9C4FF" stroke-width="9" opacity=".35"/><path d="M70 0L52 58L66 66L38 132L56 140L22 226L34 230L12 300" stroke="#F4F5FF" stroke-width="3"/><path d="M56 140L84 188L78 214L98 250" stroke="#F4F5FF" stroke-width="1.6"/></svg>`;

// Where the character stands, from scenes/scenes.js, or "" under the plain sky. "felt" is what it feels like, "outfit" is the weather that the clothes are for: nobody opens an umbrella in the room or wears a coat on the beach.
const BY_DAY = ["park", "beach"]; // their pictures are of the day. A "park-night" in scenes.js is used by itself.
function placeFor(kind, night, felt, outfit) {
  const wet = outfit === "rain",
    name = ["drizzle", "rain", "pour", "thunder"].includes(kind)
      ? "street"
      : kind === "snow"
        ? "park"
        : ["clouds", "fog"].includes(kind)
          ? wet
            ? "street"
            : felt < 18
              ? "room"
              : ""
          : wet
            ? ""
            : felt >= 24 && outfit === "hot"
              ? "beach"
              : felt < 10
                ? "room"
                : "";
  return night && Object.hasOwn(SCENES, name + "-night") ? name + "-night" : night && BY_DAY.includes(name) ? "" : name;
}

// The same skies and places, small and still, behind a look in Explore: "rain", "rain-night", "beach" and so on.
const SKY_NAMES = {
  clear: "Clear",
  partly: "A few clouds",
  clouds: "Cloudy",
  fog: "Fog",
  drizzle: "Drizzle",
  rain: "Rain",
  pour: "Pouring",
  snow: "Snow",
  thunder: "Thunder",
};
const PLACE_NAMES = { street: "Street", park: "Snowy park", beach: "Beach", room: "Cosy room" };
const isPlace = name => Object.hasOwn(SCENES, name),
  // What falls in front of a place.
  FALLS = { street: "rain", park: "snow" };
const scenes_ = new Set(); // each is written into the page once
const sceneOf = name => {
  const place = isPlace(name) && name,
    [kind, night] = place
      ? [FALLS[name.split("-")[0]] ?? ""]
      : Object.hasOwn(SKIES, name.split("-")[0])
        ? name.split("-")
        : ["clear"],
    key = place || kind + (night ? "-night" : "");
  if (!scenes_.has(key)) {
    scenes_.add(key);
    const [high, mid, low] = (place ? SCENES[place].colours : SKIES[kind][night ? 1 : 0]).split(" "),
      cloud =
        !place &&
        {
          clear: ["fair", 0.18],
          partly: ["fair", 0.4],
          clouds: ["cover", 0.42],
          fog: ["cover", 0.3],
          thunder: ["storm", 0.8],
        }[kind],
      wet = {
        drizzle: [60, 12, 0.8, 0.5],
        rain: [46, 34, 1, 0.5],
        pour: [80, 44, 1.1, 0.55],
        thunder: [64, 40, 1.1, 0.45],
      }[kind],
      put = (at, image, size, place, strong) =>
        `.scene.s-${key}::${at}{background:${image} ${place}/${size};opacity:${strong}}`,
      style = document.createElement("style");
    style.textContent =
      (place
        ? `.scene.s-${key}{background:${low} url(/scenes/small/${key}.webp) 50%/cover}`
        : `.scene.s-${key}{background:linear-gradient(${high},${mid} 55%,${low})}`) +
      (cloud
        ? put("before", `url(/sky-${cloud[0]}.webp)`, "auto 62%", "30% 0", night ? cloud[1] * 0.45 : cloud[1])
        : "") +
      (wet
        ? put("after", rainTile(...wet.slice(0, 3), 320, 640), "160px 320px", "0 0", wet[3])
        : kind === "snow"
          ? put("after", snowTile(52, 1.9, 360, 480, 0), "240px 320px", "0 0", 0.85)
          : night && ["clear", "partly"].includes(kind)
            ? put("after", starTile(), "360px", "50% 0", 1)
            : "");
    document.head.append(style);
  }
  return `<i class="scene s-${key}"></i>`;
};
// "place" is the name of a place and "ground" the box with its picture: then there is no sun, no moon and no cloud, only what falls.
function paintSky(kind, night, place = "", ground = null) {
  const root = document.documentElement,
    key = kind + night + place;
  if (root.dataset.now === key) return;
  root.dataset.now = key;
  root.dataset.sky = kind;
  night ? (root.dataset.night = "") : delete root.dataset.night;
  place ? (root.dataset.place = place) : delete root.dataset.place;
  root.style.setProperty("--floor", SCENES[place]?.ground ?? 1);
  const box = document.getElementById("sky"),
    colours = (SCENES[place]?.colours ?? SKIES[kind]?.[+night])?.split(" ");
  ["--high", "--mid", "--low", "--day"].forEach((k, i) =>
    colours ? root.style.setProperty(k, colours[i]) : root.style.removeProperty(k),
  );
  document.querySelector("meta[name=theme-color]").content =
    colours?.[0] ?? getComputedStyle(root).getPropertyValue("--day").trim();
  const open = !place && ["clear", "partly"].includes(kind),
    wet =
      {
        drizzle: [[60, 12, 0.8, 0.5, 1.5]],
        rain: [
          [46, 34, 1, 0.5, 0.95],
          [26, 60, 1.5, 0.42, 0.62],
        ],
        pour: [
          [80, 44, 1.1, 0.55, 0.8],
          [48, 80, 1.7, 0.5, 0.48],
        ],
        thunder: [
          [64, 40, 1.1, 0.5, 0.85],
          [36, 74, 1.6, 0.45, 0.52],
        ],
      }[kind] ?? [];
  const air = document.createElement("div");
  air.className = "air";
  if (kind)
    air.innerHTML =
      (night && open
        ? `<i class="stars" style='background-image:${starTile()}'></i>` +
          some(
            kind === "clear" ? 14 : 6,
            i =>
              `<i class="star" style="--x:${(((i * 61.8 + 7) % 96) + 2).toFixed(1)}%;--y:${(((i * 37.7) % 74) + 3).toFixed(1)}%;--w:${2 + (i % 3) * 0.6}px;--s:${4 + (i % 5)}s;--d:-${i % 7}s"></i>`,
          ) +
          MOON
        : open
          ? '<i class="sun"></i>'
          : "") +
      ((!place && CLOUDS[kind]) || [])
        .map(
          ([art, y, h, o, s], i) =>
            `<i class="deck" style="--y:${y}vh;--h:${h}vh;--o:${night ? o * (art === "storm" ? 0.8 : 0.36) : o}"><i style="background-image:url(/sky-${art}.webp);--s:${s}s;--d:-${(s * (0.13 + i * 0.4)) | 0}s"></i></i>`,
        )
        .join("") +
      (kind === "thunder" ? `<i class="flash"></i>${place ? "" : BOLT}` : "") +
      wet
        .map(
          ([n, l, w, o, s]) =>
            `<i class="wet" style='background-image:${rainTile(n, l, w, 320, 640)};--o:${o};--s:${s}s'></i>`,
        )
        .join("") +
      (kind === "snow"
        ? [
            [52, 1.2, 0, 0.85, 17, 9],
            [22, 2.3, 0.4, 0.8, 11, 7],
            [7, 4.8, 1.8, 0.5, 7.5, 6],
          ]
            .map(
              ([n, r, b, o, s, z]) =>
                `<i class="sway" style="--z:${z}s"><i class="snow" style='background-image:${snowTile(n, r, 360, 480, b)};--o:${o};--s:${s}s'></i></i>`,
            )
            .join("")
        : "");
  if (ground) air.prepend(ground);
  const old = box.querySelectorAll(":scope > .air");
  box.append(air);
  setTimeout(() => old.forEach(x => x.remove()), old.length ? 1100 : 0); // the new sky comes up over the old one
}
