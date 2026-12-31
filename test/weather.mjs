// Reads a made-up forecast of each weather source and checks every number that the page shows: node test/weather.mjs
import fs from "fs";
import vm from "vm";
import assert from "assert";
const D = new URL("../public/", import.meta.url),
  H = 3600000,
  t0 = Date.UTC(2026, 5, 10, 0),
  now = t0 + 6.5 * H;
let answer;
class Now extends Date {
  constructor(...a) {
    a.length ? super(...a) : super(now);
  }
  static now() {
    return now;
  }
}
const c = vm.createContext({
  navigator: { language: "en-GB" },
  fetch: async u => {
    const a = answer(new URL(u));
    return { ok: !!a, status: a ? 200 : 429, json: async () => a };
  },
  Intl,
  AbortSignal,
  Date: Now,
  Math,
  console,
});
vm.runInContext(
  ["fa.js", "clothes.js", "outfit.js"].map(f => fs.readFileSync(new URL(f, D), "utf8")).join("\n") +
    "\nhours12(); globalThis.X = { forecast, moment, range, skyOf, wordFor, views, S };",
  c,
);
const { forecast, range, skyOf, wordFor, views } = c.X,
  place = { lat: 1, lon: 1, zone: "Europe/Paris" };

// Open-Meteo gives rain for the hour before: 8 to 9 o'clock is wet, 14 to 15 snows, fog is at 5 itself.
const hourly = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  met = {
    utc_offset_seconds: 7200,
    timezone: "Europe/Paris",
    current: { temperature_2m: 12.4, apparent_temperature: 9.6, weather_code: 3 },
    hourly: {
      time: hourly(72, i => (t0 + i * H) / 1000),
      temperature_2m: hourly(72, i => 10 + (i % 24)),
      apparent_temperature: hourly(72, i => 7 + (i % 24)),
      precipitation_probability: hourly(72, i => (i === 9 ? 80 : 0)),
      precipitation: hourly(72, i => (i === 9 ? 1.2 : i === 15 ? 0.8 : 0)),
      weather_code: hourly(72, i => (i === 9 ? 61 : i === 15 ? 73 : i === 5 ? 45 : 2)),
      wind_speed_10m: hourly(72, () => 9),
      uv_index: hourly(72, i => (i === 13 ? 7 : 1)),
    },
  };
answer = u => (u.host === "api.open-meteo.com" ? met : null);
let w = await forecast(place);
assert.deepEqual([w.now.t, w.now.f, wordFor(w.now.c), w.off, w.zone], [12.4, 9.6, "Cloudy", 7200, "Europe/Paris"]);
assert.deepEqual(
  [...w.hours].filter(x => x.r).map(x => [x.at, x.c]),
  [[t0 + 8 * H, 61]],
);
assert.deepEqual(
  w.hours.filter(x => x.s).map(x => [x.at, x.c]),
  [[t0 + 14 * H, 73]],
);
assert.equal(w.hours[5].c, 45);
assert.equal(w.hours[9].c, 2);
assert.equal(w.hours[12].u, 7);
assert.equal(w.hours.length, 72);
assert.equal(range(w.hours.slice(0, 24)), "10–33°");
assert.equal(range(w.hours.slice(0, 24), true), "7–30°");
assert.equal(skyOf([w.hours[7], w.hours[8]]), "Light rain");
assert.equal(
  views(w, now)
    .map(v => v.name)
    .join(),
  "Today,Morning,Afternoon,Evening",
);
c.X.S.unit = "F";
assert.equal(range([w.hours[0], w.hours[5]]), "50–59°");
c.X.S.unit = "C";

// MET Norway takes over when Open-Meteo refuses. Its rain is for the hour that follows. Now is halfway from 6 to 7.
answer = u =>
  u.host === "api.met.no"
    ? {
        properties: {
          timeseries: hourly(60, i => ({
            time: new Date(t0 + i * H).toISOString(),
            data: {
              instant: { details: { air_temperature: i, wind_speed: 0, relative_humidity: 50 } },
              next_1_hours: {
                summary: { symbol_code: i === 9 ? "lightsleet" : i === 10 ? "heavyrain" : "partlycloudy_day" },
                details: { precipitation_amount: i === 9 || i === 10 ? 2 : 0 },
              },
            },
          })),
        },
      }
    : null;
w = await forecast(place);
assert.equal(w.now.t, 6.5);
assert.equal(w.off, 7200);
assert.deepEqual(
  [...w.hours].filter(x => x.r).map(x => [(x.at - t0) / H, wordFor(x.c)]),
  [
    [9, "Sleet"],
    [10, "Heavy rain"],
  ],
);
answer = () => null;
await assert.rejects(forecast(place));
console.log("weather: all right");
