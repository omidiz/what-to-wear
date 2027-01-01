// DRESSING A CHARACTER, AND TURNING IT. Every shape of clothing is there in plain grey on every character, from 12 sides: people/layers/<who>/<shape>.webp, 6 sides in a row, 2 rows. The page lays them over each other and colors them, so that every character can wear every design.
// The shape and the color of each design of the wardrobe. Then a second color and where it goes: s stripes, c checks, d dots, h a heart, e a star, y the sleeves or the shoulders. Those of the characters' own clothes are in people.js.
const SHAPES = `wrap coat B99C78|princess coat CF8398|cape coat 6F5482|coat coat B04434|puffer puffer 8FB0CC|overcoat coat 7F8186|peacoat coat 36467A|parka coat 7D8A54|bearcoat teddy 97704A|colorpuffer puffer 3E8FB4 y F2C23E|starcoat puffer 3B4678|rosecoat coat D27F92
jacket bomber 5F82B4|tweed blazer DDD8CE|bomber bomber B39A6E|biker bomber 97603A|fleece teddy C4B9A2|varsity bomber 2E4278 y EFECE0|blazer blazer 8B8668|chore blazer B98636|patchjacket bomber 6FA0D0|stripebomber bomber 4F82C4 y E8803C|dinofleece teddy 6FAE52|trackjacket bomber DB5F55 y F3EDE4|suitjacket blazer 273860
pinkrain raincoat EFA0BE|trench coat C0AB80|dropcoat raincoat A8D2E8|poncho raincoat C94A40|raincoat raincoat F2C534|storm raincoat E08A42|mac coat 71829E|anorak raincoat 4F86C2 y 34609A|frogcoat raincoat 7CCB5E|ladybird raincoat E0483C|fishcoat raincoat 58B4CC
cable sweater E3E1DA|heart sweater E6DCCC h B03030|bowknit sweater AC98D4|cardigan cardigan 8A4560|hoodie hoodie A79AD6 e F4E4A0|sweater sweater C79A34|shawl cardigan 6A4E38|quarterzip sweater 7790B8|gymhoodie hoodie 35579A|block sweater B5584A s E6DFD2|dinosweater sweater D9BE74|rocketsweater sweater 35477F|bunnysweater sweater D9A0B6|rainbowknit sweater E08A4A s 4F8FB8
longtee longtee EDEEEE s 2C3A62|blouse shirt EFCDB8|wraptop longtee C4623F|dotblouse longtee 3C4878 d EDEEF2|rollneck rollneck 80486E|oxford shirt B9D0EC|flannel shirt 8E2F2C c 2E2A2C|henley longtee A98C62|rugby longtee F0EFE6 s 2C6A48|redstripe longtee F0E6DA s C8463A|foxtop longtee 5FA0AE|moontop longtee 5E58A0 e F4E2A0|berrytop longtee F4E8E0 d CC4540|whiteshirt shirt F2F1EE
tee tee F4EEDC d E8C23C|sundress dress C23C38|daisydress dress 84AFD0 d F5F5EE|frilltop tank DB8570|offshoulder tee B7A0DC|pocket tee 94AABC|polo tee 2F7A50|leaf tee 4E7CA4|jersey tee 2B3F7C|tank tank C49A3E|suntee tee 8FD0E2 e F4C648|whaletee tee F2EEE4|icetee tee F0A8A8|berrydress dress D24A44 d F4E4D4|bandshirt shirt EFEADC|evening dress 1F8A68
flared flared 6C8FC4|wide wide A8603A|midi midi 75A578|tiered midi DFA2B6|slim slim 6C4060|jeans jeans 4F6FA4|chinos slim C4A878|cargo wide 7E8A58|checked slim 84868E c B9BDC4|joggers slim 8E9299|patchjeans jeans 7FA4D4|dungarees jeans 6A9AD0|starleggings slim 6A4A90 d F0E4C0|stripejoggers slim 565C66|cordpants wide B9853C|suittrousers slim 2C3550|leggings slim 3C4454
cutoffs shorts 7FA4CC|shorts shorts E0A0B4 d F6EEE6|mini mini C0943A|tennis mini F0F0EE|paperbag shorts DB9A7C|chinoshorts shorts 44598C|cargoshorts shorts A5976A|swim shorts 4FA0C4|sporty shorts C23E3C|linen shorts B0C496|palmshorts shorts 58B0A8 d E4E8B0|dungashorts shorts DDAA40|tutu mini F0A8CC|stripeshorts shorts EFEEEA s 5F84B8
sneakers sneakers F0F0EE|ballet sneakers E4A8B4|maryjanes sneakers 96384A|hightops hightops BE3A32|slipons sneakers 7088AC|brogues sneakers 9A6238|loafers sneakers 8A5E42|runners sneakers 6A88A8|velcros sneakers E8C040|startrainers hightops F0A4B8|heels sneakers B03450
straps sandals C08850|wedges sandals C87840|bows sandals E08898|espadrilles sneakers 5574A4|clogs sandals B09468|slides sandals 6A7690|sport sandals 5E6A5C|flipflops sandals 2F8C8C|kidclogs sandals 62BC88|jellies sandals ECA4D4
boots wellies 5E9A5C|tall wellies 8E3E4A|cowboy boots C08A4C|ankle boots 54445E|snowboots boots A692C8|chelsea boots 6E4428|hikers boots 8E5E2E|desert boots BCA070|winter boots 5F78A0|frogboots wellies 6CC04A|dotboots wellies DC4450
scarf scarf 8E3E5C s EFE6D8|flowerscarf scarf EDE2DA d C88898|heartscarf scarf A83840 d F0D8D0|chunky scarf C8B898|snood scarf 9A7A30|tartan scarf 3E4860 c A8B0BC|ribbed scarf 3F7050|college scarf 2C3C6C s D4A83C|twotone scarf 2C4478 s 7898C4|rainbowscarf scarf D8703C s 4C84B8|foxscarf scarf D0742C
woolhat beanie 6A4A96|beret beanie B03038|earwarmer muffs A04468|cloche beanie 7C3450|cat beanie B5814C|beanie beanie C05038|docker beanie 34507E|flatcap cap 8A7A5E|trapper beanie 7F5434|bobblehat beanie 3F74B4|bearhat beanie 7A563A
sunhat sunhat DDBE82|floppy sunhat B97F48|visor cap F4E4E4|kerchief beanie D8483C|bucket sunhat A4CDB0|cap cap 4A6AA0|panama sunhat E8E4D8|trucker cap D8803E|khaki sunhat A49C6C|safari sunhat C4A874|dinocap cap 74B058|frogbucket sunhat 80C85C
umbrella brolly D0583A|frilled brolly F0A8BC|compact brolly 8060B0|duck brolly F0C83C|rainbow brolly E07048|city brolly 3C5488|tartanbrolly brolly 7A2C34|plain brolly 90DCC4|frogbrolly brolly 62B040|starbrolly brolly 35479A`;
const DOLL = Object.fromEntries(
  [...SHAPES.split(/[|\n]/), ...CUT.split(/[|\n]/)].filter(Boolean).map(x => {
    const [art, shape, color, mark, second] = x.split(" ");
    return [art, { shape, color, mark, second }];
  }),
);

// What lies over what, from the skin outwards.
const LAYERS =
    "feet legs socks sandals sneakers hightops slim jeans wide flared shorts mini midi boots wellies tank tee longtee shirt rollneck dress sweater hoodie cardigan bomber blazer teddy puffer coat raincoat scarf muffs beanie cap sunhat brolly".split(
      " ",
    ),
  HATS = ["muffs", "beanie", "cap", "sunhat"],
  OWNHAT = ["cap", "beanie"],
  KEEPS = ["sneakers", "hightops", "boots", "sandals", "brolly"], // a part of these is never colored, such as a sole
  MARKS = { s: "stripes", c: "checks", d: "dots", h: "heart", e: "star", y: "part" };
const NEAR = 12,
  HIGH = 800,
  SPAN = 560,
  // Browsers keep these for a month. When pictures change, their number here goes up, and everyone gets the new ones.
  picNo = name => (name.startsWith("base") ? 2 : 1),
  layerPic = (who, name) => `/people/layers/${who}/${name}.webp?${picNo(name)}`;
// What a character wears of its own clothes is there as it is, with its prints: <weather><part>.webp.
const PARTS = {
  coat: ["outer"],
  raincoat: ["outer"],
  jacket: ["outer"],
  sweater: ["outer", "top"],
  longtee: ["top"],
  tee: ["top"],
  jeans: ["legs"],
  shorts: ["legs"],
  shoes: ["feet"],
  sandals: ["feet"],
  boots: ["feet"],
  scarf: ["scarf"],
};
// On which of our layers a photo of the visitor's own clothes is laid, and what such a piece is for the rest of the app. The other kinds hang on the rail only.
const OWN_AS = { tee: "tee", longtee: "longtee", sweater: "sweater", jacket: "coat", coat: "coat", raincoat: "coat" };
const canWear = id => {
  const x = own(id);
  return !!x?.color && !!OWN_AS[x.kind];
};
const dollOf = art => {
  if (DOLL[art] || !canWear(art)) return DOLL[art];
  const { kind, color, pattern } = own(art);
  return { shape: OWN_AS[kind], color, mark: pattern ? "c" : undefined, mine: art };
};
const ownLayer = (who, art) => {
  const x = CLOTHES_OF[art];
  return x?.who === who ? PARTS[x.kind]?.map(p => x.weather + p).find(f => BOXES[who][f]) : undefined;
};
function stack(who, worn) {
  const on = worn
      .map(x => {
        const d =
            CLOTHES_OF[x.art]?.who === who && OWNHAT.includes(who) && SLOT[x.key] === "hat" && DOLL[x.art].shape === who
              ? { shape: "own" }
              : dollOf(x.art),
          file = ownLayer(who, x.art);
        return file ? { shape: d.shape, file, plain: d, key: x.key } : { ...d, key: x.key };
      })
      .filter(x => x.shape),
    has = (...s) => on.some(x => s.includes(x.shape)),
    hat = on.find(x => HATS.includes(x.shape)),
    box = BOXES[who];
  // Nobody shows more than they would like: a T-shirt under what is open in front, shorts under what is short.
  if (!has("tank", "tee", "longtee", "shirt", "rollneck", "dress", "sweater", "hoodie", "puffer", "raincoat"))
    on.push({ shape: "tee", color: "F2F1EE" });
  if (!has("slim", "jeans", "wide", "flared", "shorts", "mini", "midi", "dress"))
    on.push({ shape: "shorts", color: "3A3C48" });
  if (has("shorts", "mini", "midi", "dress", "socks")) on.push({ shape: "legs" });
  if (!on.some(x => /^(sneakers|hightops|boots|wellies)$/.test(x.shape))) on.push({ shape: "feet" });
  // Their own trousers for tall boots end inside the boots. With lower shoes they are as long as any others.
  const shoe = on.find(x => /^(sneakers|hightops|boots|wellies|sandals|feet)$/.test(x.shape)),
    top = box[shoe.file ?? shoe.shape][1];
  for (const x of on)
    if (/^(cold|rain)legs$/.test(x.file) && box[x.file][3] < top + 12) {
      delete x.file;
      Object.assign(x, x.plain);
    }
  const bare = OWNHAT.includes(who) && !has("own") ? "base_bare" : "base",
    base = hat && box["base_" + hat.shape] ? "base_" + hat.shape : bare;
  return [
    { shape: base },
    ...on.filter(x => box[x.file ?? x.shape]).sort((a, b) => LAYERS.indexOf(a.shape) - LAYERS.indexOf(b.shape)),
  ];
}
const loadPic = src =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => (i.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => ok(i));
    i.onerror = no;
    i.src = src;
  });
const sheetOf = (w, h) =>
  Object.assign(document.createElement("canvas"), {
    width: Math.max(1, Math.round(w)),
    height: Math.max(1, Math.round(h)),
  });
// The greys were made a little darker than white, so that a white shirt keeps its folds.
const dye = hex =>
  `rgb(${[0, 2, 4].map(i => Math.min(255, Math.round((parseInt(hex.slice(i, i + 2), 16) * 255) / 232))).join()})`;
const get_ = new Map();
const kept_ = src => {
  if (!get_.has(src)) {
    const p = loadPic(src);
    get_.set(src, p);
    p.catch(() => get_.delete(src));
    if (get_.size > 48) get_.delete(get_.keys().next().value);
  }
  return get_.get(src);
};
// "flat": only what the front needs, for a small picture. It is not kept. "cloth": finished pieces of someone else's own clothes.
async function layersOf(who, worn, flat, cloth = {}) {
  return Promise.all(
    stack(who, worn).map(async l => {
      if (l.mine) {
        const made = await (cloth[l.mine] ?? wornOn(l.mine, who));
        return { ...l, ...made, color: null, over: null, own: null };
      }
      const file = l.file ?? l.shape,
        get = (name, needed) => {
          const src = layerPic(who, name),
            p = flat ? (get_.get(src) ?? loadPic(src)) : kept_(src);
          return needed ? p : p.catch(() => null);
        },
        keep = !l.file && KEEPS.includes(l.shape);
      const [pic, deep, over, own] = await Promise.all([
        get(file, true),
        flat ? null : get(file + "-depth", true),
        l.mark && !l.file ? get(l.shape + "-" + MARKS[l.mark]) : null,
        keep ? get(l.shape + "-own") : null,
      ]);
      return { ...l, pic, deep, over, own, box: BOXES[who][file] };
    }),
  );
}
// One layer in its colors: all its sides, or only the first. "alone": the picture has only one side.
function paint(l, one) {
  const W = l.pic.naturalWidth,
    H = l.pic.naturalHeight,
    w = one && !l.alone ? W / 6 : W,
    h = one && !l.alone ? H / 2 : H,
    c = sheetOf(w, h),
    g = c.getContext("2d"),
    put = (g, i) => {
      const k = i.naturalWidth / W;
      g.drawImage(i, 0, 0, w * k, h * k, 0, 0, w, h);
    };
  put(g, l.pic);
  if (!l.color) return c;
  g.globalCompositeOperation = "multiply";
  g.fillStyle = dye(l.color);
  g.fillRect(0, 0, w, h);
  for (const [mask, color] of [
    [l.over, l.second],
    [l.own, null],
  ])
    if (mask) {
      const d = sheetOf(w, h),
        k = d.getContext("2d");
      put(k, l.pic);
      if (color) {
        k.globalCompositeOperation = "multiply";
        k.fillStyle = dye(color);
        k.fillRect(0, 0, w, h);
      }
      k.globalCompositeOperation = "destination-in";
      put(k, mask);
      g.globalCompositeOperation = "source-over";
      g.drawImage(d, 0, 0);
      d.width = 0;
    }
  g.globalCompositeOperation = "destination-in";
  put(g, l.pic);
  return c;
}
// From the front, as a canvas. Then all sides, a little at a time, so that nothing else has to wait.
const lay = (g, c, box, i, k, one) => {
  const w = c.width / (one ? 1 : 6),
    h = c.height / (one ? 1 : 2),
    [x0, y0, x1, y1] = box;
  g.drawImage(
    c,
    (i % 6) * w,
    Math.floor(i / 6) * h,
    w,
    h,
    (x0 - (HIGH - SPAN) / 2) * k,
    y0 * k,
    (x1 - x0) * k,
    (y1 - y0) * k,
  );
};
function dressedFront(layers) {
  const c = sheetOf(SPAN, HIGH),
    g = c.getContext("2d");
  for (const l of layers) lay(g, paint(l, true), l.box, 0, 1, true);
  return c;
}
// SMALL PICTURES OF LOOKS, for Explore: people/fronts/<who>/<layer>.webp has each layer at half size, in the POSES side by side. tools/fronts.mjs makes them.
const POSES = [0, 1, 11], // the sides: the front, and a little to each side
  HALF = 0.5,
  frontPic = (who, name) => `/people/fronts/${who}/${name}.webp?${picNo(name)}`;
// "cloth": finished pieces of someone's own clothes, by their place among the clothes: { pic, box }.
// "weather": then an outfit that the character came with is shown as it is.
async function smallLook(who, worn, pose = 0, cloth = {}, weather) {
  if (weather && isOwnLook(who, weather, worn)) {
    const i = await loadPic(frontPic(who, "own-" + weather)),
      c = sheetOf(SPAN * HALF, HIGH * HALF),
      w = i.naturalWidth / POSES.length;
    c.getContext("2d").drawImage(i, pose * w, 0, w, c.height, (c.width - w) / 2, 0, w, c.height);
    return c;
  }
  const cut = async (name, needed) => {
      const i = await loadPic(frontPic(who, name)).catch(e => (needed ? Promise.reject(e) : null));
      if (!i) return null;
      const w = i.naturalWidth / POSES.length,
        h = i.naturalHeight,
        p = Object.assign(sheetOf(w, h), { naturalWidth: w, naturalHeight: h });
      p.getContext("2d").drawImage(i, pose * w, 0, w, h, 0, 0, w, h);
      return p;
    },
    layers = await Promise.all(
      stack(who, worn).map(async l => {
        if (l.mine) return cloth[l.mine] ? { alone: true, ...cloth[l.mine] } : null;
        const file = l.file ?? l.shape,
          [pic, over, own] = await Promise.all([
            cut(file, true),
            l.mark && !l.file ? cut(l.shape + "-" + MARKS[l.mark]) : null,
            !l.file && KEEPS.includes(l.shape) ? cut(l.shape + "-own") : null,
          ]);
        return { ...l, alone: true, pic, over, own, box: BOXES[who][file] };
      }),
    ),
    c = sheetOf(SPAN * HALF, HIGH * HALF),
    g = c.getContext("2d");
  for (const l of layers) if (l) lay(g, paint(l, true), l.box, 0, HALF, true);
  return c;
}
// Heavy work goes in small steps, and rests while a piece is carried.
let busy = () => false;
const breath = async () => {
  do await new Promise(ok => setTimeout(ok, busy() ? 40 : 0));
  while (busy());
};
// All sides of the outfit that a character came with. "first": its front.
async function ownFrames(who, weather, first, alive) {
  const [turn, deep] = await Promise.all([
    loadPic(personPic(who, weather, "-turn")),
    loadPic(personPic(who, weather, "-depth")),
  ]);
  if (!alive()) return;
  const w = turn.naturalWidth / 11,
    h = turn.naturalHeight,
    dw = deep.naturalWidth / 6,
    dh = deep.naturalHeight / 2,
    pics = [],
    deeps = [];
  for (let i = 0; i < 12; i++) {
    const c = sheetOf(w, h),
      g = c.getContext("2d"),
      d = sheetOf(dw, dh);
    g.imageSmoothingQuality = "high";
    if (i) g.drawImage(turn, (i - 1) * w, 0, w, h, 0, 0, w, h);
    else g.drawImage(first, 0, 0, w, h);
    d.getContext("2d", { willReadFrequently: true }).drawImage(
      deep,
      (i % 6) * dw,
      Math.floor(i / 6) * dh,
      dw,
      dh,
      0,
      0,
      dw,
      dh,
    );
    pics.push(c);
    deeps.push(d);
    if (i % 4 === 3) await breath();
  }
  return [pics, deeps];
}
async function dressedSides(layers, h, alive) {
  const k = h / HIGH,
    many = k =>
      Array.from({ length: NEAR }, () => {
        const c = sheetOf(SPAN * k, HIGH * k);
        return c;
      }),
    pics = many(k),
    deeps = many(k / 2),
    on = pics.map(c => c.getContext("2d")),
    in_ = deeps.map(c => c.getContext("2d", { willReadFrequently: true }));
  for (const l of layers) {
    await l.rest; // of the visitor's own clothes the front comes first
    if (!alive()) return;
    const c = paint(l);
    for (let i = 0; i < NEAR; i++) {
      lay(on[i], c, l.box, i, k);
      in_[i].imageSmoothingEnabled = false;
      const w = l.deep.naturalWidth / 6,
        z = l.deep.naturalHeight / 2,
        [x0, y0, x1, y1] = l.box;
      in_[i].drawImage(
        l.deep,
        (i % 6) * w,
        Math.floor(i / 6) * z,
        w,
        z,
        ((x0 - (HIGH - SPAN) / 2) * k) / 2,
        (y0 * k) / 2,
        ((x1 - x0) * k) / 2,
        ((y1 - y0) * k) / 2,
      );
    }
    c.width = 0;
    await breath();
  }
  return [pics, deeps];
}

// TURNING. 12 pictures go around, 30 degrees apart, each with a picture of how far every point stands out. In between, the two nearest ones are really turned in space, as a fine net of points, and blended: so it turns without steps, and a phone draws it easily.
// One for each canvas on which something turns.
const spinnerOn = id => {
  let gl,
    u,
    canvas,
    frames = [],
    flat = null,
    size = [1, 1],
    away = 3;
  const N = 12,
    GAP = 0.014,
    VERT = `attribute vec3 p;uniform vec2 s;uniform vec3 t;uniform float o;varying vec2 v;
void main(){v=p.xy;float eye=.5-.12*o/4.2,z=p.z;vec2 q=vec2((p.x-.5)*s.x/s.y,p.y-eye)*(1.-z/o);float x=q.x*t.x+z*t.y,w=z*t.x-q.x*t.y;q=vec2(x,q.y)/(1.-w/o);gl_Position=vec4(q.x*s.y/s.x*2.,1.-2.*(q.y+eye),t.z-w*1.6,1.);}`,
    FRAG =
      "precision mediump float;varying vec2 v;uniform sampler2D a;uniform vec2 k;void main(){vec4 c=texture2D(a,v);if(c.a<k.x||c.a>k.y)discard;gl_FragColor=k.x>.4?vec4(c.rgb/c.a,1.):c;}";
  function start(c) {
    canvas = c;
    try {
      gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
    } catch {}
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [k, s] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ]) {
      const x = gl.createShader(k);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      gl.attachShader(prog, x);
    }
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl = null;
      return;
    }
    gl.useProgram(prog);
    gl.enableVertexAttribArray(0);
    u = Object.fromEntries(["s", "t", "o", "a", "k"].map(k => [k, gl.getUniformLocation(prog, k)]));
    gl.uniform1i(u.a, 0);
    gl.enable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  // The net of one picture: a point for every point of the depth picture that is covered, and a little around it. Where near and far meet, the threads are kept apart: they only fill gaps.
  function net(px, w, h) {
    const n = w * h,
      z = new Float32Array(n).fill(-1),
      id = new Int32Array(n).fill(-1);
    let edge = [];
    for (let i = 0; i < n; i++) if (px[i * 4 + 3] > 127) z[i] = px[i * 4] / 255;
    for (let r = 0; r < 2; r++) {
      const more = [];
      for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i++)
          if (z[i] < 0) {
            const a = x ? z[i - 1] : -1,
              b = x < w - 1 ? z[i + 1] : -1,
              c = y ? z[i - w] : -1,
              d = y < h - 1 ? z[i + w] : -1,
              m = Math.max(a, b, c, d);
            if (m >= 0) more.push(i, a >= 0 ? a : b >= 0 ? b : c >= 0 ? c : d);
          }
      for (let k = 0; k < more.length; k += 2) z[more[k]] = more[k + 1];
    }
    const pts = [],
      near = [],
      apart = [];
    let count = 0;
    const at = i => {
      if (id[i] < 0) {
        id[i] = count++;
        pts.push(((i % w) + 0.5) / w, (Math.floor(i / w) + 0.5) / h, z[i] - 0.5);
      }
      return id[i];
    };
    for (let y = 0; y < h - 1; y++)
      for (let x = 0; x < w - 1; x++) {
        const i = y * w + x;
        for (const [a, b, c] of [
          [i, i + 1, i + w],
          [i + 1, i + w + 1, i + w],
        ]) {
          const p = z[a],
            q = z[b],
            r = z[c];
          if (p < 0 || q < 0 || r < 0) continue;
          (Math.max(p, q, r) - Math.min(p, q, r) > GAP ? apart : near).push(at(a), at(b), at(c));
        }
      }
    return {
      pts: new Float32Array(pts),
      all: new Uint32Array([...near, ...apart]),
      near: near.length,
      apart: apart.length,
    };
  }
  const buffer = (kind, data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, data, gl.STATIC_DRAW);
    return b;
  };
  const drop = list => {
    for (const f of list) {
      gl.deleteTexture(f.tex);
      gl.deleteBuffer(f.pts);
      gl.deleteBuffer(f.all);
    }
  };
  function part(f, angle, apart, back = 0) {
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, f.pts);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, f.all);
    gl.uniform3f(u.t, Math.cos(angle), Math.sin(angle), back);
    gl.drawElements(gl.TRIANGLES, apart ? f.apart : f.near, f.type, apart ? f.near * f.bytes : 0);
  }
  return {
    get ready() {
      return frames.length || flat?.length || 0;
    },
    clear() {
      if (gl) drop(frames);
      frames = [];
      flat = null;
    },
    // pics and depths: 12 canvases each. far: how far the camera was, in heights of the picture.
    async load(pics, depths, far, alive) {
      if (!canvas) start(document.getElementById(id));
      const w = pics[0].width,
        h = pics[0].height;
      if (!gl || gl.isContextLost()) {
        gl = null;
        flat = pics;
        size = [w, h];
        return;
      }
      const wideIds = gl.getExtension("OES_element_index_uint"),
        fresh = [];
      for (let i = 0; i < N; i++) {
        const c = depths[i],
          m = net(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height),
          small = !wideIds || m.pts.length / 3 < 65536;
        gl.activeTexture(gl.TEXTURE0);
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pics[i]);
        fresh.push({
          tex,
          pts: buffer(gl.ARRAY_BUFFER, m.pts),
          all: buffer(gl.ELEMENT_ARRAY_BUFFER, small ? new Uint16Array(m.all) : m.all),
          near: m.near,
          apart: m.apart,
          type: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
          bytes: small ? 2 : 4,
        });
        pics[i].width = c.width = 0;
        await breath();
        if (!alive()) return drop(fresh);
      }
      drop(frames);
      frames = fresh;
      away = far;
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      size = [w, h];
    },
    // at: from 0 to 1, once around
    show(at) {
      const x = (((at % 1) + 1) % 1) * N,
        i = Math.floor(x + 1e-6) % N,
        j = (i + 1) % N,
        f = Math.max(0, x - Math.floor(x + 1e-6));
      if (flat) {
        const [w, h] = size;
        if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
        const g = canvas.getContext("2d");
        g?.clearRect(0, 0, w, h);
        g?.drawImage(flat[f < 0.5 ? i : j], 0, 0);
        return;
      }
      if (!frames.length) return;
      const step = (2 * Math.PI) / N,
        one = f < 0.5,
        [P, S, a, b, k] = one
          ? [frames[i], frames[j], -step * f, step * (1 - f), f]
          : [frames[j], frames[i], step * (1 - f), -step * f, 1 - f],
        still = Math.abs(a) < 0.035;
      gl.viewport(0, 0, ...size);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u.s, ...size);
      gl.uniform1f(u.o, away);
      // First what is solid in the nearest picture, then what only the other one sees, then the threads between near and far. The blend, and at last the soft edge.
      const fill = () => {
          gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE);
        },
        any = on => gl.depthFunc(on ? gl.ALWAYS : gl.LEQUAL);
      gl.uniform2f(u.k, 0.5, 2);
      any(false);
      gl.blendFunc(gl.ONE, gl.ZERO);
      part(P, a);
      fill();
      if (still) {
        any(true);
        part(P, a, true);
        any(false);
      }
      if (k > 0.002) {
        part(S, b, false, 0.012);
        any(true);
        if (!still) part(P, a, true);
        part(S, b, true);
        any(false);
        gl.depthMask(false);
        gl.blendColor(0, 0, 0, k);
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
        part(S, b, false, -0.02);
      }
      gl.depthMask(false);
      any(true);
      gl.uniform2f(u.k, 0.02, 0.5);
      fill();
      part(P, a);
    },
  };
};
const spinner = spinnerOn("sides");
