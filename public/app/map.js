// THE MAP on the page "Where are you?", for those who have no place yet: land, water and the cities, drawn here. It opens near the visitor, by the time zone of the device, so nobody has to be asked. map.json is made by tools/map.mjs.
// "x" and "y" go from 0 to 1 over the whole world (Mercator). "wide" is how many pixels the whole world has.
const CLOSEST = 400 * 360; // 400 pixels for one degree
const across = lon => (lon + 180) / 360,
  down = lat => (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
let land, // a Path2D, 1000 units wide
  towns_, // the cities, the largest first
  eye = null, // { x, y, wide }: what is in the middle of the free part
  guess = null, // the largest city of the visitor's time zone
  aimed = null, // the city under the mouse, or the one just tapped
  dots = [],
  flying = 0,
  due = 0,
  touched = false;
const sheet = $("map").firstElementChild;
function lostNow(lost) {
  $("home").classList.toggle("lost", lost);
  if (!$("home").hidden) setPoster(lost && "map");
  $("map").hidden = !lost;
  const who = person();
  $("guide").hidden = !lost || !who;
  if (!lost) return;
  if (who) showBig($("guide"), who, "cool");
  openMap();
}
async function openMap() {
  drawMap();
  try {
    if (!land) {
      const d = await get("map.json"),
        path = new Path2D(),
        unit = 1000 / d.step;
      for (const r of d.land) {
        let lon = 0,
          lat = 0;
        for (let i = 0; i < r.length; i += 2) {
          lon += r[i];
          lat += r[i + 1];
          path[i ? "lineTo" : "moveTo"](across(lon / d.step) * 1000, down(lat / d.step) * 1000);
        }
        path.closePath();
      }
      land = path;
      drawMap();
    }
    if (towns_?.L === L) return;
    const all = (await ownPlaces()).cities.map(c => ({ ...c, rank: c.rank || 1, x: across(c.lon), y: down(c.lat) }));
    all.sort((a, b) => b.rank - a.rank);
    all.L = L;
    towns_ = all;
    const here = zone(),
      // some browsers still say "Asia/Calcutta"
      same = z => z === here || new Intl.DateTimeFormat("en", { timeZone: z }).resolvedOptions().timeZone === here,
      mine = all.some(c => c.zone === here) ? here : [...new Set(all.map(c => c.zone))].find(z => z && same(z));
    guess = all.find(c => mine && c.zone === mine) ?? null;
    if (guess && !touched) fly(guess.x, guess.y, near());
    else drawMap();
  } catch {} // without the map there is still the search and the button
}
// The free part of the page, beside the words and the character.
const middle = () => {
  const W = sheet.clientWidth,
    H = sheet.clientHeight,
    top = $("now").offsetTop + $("now").offsetHeight,
    side = $("guide").hidden ? 0 : (L === "fa" ? 1 : -1) * 0.09;
  return [W * (0.5 + side), H - top > 160 ? (top + H) / 2 : H * 0.6];
};
const near = () => Math.max(20, Math.min(54, sheet.clientWidth / 30)) * 360,
  least = () => Math.max(sheet.clientWidth, 640);
function keep(e) {
  e.wide = Math.max(least(), Math.min(CLOSEST, e.wide));
  e.x = ((e.x % 1) + 1) % 1;
  e.y = Math.max(0.12, Math.min(0.72, e.y));
  return e;
}
function moveTo_(e) {
  eye = keep(e);
  due ||= requestAnimationFrame(() => {
    due = 0;
    drawMap();
  });
}
// Moves there: first further away when it is far, then close.
function fly(x, y, wide, then) {
  cancelAnimationFrame(flying);
  const from = { ...eye },
    to = keep({ x, y, wide });
  let dx = to.x - from.x;
  if (Math.abs(dx) > 0.5) dx -= Math.sign(dx);
  const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900,
    start = performance.now();
  const step = now => {
    const k = time ? Math.min(1, Math.max(0, (now - start) / time)) : 1,
      s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2,
      wide = from.wide * (to.wide / from.wide) ** s,
      // the closer it gets, the less it still moves
      moved = Math.abs(to.wide / from.wide - 1) < 0.01 ? s : (1 / from.wide - 1 / wide) / (1 / from.wide - 1 / to.wide);
    eye = keep({ x: from.x + dx * moved, y: from.y + (to.y - from.y) * moved, wide });
    drawMap();
    if (k < 1) flying = requestAnimationFrame(step);
    else then?.();
  };
  step(time ? start : 0);
}
// Where words and buttons are, nothing else is written.
function taken() {
  const box = $("map").getBoundingClientRect(),
    list = [...document.querySelectorAll("#home > header, #say, #note, #here2, #wide, #tabs button")]
      .filter(e => e.offsetWidth)
      .map(e => e.getBoundingClientRect())
      .map(r => [r.left - box.left - 8, r.top - box.top - 4, r.right - box.left + 8, r.bottom - box.top + 4]);
  const pic = $("guide").hidden || $("guide").querySelector("img");
  if (pic?.getBoundingClientRect) {
    const r = pic.getBoundingClientRect(),
      w = r.width * 0.15;
    list.push([r.left - box.left + w, r.top - box.top + r.height * 0.08, r.right - box.left - w, r.bottom]);
  }
  return list;
}
const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
function drawMap() {
  const W = sheet.clientWidth,
    H = sheet.clientHeight;
  if (!W || !H) return;
  eye ??= keep({ x: across(-new Date().getTimezoneOffset() * -0.25), y: 0.4, wide: least() });
  const sharp = Math.min(devicePixelRatio, 2),
    g = sheet.getContext("2d"),
    [mx, my] = middle(),
    { wide } = eye,
    left = mx - eye.x * wide,
    top = my - eye.y * wide;
  if (sheet.width !== Math.round(W * sharp) || sheet.height !== Math.round(H * sharp)) {
    sheet.width = Math.round(W * sharp);
    sheet.height = Math.round(H * sharp);
  }
  const colors = getComputedStyle(sheet),
    color = name => colors.getPropertyValue(name).trim(),
    ink = color("--ink");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, sheet.width, sheet.height);
  $("wide").hidden = wide < least() * 1.5;
  if (!land) return;
  g.lineJoin = "round";
  for (let i = -Math.ceil(left / wide) - 1; left + (i - 1) * wide < W; i++) {
    const k = (wide / 1000) * sharp;
    g.setTransform(k, 0, 0, k, (left + i * wide) * sharp, top * sharp);
    g.strokeStyle = color("--shore");
    g.lineWidth = 14 / (wide / 1000);
    g.stroke(land);
    g.fillStyle = color("--land");
    g.fill(land);
  }
  g.setTransform(sharp, 0, 0, sharp, 0, 0);
  dots = [];
  if (!towns_) return;
  // The largest cities come first. Each needs room for its dot and its name, else it waits until the map is closer.
  const full = taken(),
    most = Math.max(20, (W * H) / 13000);
  g.textBaseline = "middle";
  g.direction = L === "fa" ? "rtl" : "ltr";
  g.textAlign = "left";
  const put = c => {
    for (let i = Math.ceil(-left / wide - c.x); left + (c.x + i) * wide < W; i++) {
      const x = left + (c.x + i) * wide,
        y = top + c.y * wide,
        main = c === guess || c === aimed,
        size = main ? 21 : c.rank > 6.2 ? 17 : 15,
        r = main ? 9 : Math.max(3, Math.min(7, (c.rank - 3) * 1.7)),
        dot = [x - r - 4, y - r - 4, x + r + 4, y + r + 4];
      if (y < 0 || y > H || full.some(o => hits(o, dot))) continue;
      g.font = `${main ? 700 : 600} ${size}px Playpen, system-ui, sans-serif`;
      const w = g.measureText(c.name).width,
        gap = r + 6,
        // beside the dot, or below or above it
        box = [
          [x + gap, y],
          [x - gap - w, y],
          [x - w / 2, y + gap + size / 2],
          [x - w / 2, y - gap - size / 2],
        ]
          .map(([a, b]) => [a - 5, b - size * 0.7, a + w + 5, b + size * 0.7])
          .find(o => o[0] > 2 && o[2] < W - 2 && o[1] > 0 && o[3] < H && !full.some(f => hits(f, o)));
      if (!box && !main) continue;
      full.push(dot, ...(box ? [box] : []));
      dots.push({ c, x, y, box });
      if (box) {
        g.fillStyle = ink;
        g.fillText(c.name, box[0] + 5, (box[1] + box[3]) / 2 + 1);
      }
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fillStyle = main ? color("--pin") : ink;
      g.fill();
      if (main) {
        g.lineWidth = 3;
        g.strokeStyle = ink;
        g.stroke();
      }
    }
  };
  if (aimed) put(aimed);
  if (guess && guess !== aimed) put(guess);
  for (const c of towns_) {
    if (dots.length > most) break;
    if (c !== guess && c !== aimed) put(c);
  }
}
// The dot or the name that is meant: a finger is not exact.
function dotAt(x, y, reach) {
  let best = null,
    far = reach;
  for (const d of dots) {
    const b = d.box,
      out = b ? Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])) + 4 : Infinity,
      away = Math.min(Math.hypot(d.x - x, d.y - y), out);
    if (away < far) [best, far] = [d, away];
  }
  return best;
}
function takeCity(c) {
  aimed = c;
  touched = true;
  drawMap();
  const { name, area, kind, lat, lon, zone } = c;
  setTimeout(() => {
    aimed = null;
    if (!S.place) choosePlace({ name, area, kind, lat, lon, zone });
  }, 260);
}
// Goes "times" closer, and what is under the point x, y stays there.
function closer(x, y, times, slowly) {
  const [mx, my] = middle(),
    wide = Math.max(least(), Math.min(CLOSEST, eye.wide * times)),
    k = 1 / eye.wide - 1 / wide,
    to = { x: eye.x + (x - mx) * k, y: eye.y + (y - my) * k, wide };
  slowly ? fly(to.x, to.y, to.wide) : moveTo_(to);
}
{
  const fingers = new Map();
  let moved = 0;
  const point = e => {
    const r = sheet.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  sheet.onpointerdown = e => {
    if (e.button) return;
    document.activeElement?.blur();
    cancelAnimationFrame(flying);
    if (!fingers.size) moved = 0;
    fingers.set(e.pointerId, point(e));
    sheet.setPointerCapture(e.pointerId);
  };
  sheet.onpointermove = e => {
    const now = point(e),
      was = fingers.get(e.pointerId);
    if (!was) {
      const c = e.pointerType === "mouse" ? (dotAt(...now, 16)?.c ?? null) : null;
      sheet.style.cursor = c ? "pointer" : "";
      if (c !== aimed) {
        aimed = c;
        drawMap();
      }
      return;
    }
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    fingers.set(e.pointerId, now);
    if (moved < 6 && !other) return;
    touched = true;
    if (other) {
      const size = p => Math.hypot(p[0] - other[0], p[1] - other[1]);
      closer((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, size(now) / Math.max(20, size(was)));
    }
    const part = other ? 2 : 1;
    moveTo_({ ...eye, x: eye.x - (now[0] - was[0]) / part / eye.wide, y: eye.y - (now[1] - was[1]) / part / eye.wide });
  };
  sheet.onpointerup = sheet.onpointercancel = e => {
    const was = fingers.get(e.pointerId);
    if (!fingers.delete(e.pointerId) || fingers.size || moved >= 6 || e.type === "pointercancel" || !towns_) return;
    const d = dotAt(...was, e.pointerType === "mouse" ? 16 : 26);
    if (d) return takeCity(d.c);
    touched = true;
    if (eye.wide < CLOSEST * 0.9) return closer(...was, 2.6, true);
    // From here on every place is close to some city.
    const far = o => Math.hypot(o.x - was[0], o.y - was[1]),
      best = dots.reduce((a, b) => (!a || far(b) < far(a) ? b : a), null);
    if (best) takeCity(best.c);
  };
  sheet.onpointerleave = () => {
    if (!aimed || fingers.size || S.place) return;
    aimed = null;
    drawMap();
  };
  sheet.addEventListener(
    "wheel",
    e => {
      e.preventDefault();
      cancelAnimationFrame(flying);
      touched = true;
      closer(...point(e), Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : e.ctrlKey ? 0.01 : 0.002)));
    },
    { passive: false },
  );
  $("wide").onclick = () => {
    touched = true;
    fly(eye.x, 0.4, least());
  };
  new ResizeObserver(() => $("map").hidden || drawMap()).observe($("map"));
  document.fonts?.addEventListener("loadingdone", () => $("map").hidden || drawMap());
}
