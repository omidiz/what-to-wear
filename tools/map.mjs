// Writes the land of the map on the page "Where are you?": public/map.json. Only land and water, no borders.
// It comes from Natural Earth (public domain), by way of the package world-atlas: npm pack world-atlas, unpack it, then: node tools/map.mjs <folder>/land-50m.json
import fs from "fs";
const { transform, arcs, objects } = JSON.parse(fs.readFileSync(process.argv[2], "utf8")),
  STEP = 20, // a twentieth of a degree, about 5 km
  LEAST = 0.004; // square degrees: what a corner has to add to stay
const lines = arcs.map(a => {
  let x = 0,
    y = 0;
  return a.map(([dx, dy]) => [
    (x += dx) * transform.scale[0] + transform.translate[0],
    (y += dy) * transform.scale[1] + transform.translate[1],
  ]);
});
const ring = ids => ids.flatMap((i, n) => (i < 0 ? [...lines[~i]].reverse() : lines[i]).slice(n ? 1 : 0));
// Land that crosses the date line goes on past 180 degrees, in place of jumping to the other side of the map.
function whole(points) {
  let turn = 0;
  return points.map(([x, y], i) => {
    const jump = i ? x - points[i - 1][0] : 0;
    if (Math.abs(jump) > 180) turn -= Math.sign(jump) * 360;
    return [x + turn, y];
  });
}
const corner = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
// Takes away the corner that adds least, again and again.
function plainer(points) {
  const all = points.map(p => ({ p }));
  for (let i = 0; i < all.length; i++) [all[i].before, all[i].after] = [all[i - 1], all[i + 1]];
  let left = all.length;
  const size = x =>
    x.before && x.after ? corner(x.before.p, x.p, x.after.p) * Math.cos((x.p[1] * Math.PI) / 180) : Infinity;
  for (const x of all) x.size = size(x);
  for (;;) {
    let least = null;
    for (const x of all) if (!x.gone && (!least || x.size < least.size)) least = x;
    if (!least || least.size > LEAST || left < 5) break;
    least.gone = true;
    left--;
    least.before.after = least.after;
    least.after.before = least.before;
    for (const x of [least.before, least.after]) x.size = Math.max(size(x), least.size);
  }
  return all.filter(x => !x.gone).map(x => x.p);
}
const area = r =>
  Math.abs(r.reduce((s, [x, y], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0) / 2);
const land = [];
for (const g of objects.land.geometries)
  for (const polygon of g.type === "Polygon" ? [g.arcs] : g.arcs)
    for (const ids of polygon) {
      const r = whole(ring(ids));
      if (r.every(p => p[1] < -60) || area(r) < 0.02) continue; // without Antarctica and the smallest islands
      let x = 0,
        y = 0;
      const out = [];
      for (const [lon, lat] of plainer(r)) {
        const X = Math.round(lon * STEP),
          Y = Math.round(lat * STEP);
        if (out.length && X === x && Y === y) continue;
        out.push(X - x, Y - y);
        [x, y] = [X, Y];
      }
      if (out.length > 7) land.push(out);
    }
fs.writeFileSync(new URL("../public/map.json", import.meta.url), JSON.stringify({ step: STEP, land }));
console.log(
  land.length,
  "pieces of land,",
  land.reduce((s, r) => s + r.length / 2, 0),
  "corners",
);
