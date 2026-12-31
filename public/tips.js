// STYLING TIPS. Which pieces go well with what the character wears, and why. Only rules, worked out on this device: the weather, the colors, the patterns and the occasions. How it looks is in app/dress.js.
// The kind of each design, also of those that only hang there for an occasion.
const KIND_OF = {};
for (const k in WARDROBE) for (const s in SETS) for (const x of WARDROBE[k][s] ?? []) KIND_OF[x] ??= k;
for (const o of Object.values(OCCASIONS))
  for (const x of Object.values(o)) for (const k in x) for (const a of x[k].split(" ")) KIND_OF[a] ??= k;

// COLORS as an eye sees them (OKLCH): l how light, c how strong, h which one, in degrees.
const lch = hex => {
  const [r, g, b] = [0, 2, 4].map(i => {
      const x = Math.min(1, parseInt(hex.slice(i, i + 2), 16) / 232); // as "dye" in doll.js shows it
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    }),
    [p, q, s] = [
      0.4122 * r + 0.5363 * g + 0.0515 * b,
      0.2119 * r + 0.6807 * g + 0.1074 * b,
      0.0883 * r + 0.2817 * g + 0.63 * b,
    ].map(Math.cbrt),
    A = 1.978 * p - 2.4286 * q + 0.4506 * s,
    B = 0.026 * p + 0.7828 * q - 0.8088 * s;
  return {
    l: 0.2105 * p + 0.7936 * q - 0.0041 * s,
    c: Math.hypot(A, B),
    h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  };
};
const colorName = ({ l, c, h }) => {
  if (c < 0.022 || (l < 0.36 && c < 0.035) || (l < 0.31 && c < 0.045))
    return l > 0.93 ? "white" : l > 0.42 ? "grey" : "black";
  if (h > 45 && h < 100 && c < (h < 60 ? 0.07 : 0.098))
    return l > 0.93 && c < 0.075 ? "white" : l > 0.72 ? "beige" : "brown";
  if (h >= 325 || h < 12) return l > 0.64 ? "pink" : h > 200 && h < 352 && c < 0.12 ? "purple" : "red";
  if (h < 40)
    return l > 0.72 && c < 0.13
      ? "pink"
      : l < 0.52 && c < 0.1
        ? "brown"
        : h > 32 && l > 0.63 && c > 0.15
          ? "orange"
          : "red";
  if (h < 72) return l < 0.62 || (l < 0.73 && c < 0.115) ? "brown" : "orange";
  if (h < 112) return l < 0.65 ? (h < 100 ? "brown" : "green") : c < 0.06 && l > 0.93 ? "white" : "yellow";
  if (h < 170 || (h < 200 && l < 0.5)) return "green";
  if (h < 215) return "turquoise";
  if (h < 280) return l < 0.42 ? "navy" : "blue";
  return "purple";
};
const QUIET = ["white", "beige", "grey", "black", "navy", "brown"];
const apart = (a, b) => Math.abs(((a.h - b.h + 540) % 360) - 180);

// A PIECE with all that counts for its looks.
const NOUN = {
    dress: "dress",
    midi: "skirt",
    mini: "skirt",
    shorts: "shorts",
    muffs: "hat",
    beanie: "hat",
    cap: "hat",
    sunhat: "hat",
    shirt: "shirt",
  },
  NOUN_OF = {
    coat: "coat",
    raincoat: "raincoat",
    jacket: "jacket",
    sweater: "sweater",
    longtee: "top",
    tee: "top",
    jeans: "trousers",
    shorts: "shorts",
    socks: "socks",
    shoes: "shoes",
    sandals: "sandals",
    boots: "boots",
    scarf: "scarf",
    woolhat: "hat",
    sunhat: "hat",
    umbrella: "umbrella",
  },
  // How much of it is seen
  AREA = { outer: 1, sweater: 0.9, top: 0.8, legs: 0.7, scarf: 0.5, feet: 0.45, hat: 0.45, umbrella: 0.3, socks: 0.2 };
const STYLES = {};
for (const o in OCCASIONS)
  for (const x of Object.values(OCCASIONS[o]))
    for (const arts of Object.values(x)) for (const a of arts.split(" ")) (STYLES[a] ??= new Set()).add(o);
const pieces_ = new Map();
const pieceOf = ({ key, art, whole }) => {
  if (!pieces_.has(art)) {
    const d = DOLL[art],
      color = lch(d.color),
      name = colorName(color),
      second = d.second && lch(d.second);
    pieces_.set(art, {
      key,
      art,
      whole: !!whole,
      slot: SLOT[key],
      shape: d.shape,
      noun: NOUN[d.shape] ?? NOUN_OF[key],
      color,
      name,
      quiet: QUIET.includes(name) || (key === "jeans" && d.shape === "jeans" && color.c < 0.1), // blue jeans go with everything
      second: second && { ...second, name: colorName(second) },
      // a different color on the sleeves is no pattern
      pattern: "scd".includes(d.mark ?? "-") ? d.mark : null,
      styles: STYLES[art] ?? new Set(),
    });
  }
  return pieces_.get(art);
};
// A closed coat hides what is under it, a sweater the top.
const CLOSED = ["coat", "puffer", "raincoat", "teddy", "bomber", "hoodie", "sweater", "rollneck"];
const shown = list => {
  const all = list.map(pieceOf),
    closed = slot => all.some(x => x.slot === slot && CLOSED.includes(x.shape));
  return all.filter(
    x =>
      !(["sweater", "top"].includes(x.slot) && closed("outer")) && !(x.slot === "top" && !x.whole && closed("sweater")),
  );
};

// THE WEATHER. What of the plan is not on yet. A coat does for a jacket too.
const does = key => (key === "jacket" ? ["jacket", "coat", "raincoat"] : (DOES[key] ?? [key]));
function missing(list, items) {
  const whole = list.some(x => x.whole),
    slots = new Set();
  return items
    .map(x => x.key)
    .filter(k => {
      if (!SLOT[k] || slots.has(SLOT[k])) return false; // one hat is enough
      slots.add(SLOT[k]);
      return !(whole && SLOT[k] === "legs") && !list.some(x => does(k).includes(x.key));
    });
}
const WARM = { coat: 17, scarf: 16, woolhat: 15, jacket: 22, sweater: 23 };
const tooWarm = (list, items, hours) => {
  const hot = Math.max(...hours.map(felt));
  return list.filter(x => hot >= (WARM[x.key] ?? 99) && !items.some(y => y.key === x.key));
};
// The kinds worth a tip in this weather.
const SENSE = {
  cold: ["coat", "scarf", "woolhat", "boots", "jeans"],
  cool: ["jacket", "sweater", "scarf", "woolhat", "shoes", "boots", "jeans"],
  mild: ["longtee", "tee", "jacket", "sweater", "jeans", "shoes", "scarf", "woolhat", "sunhat"],
  hot: ["tee", "shorts", "sandals", "shoes", "sunhat", "jacket"],
  rain: ["raincoat", "boots", "umbrella", "scarf", "jeans"],
};
function kindsFor(weather, items, hours) {
  const hot = Math.max(...hours.map(felt)),
    needs = items.map(x => x.key).filter(k => SLOT[k]),
    fine = k => (k === "sunhat" ? hot >= 15 : hot < (WARM[k] ?? 99));
  return [...new Set([...needs, ...SENSE[weather].filter(fine)])];
}

// THE POINTS of a piece beside the others. Each reason has a type and its words; the strongest one is told.
function points(x, others, { needed, focus }) {
  const why = [];
  let sum = 0;
  const add = (n, type, ...words) => {
    sum += n;
    if (type) why.push({ n, type, words });
  };
  if (needed) {
    sum += 3;
    if (WARM[x.key]) why.push({ n: 2.4, type: "warm", words: [] });
    else if (["raincoat", "umbrella"].includes(x.key) || x.shape === "wellies")
      why.push({ n: 2.4, type: "dry", words: [] });
    else if (x.key === "sunhat") why.push({ n: 2.4, type: "sun", words: [] });
  }
  const loud = others.filter(p => !p.quiet && p.color.c > 0.07 && p.slot !== "umbrella");
  for (const p of others) {
    const w = AREA[p.slot] * (p.art === focus?.art ? 1.7 : 1),
      d = apart(x.color, p.color),
      near = Math.abs(x.color.l - p.color.l);
    if (x.pattern && p.pattern) add(-2.2);
    if (x.name === p.name) {
      const plain = x.quiet && p.quiet;
      if (near < 0.11 && (plain || d < 22)) add((plain ? 1.3 : 2.6) * w, "same", x.name, p.noun);
      else add((plain ? 0.9 : 1.9) * w, plain ? null : "shade", x.name, p.noun);
    } else if (p.second && p.pattern !== null && p.second.name === x.name)
      add((x.quiet ? 1.2 : 2.7) * w, "picks", x.name, p.noun);
    else if (x.quiet && !p.quiet) add(1.5 * w, p.color.c > 0.09 ? "calm" : null, p.noun);
    else if (x.quiet && p.quiet) add(0.7 * w);
    else if (!x.quiet && !p.quiet && x.color.c > 0.06 && p.color.c > 0.06) {
      // Bold is a color that is not there yet, beside something large.
      if (d > 140)
        add(1.3 * w, AREA[p.slot] > 0.6 && !others.some(q => q.name === x.name) ? "bold" : null, x.name, p.name);
      else if (d > 28 && d < 105) add(-2.6 * w * Math.min(1.3, (x.color.c + p.color.c) / 0.24));
      else add(-0.5 * w);
    }
    const both = s => x.styles.has(s) && p.styles.has(s),
      only = (y, s) => y.styles.size === 1 && y.styles.has(s);
    if (both("work")) add(0.9 * w, "smart", p.noun);
    else if (both("party")) add(0.9 * w, "dressy", p.noun);
    else if (both("sport")) add(0.9 * w, "sporty", p.noun);
    else if (p.styles.size && x.styles.size && (only(x, "sport") || only(p, "sport"))) add(-1.6 * w);
  }
  // One color on a quiet outfit is an accent. The fourth color is too many.
  if (!x.quiet && x.color.c > 0.07 && !loud.length && others.length)
    add(1.5, others.some(p => p.name === x.name) ? null : "accent", x.name);
  if (new Set([...loud, ...(x.quiet ? [] : [x])].map(p => p.name)).size > 3) add(-1.8);
  if (
    needed &&
    x.key === "boots" &&
    x.shape !== "wellies" &&
    !["coat", "jacket"].some(k => others.some(p => p.key === k))
  )
    sum -= 1; // in the rain: rubber ones
  // Nearly always there is something to say.
  if (x.quiet) why.push({ n: 0.2, type: "easy", words: [] });
  else if (!others.some(p => p.name === x.name)) why.push({ n: 0.1, type: "fresh", words: [x.name] });
  return { sum, why: why.sort((a, b) => b.n - a.n) };
}
const REASONS = {
  warm: "Keeps you warm",
  dry: "Keeps you dry",
  sun: "Keeps the sun off",
  same: "Same {0} as the {1}",
  shade: "Another shade of {0}, like the {1}",
  picks: "Picks up the {0} of the {1}",
  calm: "Quiet, so you notice the {0}",
  accent: "A touch of {0} on a quiet outfit",
  easy: "Goes with everything",
  fresh: "Brings in some {0}",
  smart: "Smart, like the {0}",
  dressy: "Dressy, like the {0}",
  sporty: "Sporty, like the {0}",
  bold: "A bolder idea: {0} with {1}",
};
const reason = r => t(REASONS[r.type], ...r.words.map(x => t(x)));

// WHAT TO CHOOSE FROM: the wardrobe in use, what is chosen there, and the character's own clothes.
const pool = (kind, who) => {
  const s = set(),
    more = Object.values(OCCASIONS).flatMap(o => o[s]?.[kind]?.split(" ") ?? []);
  return [
    ...new Set([
      ...(WARDROBE[kind][s] ?? []),
      ...more.filter(a => KIND_OF[a] === kind),
      ...CLOSET.filter(x => x.kind === kind && x.who === who).map(x => x.id),
    ]),
  ].filter(a => DOLL[a]);
};
const jitter = art => ([...art].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 0.3; // so that equal ones do not come in the order of the list
function ranked(kind, { who, list, items, focus, wet = true }) {
  const gone = missing(list, items),
    now = list.find(x => SLOT[x.key] === SLOT[kind]),
    look = now && pieceOf(now),
    mine = design(kind)[0];
  return pool(kind, who)
    .filter(art => !list.some(x => x.art === art) && (wet || DOLL[art].shape !== "wellies")) // rubber boots are for rain and snow
    .map(art => {
      const next = putOn(who, list, kind, art),
        x = pieceOf(thing(kind, art)),
        seen = shown(next);
      if (!seen.includes(x) || (focus && !seen.some(y => y.art === focus.art))) return null;
      // The same thing in the same color is no idea.
      if (look && look.shape === x.shape && look.name === x.name && look.pattern === x.pattern) return null;
      const p = points(
        x,
        seen.filter(y => y !== x),
        { needed: gone.includes(kind), focus },
      );
      return { kind, art, sum: p.sum + jitter(art) + (art === mine ? 0.4 : 0) - (now ? 0.9 : 0), why: p.why };
    })
    .filter(Boolean)
    .sort((a, b) => b.sum - a.sum);
}
// What the tips go with: the piece that is picked up, else the largest one that shows.
const focusOf = (list, picked) => {
  const all = shown(list);
  return (
    all.find(x => x.key === picked) ??
    ["outer", "sweater", "top", "legs"].map(s => all.find(x => x.slot === s)).find(Boolean) ??
    all[0]
  );
};
// Three ideas for three places: two that surely fit, and a bolder one. "past": those that were shown before.
function tipsFor({ who, list, weather, items, hours, picked, past = [] }) {
  const focus = focusOf(list, picked),
    ask = { who, list, items, focus, wet: hours.some(x => x.r || x.s) },
    booted = /cold|rain/.test(weather) && list.some(x => x.key === "boots"),
    all = kindsFor(weather, items, hours)
      .filter(k => !(booted && /^(shoes|sandals)$/.test(k))) // warm feet stay warm
      .filter(k => SLOT[k] !== focus.slot && !(focus.whole && SLOT[k] === "legs"))
      .flatMap(k => ranked(k, ask))
      .filter(x => x.why.length),
    fresh = all.filter(x => !past.includes(x.art)),
    out = [];
  const places = new Set(all.map(x => SLOT[x.kind])).size; // with a dress on a hot day there are only two
  const take_ = (from, test) => {
    let best = null;
    for (const x of from) {
      if (out.some(y => (out.length < places ? SLOT[y.kind] === SLOT[x.kind] : y.art === x.art))) continue;
      const r = x.why
        .filter(test)
        .map(r => ({ ...r, worth: r.n - (out.some(y => y.reason.type === r.type) ? 3 : 0) })) // not the same words twice
        .sort((a, b) => b.worth - a.worth)[0];
      if (!r) continue;
      // All three together should look good too.
      const me = pieceOf(thing(x.kind, x.art)),
        n = out.reduce(
          (n, y) => {
            const o = pieceOf(thing(y.kind, y.art)),
              d = apart(me.color, o.color);
            if (me.name === o.name) return n - 0.5;
            return n - (!me.quiet && !o.quiet && d > 28 && d < 140 ? 1.5 : 0) - (me.pattern && o.pattern ? 1.5 : 0);
          },
          x.sum + r.worth * 0.5,
        );
      if (!best || n > best.n) best = { ...x, n, reason: r };
    }
    if (best) out.push(best);
    return !!best;
  };
  const safe = r => r.type !== "bold",
    daring = r => r.type === "bold",
    any = () => true;
  for (let i = 0; i < 3; i++) {
    const good = fresh.filter(x => x.sum > 0.6);
    if (i === 2 && take_(good, daring)) continue;
    take_(good, safe) || take_(fresh, safe) || take_(fresh, any) || take_(all, safe) || take_(all, any);
  }
  return { focus, tips: out.map(({ kind, art, reason }) => ({ kind, art, reason })) };
}
// Everything that is missing for the weather, in colors that go together.
function finish(who, list, items) {
  let now = list;
  for (const kind of missing(list, items)) {
    const best = ranked(kind, { who, list: now, items })[0],
      art = best?.art ?? pool(kind, who)[0]; // under a coat the color does not matter
    now = putOn(who, now, kind, art);
  }
  return now;
}
