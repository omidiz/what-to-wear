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
  if (h > 76 && h < 102 && c > 0.085 && l > 0.52 && l < 0.74) return "mustard";
  if ((h > 335 || h < 25) && l < 0.52 && c < 0.135 && c > 0.05) return "burgundy";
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
// The style of each design: s smart, c casual, p playful, a active, o for outside, r romantic.
const STYLES = Object.fromEntries(
  `s overcoat peacoat blazer suitjacket trench mac quarterzip whiteshirt oxford suittrousers brogues loafers chelsea ribbed city panama
sr wrap princess cape tweed blouse dotblouse ankle beret cloche flowerscarf evening heels midi
sc cardigan shawl rollneck polo bandshirt wide slim chinos checked chinoshorts tartan docker flatcap tartanbrolly desert tall cable compact
c longtee henley pocket tee jeans flared cutoffs sneakers slipons twotone snood beanie leaf linen plain espadrilles clogs khaki chunky scarf umbrella duck paperbag shorts
co coat parka chore jacket flannel cargo cargoshorts straps cowboy
ca bomber varsity hoodie hightops trucker cap rugby college block
cr wraptop frilltop offshoulder sundress daisydress mini ballet maryjanes wedges bows sunhat floppy frilled tiered bowknit kerchief bucket pinkrain
a gymhoodie jersey joggers leggings sporty tennis runners visor trackjacket stripejoggers tank slides
ao puffer fleece anorak storm hikers winter swim sport flipflops safari trapper earwarmer
o raincoat boots snowboots poncho dropcoat sweater biker
p bearcoat colorpuffer starcoat patchjacket stripebomber dinofleece frogcoat ladybird fishcoat dinosweater rocketsweater bunnysweater rainbowknit redstripe foxtop moontop suntee whaletee icetee patchjeans dungarees starleggings cordpants palmshorts dungashorts stripeshorts velcros startrainers kidclogs frogboots dotboots rainbowscarf foxscarf bobblehat bearhat dinocap frogbucket frogbrolly starbrolly rainbow cat woolhat
pr rosecoat heart berrytop berrydress tutu jellies heartscarf`
    .split("\n")
    .flatMap(x => {
      const [of, ...arts] = x.split(" ");
      return arts.map(a => [a, of]);
    }),
);
// That of the characters' own clothes goes by their cut.
const CUT_STYLE = {
  coat: "sc",
  puffer: "ao",
  teddy: "co",
  bomber: "ca",
  blazer: "s",
  raincoat: "o",
  hoodie: "ca",
  sweater: "c",
  cardigan: "sc",
  rollneck: "sc",
  shirt: "sc",
  tee: "c",
  longtee: "c",
  tank: "ca",
  dress: "cr",
  wide: "sc",
  slim: "sc",
  jeans: "c",
  flared: "c",
  shorts: "c",
  sneakers: "c",
  hightops: "ca",
  boots: "co",
  wellies: "o",
  sandals: "c",
  scarf: "c",
  beanie: "c",
  muffs: "ca",
  cap: "ca",
  sunhat: "cr",
  brolly: "c",
  socks: "ca",
};
// How two styles go together.
// prettier-ignore
const TOGETHER = {
  ss: 1, sc: 0.3, sr: 0.7, sp: -1.1, sa: -1.3, so: -0.4,
  cc: 0.6, cr: 0.4, cp: 0.4, ca: 0.5, co: 0.6,
  rr: 1, pr: 0.3, ar: -1.1, or: -0.4,
  pp: 1, ap: 0.4, op: 0.2,
  aa: 1, ao: 0.6, oo: 0.9,
};
const matching = (x, y) =>
  Math.max(...[...x.style].flatMap(a => [...y.style].map(b => TOGETHER[a + b] ?? TOGETHER[b + a])));
const pieces_ = new Map();
const pieceOf = ({ key, art, whole }) => {
  if (!pieces_.has(art)) {
    const d = dollOf(art),
      color = lch(d.color),
      name = colorName(color),
      second = d.second && lch(d.second);
    const quiet = QUIET.includes(name) || (key === "jeans" && d.shape === "jeans" && color.c < 0.1); // blue jeans go with everything
    pieces_.set(art, {
      key,
      art,
      whole: !!whole,
      slot: SLOT[key],
      shape: d.shape,
      noun: NOUN[d.shape] ?? NOUN_OF[key],
      color,
      name,
      quiet,
      loud: !quiet && color.c > 0.07,
      second: second && { ...second, name: colorName(second) },
      // a different color on the sleeves is no pattern
      pattern: "scd".includes(d.mark ?? "-") ? d.mark : null,
      style: STYLES[art] ?? CUT_STYLE[d.shape] ?? "c",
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

// What peeks out under an open jacket hardly counts for the whole.
const clearly = list => {
  const all = shown(list),
    outer = all.some(x => x.slot === "outer");
  return all.filter(x => !(outer && ["sweater", "top"].includes(x.slot) && !x.whole));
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
// In the frost shoes mean boots.
const inFrost = (weather, items) =>
  weather === "cold" ? items.map(x => (x.key === "shoes" ? { ...x, key: "boots" } : x)) : items;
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

// THE POINTS of an outfit, from all that is seen of it together: the colors, the patterns and the styles.
const LARGE = ["outer", "sweater", "top", "legs"];
const pairs_ = new Map(); // two pieces beside each other always get the same points
function pairOf(x, y) {
  const id = x.art + y.art;
  if (pairs_.has(id)) return pairs_.get(id);
  const w = Math.sqrt(AREA[x.slot] * AREA[y.slot]),
    d = apart(x.color, y.color),
    near = Math.abs(x.color.l - y.color.l),
    large = LARGE.includes(x.slot) && LARGE.includes(y.slot);
  let sum = 0;
  if (x.pattern && y.pattern) sum -= 1.8;
  if (x.name === y.name || (!x.quiet && !y.quiet && d < 24)) {
    // Two large pieces in nearly the same color look like a mistake. A small one that repeats a color looks planned.
    if (large) sum += near < 0.05 ? 0.3 : near < 0.16 && !(x.quiet && y.quiet) ? -1.1 : 0.4;
    else sum += x.loud && y.loud ? 1.5 * w : 0.5 * w;
  } else if (x.loud && y.loud) {
    if (d > 140) sum += 0.7 * w;
    else if (d > 28 && d < 110) sum -= 2.4 * w * Math.min(1.3, (x.color.c + y.color.c) / 0.24);
    else sum -= 0.4 * w;
  } else if (x.loud !== y.loud) sum += 0.55 * w;
  else sum += 0.25 * w;
  if (large && near > 0.22) sum += 0.35; // light with dark
  const pair = { w, sum, style: matching(x, y) * w };
  pairs_.set(id, pair);
  return pair;
}
function harmony(all) {
  let sum = 0,
    style = 0,
    weight = 0;
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++) {
      const p = pairOf(all[i], all[j]);
      sum += p.sum;
      style += p.style;
      weight += p.w;
    }
  const colors = new Set(all.filter(x => x.loud).map(x => x.name)).size;
  sum -= Math.max(0, colors - 2) * 1.3;
  if (!colors && all.length > 3) sum -= 0.7; // a little dull
  return sum + (weight ? (style / weight) * 3.2 : 0);
}

// WHY a piece fits beside the others. The strongest reason is told.
function reasonsFor(x, others, { needed, focus }) {
  const why = [],
    add = (n, type, ...words) => why.push({ n, type, words });
  if (needed) {
    if (WARM[x.key]) add(2.2, x.key);
    else if (["raincoat", "umbrella"].includes(x.key)) add(2.2, x.key);
    else if (x.key === "boots") add(2.2, x.shape === "wellies" ? "puddles" : "feet");
    else if (x.key === "sunhat") add(2.2, "sun");
  }
  const there = others.some(p => p.name === x.name);
  for (const p of others) {
    const w = AREA[p.slot] * (p.art === focus?.art ? 2 : 1),
      d = apart(x.color, p.color),
      up = x.color.l - p.color.l;
    if (x.name === p.name) {
      if (Math.abs(up) < 0.09) add((x.quiet ? 1.2 : 2.3) * w, "same", x.name, p.noun);
      else add((x.quiet ? 0.9 : 1.8) * w, up > 0 ? "lighter" : "deeper", x.name, p.noun);
    } else if (p.pattern && p.second?.name === x.name) add((x.quiet ? 1.3 : 2.5) * w, "picks", x.name, p.noun);
    else if (x.quiet && p.loud) add(1.3 * w, "calm", p.noun);
    else if (x.loud && p.loud && d > 140 && AREA[p.slot] > 0.6 && !there) add(2.2 * w, "bold", x.name, p.name);
    for (const [k, type] of Object.entries({ s: "smart", r: "dreamy", a: "active", p: "fun", o: "outside" }))
      if (x.style.includes(k) && p.style.includes(k))
        add((x.style[0] === k && p.style[0] === k ? 1.5 : 0.8) * w, type, p.noun);
  }
  if (x.loud && !there && others.length && !others.some(p => p.loud)) add(1.7, "accent", x.name);
  if (x.quiet) add(0.2, "easy");
  else if (!there) add(0.1, "fresh", x.name);
  return why;
}
// Each reason has some ways to say it.
const REASONS = {
  coat: ["Your armor against the cold"],
  scarf: ["No cold wind down your neck"],
  woolhat: ["Your ears will thank you"],
  jacket: ["For when it gets chilly"],
  sweater: ["Like a hug you can wear"],
  raincoat: ["Let it pour"],
  umbrella: ["The rain can try"],
  puddles: ["Puddles? Jump right in"],
  feet: ["Warm feet, happy day"],
  sun: ["Your own piece of shade"],
  same: ["The {0} of your {1}, once more", "A friend for your {0} {1}", "Echoes your {0} {1}"],
  lighter: ["A lighter {0} than your {1}"],
  deeper: ["A deeper {0} than your {1}"],
  picks: ["Finds the {0} hiding in your {1}"],
  calm: ["Lets your {0} do the talking", "Stays quiet, so your {0} can shine"],
  accent: ["A splash of {0} wakes it all up", "This outfit was waiting for some {0}"],
  bold: ["{0} and {1}: opposites that glow", "Dare it: {0} next to {1}"],
  smart: ["Sharp, just like your {0}"],
  dreamy: ["As dreamy as your {0}"],
  active: ["Ready to move, like your {0}"],
  fun: ["As much fun as your {0}"],
  outside: ["Made for outside, like your {0}"],
  easy: ["Friends with everything", "Never wrong"],
  fresh: ["Brings {0} to the party"],
};
const say = (text, words) => {
  const s = t(text, ...words.map(x => t(x)));
  return s[0].toUpperCase() + s.slice(1);
};
const reason = ({ type, words }, art = "") =>
  say(REASONS[type][Math.floor(jitter(art) * 3.3 * REASONS[type].length) % REASONS[type].length], words);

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
const thrown = new Map(),
  jitter = text => {
    if (!thrown.has(text))
      thrown.set(text, ([...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 0.3);
    return thrown.get(text);
  }; // so that equal ones do not come in the order of the list
function ranked(kind, { who, list, items, focus, wet = true }) {
  const gone = missing(list, items).includes(kind),
    now = list.find(x => SLOT[x.key] === SLOT[kind]),
    look = now && pieceOf(now),
    before = harmony(clearly(list)),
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
      const why = reasonsFor(
        x,
        seen.filter(y => y !== x),
        { needed: gone, focus },
      );
      return {
        kind,
        art,
        why,
        sum:
          harmony(clearly(next)) - before + (gone ? 2 : 0) + jitter(art) + (art === mine ? 0.3 : 0) - (now ? 0.4 : 0),
      };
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
function tipsFor({ who, list, weather, items: plan, hours, picked, past = [] }) {
  const items = inFrost(weather, plan),
    focus = focusOf(list, picked),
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
  const add = (from, test) => {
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
          (n, y) => n + Math.min(0, harmony([me, pieceOf(thing(y.kind, y.art))])) * 0.6,
          x.sum + r.worth * 0.5,
        );
      if (!best || n > best.n) best = { ...x, n, reason: r };
    }
    if (best) out.push(best);
    return !!best;
  };
  const safe = r => r.type !== "bold",
    daring = r => ["bold", "accent"].includes(r.type),
    any = () => true,
    good = fresh.filter(x => x.sum > -0.3);
  for (let i = 0; i < 3; i++) {
    if (i === 2 && add(good, daring)) continue;
    add(good, safe) || add(fresh, safe) || add(fresh, any) || add(all, safe) || add(all, any);
  }
  return { focus, tips: out.map(({ kind, art, reason }) => ({ kind, art, reason })) };
}
// Everything that is missing for the weather, in colors that go together.
function finish(who, list, items, weather) {
  let now = list;
  for (const { key: kind } of inFrost(
    weather,
    missing(list, items).map(key => ({ key })),
  )) {
    const best = ranked(kind, { who, list: now, items, wet: items.some(x => /^(raincoat|umbrella)$/.test(x.key)) })[0],
      art = best?.art ?? pool(kind, who)[0]; // under a coat the color does not matter
    now = putOn(who, now, kind, art);
  }
  return now;
}

// WHOLE LOOKS. Each has a theme: "like" says how well a piece fits it, "is" whether the outfit really became it. The words are the name and a line about it.
const isIn =
    (...names) =>
    x =>
      names.includes(x.name),
  part = (all, test) => {
    const sum = list => list.reduce((n, x) => n + AREA[x.slot], 0);
    return sum(all.filter(test)) / sum(all);
  },
  styled = k => x => (x.style[0] === k ? 1.6 : x.style.includes(k) ? 1 : -0.8);
const BLUES = isIn("blue", "navy"),
  FAMILY = {
    blue: ["blue", "navy"],
    brown: ["brown", "beige"],
    red: ["red", "burgundy", "pink"],
    green: ["green"],
    purple: ["purple"],
  };
const THEMES = {
  ...Object.fromEntries(
    Object.entries(FAMILY).map(([color, names]) => [
      "tone-" + color,
      {
        like: x => (names.includes(x.name) ? 1.8 : x.quiet ? 0.2 : -2),
        is: all =>
          part(all, isIn(...names)) > 0.6 &&
          all.every(x => names.includes(x.name) || !(x.loud || LARGE.includes(x.slot))),
        // the color there is most of
        color: all => names.map(n => [n, part(all, isIn(n))]).sort((a, b) => b[1] - a[1])[0][0],
        name: ["All in {0}", color],
        line: ["Shades of {0}, one clean line", color],
        same: true,
      },
    ]),
  ),
  ...Object.fromEntries(
    ["red", "burgundy", "yellow", "mustard", "orange", "green", "pink", "turquoise", "purple"].map(color => [
      "pop-" + color,
      {
        like: x => (x.name === color ? (LARGE.includes(x.slot) ? 0.2 : 1.7) : x.loud ? -2.5 : 0.7),
        is: all => {
          const on = all.filter(x => x.loud);
          return on.length > 0 && on.length < 4 && on.every(x => x.name === color) && part(all, x => x.loud) < 0.5;
        },
        name: ["A splash of {0}", color],
        line: ["Quiet clothes, one loud color"],
      },
    ]),
  ),
  ...Object.fromEntries(
    [
      ["blue", "orange"],
      ["purple", "yellow"],
      ["blue", "yellow"],
      ["blue", "mustard"],
      ["purple", "mustard"],
      ["green", "pink"],
      ["turquoise", "red"],
    ].map(([a, b]) => [
      "duo-" + a + b,
      {
        like: x => (x.name === a || x.name === b ? 1.3 : x.quiet ? 0.4 : -2.2),
        is: all =>
          [a, b].every(n => part(all, isIn(n)) > 0.11) && all.every(x => x.quiet || x.name === a || x.name === b),
        name: ["{0} meets {1}", a, b],
        line: ["Opposites that glow together"],
      },
    ]),
  ),
  smart: {
    like: styled("s"),
    is: all => part(all, x => x.style.includes("s")) > 0.75 && !all.some(x => /[ap]/.test(x.style)),
    name: ["Big day"],
    line: ["Sharp without trying"],
    grown: true,
  },
  active: {
    like: styled("a"),
    is: all => part(all, x => x.style.includes("a")) > 0.6,
    name: ["On the move"],
    line: ["Made to run and jump"],
  },
  outside: {
    like: x => styled("o")(x) + (isIn("green", "brown", "beige", "orange", "mustard")(x) ? 0.8 : -0.8),
    is: all =>
      part(all, isIn("green", "brown", "beige", "orange", "mustard")) > 0.6 &&
      all.every(x =>
        (x.loud ? isIn("green", "orange", "mustard") : isIn("brown", "beige", "black", "grey", "white"))(x),
      ),
    name: ["A walk in the woods"],
    line: ["Colors of leaves and bark"],
  },
  dark: {
    like: x => (isIn("black", "navy")(x) ? 1.6 : isIn("grey", "purple")(x) || x.color.l < 0.4 ? 0.9 : -1.2),
    is: all => part(all, x => x.color.l < 0.52) > 0.7,
    name: ["After dark"],
    line: ["Dark colors, very cool"],
  },
  light: {
    like: x => (isIn("white", "beige")(x) ? 1.7 : x.color.l > 0.8 ? 0.8 : -1.1),
    is: all => part(all, x => x.color.l > 0.72) > 0.7 && !all.some(x => x.loud && x.color.c > 0.11),
    name: ["Cream and sugar"],
    line: ["Light, soft and fresh"],
  },
  candy: {
    like: x => (isIn("pink", "purple")(x) ? 1.5 : isIn("white", "turquoise")(x) ? 0.8 : -1),
    is: all =>
      part(all, isIn("pink", "purple", "white", "turquoise")) > 0.65 &&
      part(all, isIn("pink", "purple")) > 0.3 &&
      all.every(x => !x.loud || isIn("pink", "purple", "turquoise")(x)),
    name: ["Candy shop"],
    line: ["Sweet from top to toe"],
  },
  sunny: {
    like: x => (isIn("yellow", "orange", "mustard")(x) ? 1.4 : isIn("white", "beige")(x) || x.quiet ? 0.6 : -1.4),
    is: all =>
      part(all, isIn("yellow", "orange", "mustard")) > 0.25 &&
      all.every(x => x.quiet || isIn("yellow", "orange", "mustard")(x)),
    name: ["Pocket sunshine"],
    line: ["Good mood, no matter the sky"],
  },
  sea: {
    like: x =>
      x.pattern === "s" && BLUES(x.second)
        ? 2.4
        : isIn("navy", "white")(x)
          ? 1.3
          : BLUES(x) || x.name === "red"
            ? 0.5
            : -1.2,
    is: all =>
      part(all, isIn("navy", "white", "blue", "beige")) > 0.72 &&
      all.some(x => x.name === "white") &&
      all.some(BLUES) &&
      all.every(x => !x.loud || BLUES(x) || x.name === "red"),
    name: ["By the sea"],
    line: ["Blue, white and a breeze"],
  },
  fun: {
    like: styled("p"),
    is: all => part(all, x => x.style.includes("p")) > 0.45,
    name: ["Just for fun"],
    line: ["Who said clothes are serious?"],
    young: true,
  },
  story: {
    like: styled("r"),
    is: all => part(all, x => x.style.includes("r")) > 0.5,
    name: ["Like a storybook"],
    line: ["Soft and a little dreamy"],
  },
};
// The best outfit for a theme: piece by piece, and the best few are kept each time.
// Do two looks seem the same? Then what is large on them has the same colors, or the same bright piece is on both.
const alike = (a, b) => {
  const large = list => clearly(list).filter(x => LARGE.includes(x.slot)),
    [x, y] = [large(a), large(b)],
    same = x.filter(p => y.some(q => q.slot === p.slot && q.name === p.name)).length;
  return same >= Math.min(2, x.length, y.length) || x.some(p => p.loud && y.some(q => q.art === p.art));
};
function lookFor(theme, { who, weather, items, hours }, used, others = []) {
  const { like, is, same } = THEMES[theme],
    wet = hours.some(x => x.r || x.s),
    needs = [
      ...new Map(
        inFrost(weather, items)
          .filter(x => SLOT[x.key])
          .map(x => [SLOT[x.key], x.key])
          .reverse(),
      ).values(),
    ],
    more = kindsFor(weather, items, hours).filter(
      k => /^(scarf|woolhat|sunhat)$/.test(k) && !needs.some(n => SLOT[n] === SLOT[k]),
    ),
    order = k => LARGE.indexOf(SLOT[k]) + (LARGE.includes(SLOT[k]) ? 0 : 9),
    kinds = [...needs, ...more.slice(0, 1)].sort((a, b) => order(a) - order(b));
  const day = today_();
  let best = [{ list: [], sum: 0 }];
  const total = list => {
    const all = clearly(list);
    return (
      harmony(all) * (same ? 0.5 : 0.8) +
      harmony(shown(list)) * 0.15 +
      (all.reduce((n, x) => n + like(x) * AREA[x.slot], 0) / Math.max(1, Math.sqrt(all.length))) * 2.2 -
      list.reduce((n, x) => n + (used.includes(x.art) ? 0.9 : 0), 0) +
      list.reduce((n, x) => n + jitter(theme + x.art + day), 0)
    );
  };
  for (const kind of kinds) {
    const arts = pool(kind, who)
      .filter(a => (kind === "boots" && !wet ? DOLL[a].shape !== "wellies" : true))
      .map(a => ({ a, n: like(pieceOf(thing(kind, a))) - (used.includes(a) ? 0.7 : 0) + jitter(theme + a) }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 8);
    best = best
      .flatMap(({ list, sum }) => {
        if (SLOT[kind] === "legs" && covers(list, "legs")) return [{ list, sum }];
        const next = arts.map(({ a }) => {
          const all = [...list, thing(kind, a)];
          return { list: all, sum: total(all) };
        });
        return more.includes(kind) ? [{ list, sum }, ...next] : next;
      })
      .sort((a, b) => b.sum - a.sum)
      .slice(0, 9);
  }
  for (const { list, sum } of best) {
    const all = decent(who, list),
      seen = clearly(all);
    if (is(seen) && !others.some(x => alike(x.list, all))) return { theme, list: all, sum: sum + harmony(seen) * 0.4 };
  }
  return null;
}
const today_ = () => new Date().toDateString(); // every day has other looks
// Three looks for the weather. "past": the themes, and "used" the pieces, that were shown before.
function looksFor(ask, past = [], used = []) {
  const young = set() === "children",
    all = Object.keys(THEMES)
      .filter(k => !past.includes(k) && !(young && THEMES[k].grown) && !(!young && THEMES[k].young))
      .map(k => ({ k, n: jitter(k + today_() + ask.who) }))
      .sort((a, b) => b.n - a.n),
    out = [];
  // Different sorts of themes beside each other, in the order of the day
  for (const kindly of [true, false])
    for (const { k } of all) {
      if (out.length > 2) break;
      const sort = k.split("-")[0];
      if (out.some(x => x.theme === k || (kindly && x.theme.split("-")[0] === sort))) continue;
      const x = lookFor(k, ask, [...used, ...out.flatMap(y => y.list.map(z => z.art))], out);
      if (x && harmony(clearly(x.list)) > (kindly ? 2.5 : 0)) out.push(x);
    }
  return out.map(x => {
    const { name, line, color } = THEMES[x.theme],
      words = color && [color(clearly(x.list))];
    return { ...x, name: say(name[0], words ?? name.slice(1)), line: say(line[0], words ?? line.slice(1)) };
  });
}
