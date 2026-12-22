// The background: the weather as flat, slow shapes. Codes are those of the World Meteorological Organization.
const CLOUD = "M22 70C6 70 2 48 20 44C18 26 42 18 52 32C62 14 92 20 92 42C112 40 116 70 96 70Z";
const skyFor = code => code >= 95 ? "thunder" : code >= 71 && code <= 77 || code === 85 || code === 86 ? "snow" : code === 65 || code === 82 ? "pour" : code >= 60 ? "rain" : code >= 51 ? "drizzle" : code >= 45 ? "fog" : code === 3 ? "clouds" : code === 2 ? "partly" : "clear";
// Is it dark there? From the height of the sun over the place.
function isNight(at, lat, lon) { const rad = Math.PI / 180, d = at / 86400000 - 10957.5, g = (357.529 + 0.98560028 * d) * rad, l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad, dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), hour = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * rad - ra;
  return Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(hour) < Math.sin(-2 * rad); }
function paintSky(kind, night) {
  const root = document.documentElement, key = kind + night; if (root.dataset.now === key) return; root.dataset.now = key; root.dataset.sky = kind; night ? root.dataset.night = "" : delete root.dataset.night;
  const spread = (n, i) => (i * 61.803 + 7) % n, list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""), wet = { drizzle: 16, rain: 36, pour: 80, thunder: 60 }[kind] ?? 0;
  const cloud = (x, y, w, l, s, d) => `<svg class="cloud" viewBox="0 14 116 58" style="--x:${x}vw;--y:${y}vh;--w:max(${w}vw,${w * 8}px);--l:${l}%;--s:${s}s;--d:-${d}s"><path d="${CLOUD}"/></svg>`;
  const clouds = { partly: [[58, 17, 26, 13, 44, 9], [-6, 52, 22, 6, 60, 30]], clouds: [[-10, 6, 36, 6, 70, 12], [54, 10, 40, 9, 56, 30], [24, 34, 30, 5, 64, 44], [70, 48, 30, 7, 48, 20], [-8, 62, 28, 7, 58, 5]], drizzle: [[50, 6, 40, 7, 60, 20], [-8, 12, 32, 5, 70, 40]], rain: [[46, 3, 44, 7, 60, 20], [-10, 8, 36, 5, 70, 40]], pour: [[40, -2, 54, 8, 60, 20], [-14, 2, 46, 6, 70, 40]], thunder: [[44, -2, 52, 9, 60, 20], [-12, 2, 44, 7, 70, 40]], snow: [[52, 4, 38, 8, 70, 20]] }[kind] ?? [];
  document.getElementById("sky").innerHTML = (night && ["clear", "partly"].includes(kind) ? list(kind === "clear" ? 34 : 16, i => `<i class="star" style="--x:${spread(100, i).toFixed(1)}vw;--y:${(i * 37.7 % 78).toFixed(1)}vh;--w:${2 + i % 3}px;--s:${4 + i % 5}s;--d:-${i % 7}s"></i>`) + '<i class="moon"></i>' : ["clear", "partly"].includes(kind) ? '<i class="sun"></i>' : "")
    + (kind === "thunder" ? '<svg class="bolt" viewBox="0 0 60 130"><path d="M36 0L4 72L27 72L16 130L58 50L33 50L50 0Z"/></svg>'.repeat(2) : "") + clouds.map(c => cloud(...c)).join("")
    + (kind === "fog" ? list(7, i => `<i class="mist" style="--y:${6 + i * 14}vh;--w:${70 + spread(50, i)}vw;--h:${6 + i % 3 * 2.5}vh;--l:${(.06 + i % 3 * .03).toFixed(2)};--s:${26 + i * 5 % 17}s;--d:-${i * 9}s"></i>`) : "")
    + list(wet, i => `<i class="drop" style="--x:${spread(108, i).toFixed(1)}vw;--w:${kind === "drizzle" ? 14 : 20 + i % 4 * 6}px;--s:${((kind === "drizzle" ? 1.5 : .75) + i * .37 % .5).toFixed(2)}s;--d:-${(i * .53 % 1.6).toFixed(2)}s"></i>`)
    + (kind === "snow" ? list(46, i => `<i class="flake" style="--x:${spread(100, i).toFixed(1)}vw;--w:${4 + i % 4 * 2}px;--s:${9 + i * 1.7 % 8}s;--d:-${(i * 2.3 % 16).toFixed(1)}s"></i>`) : "") + (kind === "thunder" ? '<i class="flash"></i>' : "");
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(root).getPropertyValue("--day").trim();
}
