// YOUR OWN CLOTHES. The photo is cut out here and hung on a hanger. Tops and coats are also laid on the character (worn.js). Only the finished pictures go to the server.
const HANG = {
  coat: "ownhanger",
  jacket: "ownhanger",
  raincoat: "ownhanger",
  sweater: "ownhanger",
  longtee: "ownhanger",
  tee: "ownhanger",
  tunic: "ownhanger",
  jeans: "ownclips",
  shorts: "ownclips",
  scarf: "ownclip",
  woolhat: "ownclip",
  sunhat: "ownclip",
  umbrella: "ownclip",
  headscarf: "ownclip",
}; // shoes stand on the floor
let photo = null; // what is being added: { kind, whole, cut, front, back, on, from }
// Takes the background away: from the edges inwards, as long as the color stays that of the edges.
function cutOut(source) {
  const c = document.createElement("canvas"),
    W = (c.width = source.width),
    H = (c.height = source.height),
    g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(source, 0, 0);
  const img = g.getImageData(0, 0, W, H),
    d = img.data,
    n = W * H,
    edge = [];
  for (let x = 0; x < W; x++) edge.push(x, n - 1 - x);
  for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
  const mid = k => {
      const v = edge.map(i => d[i * 4 + k]).sort((a, b) => a - b);
      return v[v.length >> 1];
    },
    bg = [mid(0), mid(1), mid(2)],
    away = i => {
      const j = i * 4,
        r = d[j] - bg[0],
        gr = d[j + 1] - bg[1],
        b = d[j + 2] - bg[2],
        l = (r + gr + b) / 3;
      return Math.hypot(r - l, gr - l, b - l) * 1.6 + Math.abs(l) * 0.75;
    },
    step = (i, k) =>
      Math.abs(d[i * 4] - d[k * 4]) + Math.abs(d[i * 4 + 1] - d[k * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[k * 4 + 2]);
  const seen = new Uint8Array(n),
    line = new Int32Array(n);
  let a = 0,
    z = 0;
  const go = (i, from) => {
    if (seen[i]) return;
    const far = away(i);
    if (far < 26 || (far < 62 && from >= 0 && step(i, from) < 15)) {
      seen[i] = 1;
      line[z++] = i;
    }
  };
  for (const i of edge) go(i, -1);
  while (a < z) {
    const i = line[a++],
      x = i % W;
    if (x) go(i - 1, i);
    if (x < W - 1) go(i + 1, i);
    if (i >= W) go(i - W, i);
    if (i < n - W) go(i + W, i);
  }
  const left = 1 - z / n;
  if (left < 0.05 || left > 0.9) return null; // nothing found, or no plain background
  let x0 = W,
    x1 = 0,
    y0 = H,
    y1 = 0;
  const alpha = new Float32Array(n);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      let s = 0;
      for (const k of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) s += seen[i + k] ? 0 : 1;
      alpha[i] = s < 5 ? 0 : (s - 4) / 5;
    }
  const cols = new Uint32Array(W),
    lines = new Uint32Array(H);
  for (let i = 0; i < n; i++) {
    d[i * 4 + 3] = alpha[i] * 255;
    if (alpha[i] > 0.5) {
      cols[i % W]++;
      lines[(i / W) | 0]++;
    }
  }
  for (let x = 0; x < W; x++)
    if (cols[x] > 3) {
      x0 = Math.min(x0, x);
      x1 = x;
    }
  for (let y = 0; y < H; y++)
    if (lines[y] > 3) {
      y0 = Math.min(y0, y);
      y1 = y;
    }
  if (x1 <= x0 || y1 <= y0) return null;
  g.putImageData(img, 0, 0);
  return { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
async function hangUp(cut) {
  const c = $("ownpic"),
    g = c.getContext("2d"),
    hook = HANG[photo.kind],
    part = (cut && photo.cut) || { c: photo.whole, x: 0, y: 0, w: photo.whole.width, h: photo.whole.height },
    top = !hook ? 34 : hook === "ownhanger" ? 17.4 : hook === "ownclips" ? 20 : 23,
    low = !hook ? 112 : 119,
    wide = 92,
    k = Math.min(wide / part.w, (low - top) / part.h) * 7,
    w = part.w * k,
    h = part.h * k,
    x = 350 - w / 2,
    y = hook ? top * 7 : low * 7 - h;
  g.clearRect(0, 0, 700, 868);
  const art = hook && (await drawn(`/clothes/${hook}.webp?1`));
  if (hook === "ownhanger") g.drawImage(art, 0, 0, 700, 868);
  g.save();
  g.shadowColor = "#0008";
  g.shadowBlur = 20;
  g.shadowOffsetX = 5;
  g.shadowOffsetY = 16;
  if (!cut || !photo.cut) {
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, 18) : g.rect(x, y, w, h);
    g.fill();
    g.shadowColor = "transparent";
    g.clip();
  }
  g.drawImage(part.c, part.x, part.y, part.w, part.h, x, y, w, h);
  g.restore();
  if (hook && hook !== "ownhanger") g.drawImage(art, 0, 0, 700, 868);
}
// Kinds that a character can wear. Not for modest clothes, because then there is no character.
const forWear = kind => !!OWN_AS[kind] && !modest();
const CUTS = { raincoat: "coat" },
  cutOf = kind => CUTS[kind] ?? kind,
  SURE = 0.8, // less than this: it cannot be told from its background
  CLEAR = 0.88; // less than this: perhaps not everywhere
let photoSide = "front",
  photoOf = null; // where a new photo belongs, and for which kind
function addOwn(kind) {
  if (!S.user) {
    $("pick").close();
    if (!$("profile").open) $("me").click();
    toast("Make a free account first, so your photos have a home.");
    $("join1").focus();
    return;
  }
  if (S.clothes.length >= 20) return toast("You've got 20 already. Delete one first.");
  photoOf = kind;
  askPhoto("front");
}
function askPhoto(side) {
  photoSide = side;
  $("file").value = "";
  $("file").click();
}
$("addown").onclick = () => addOwn(kindOpen);
$("again").onclick = () => askPhoto("front");
async function openPhoto(f) {
  const bmp = await createImageBitmap(f, { imageOrientation: "from-image" }),
    k = Math.min(1, 900 / Math.max(bmp.width, bmp.height)),
    c = sheetOf(bmp.width * k, bmp.height * k),
    g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high";
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return c;
}
$("file").onchange = async () => {
  const f = $("file").files[0],
    kind = photoOf,
    side = photoSide;
  if (!f) return;
  let whole;
  try {
    whole = await openPhoto(f);
  } catch {
    return toast("Can't open that photo. Try another one.");
  }
  if (side === "back") return photo && addBack(whole);
  const x = (photo = { kind, whole, cut: null, front: null, back: null });
  $("ownname").value = "";
  $("ownbad").hidden = true;
  $("owndress").parentElement.hidden = !["longtee", "tee", "tunic"].includes(kind);
  $("owndress").checked = false;
  $("owncut").setAttribute("aria-pressed", true);
  view_("wait");
  hint("Cutting it out...");
  if (!$("own").open) $("own").showModal();
  if (forWear(kind)) x.front = await cutPhoto(whole, kind);
  if (photo !== x) return;
  x.cut = x.front ? boxOf(x.front) : cutOut(whole);
  await showPhoto();
};
// On a plain page the eye finds a white shirt. On a white bed this does not.
async function cutPhoto(whole, kind) {
  const r = await wrapper("cut", { img: pixels(whole), cut: cutOf(kind) }).catch(() => null);
  return r && r.sure >= SURE ? { ...r, whole } : null;
}
function boxOf({ img, box: [x0, y0, x1, y1] }) {
  const c = sheetOf(img.width, img.height);
  put(c, img);
  return { c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
const hint = (...text) => ($("ownhint").textContent = t(...text));
// What the box shows: "wait", "rail" (on the hanger), "worn" (on the character) or "fix" (the points on the photo).
let shows = "";
function view_(what) {
  shows = what;
  const worn = what === "worn",
    fix = what === "fix",
    wait = what === "wait";
  $("ownpic").hidden = what !== "rail";
  $("ownfit").hidden = !worn;
  $("ownfix").hidden = !fix;
  $("ownwait").hidden = !wait;
  $("ownwear").hidden = !worn;
  $("ownfixed").hidden = !fix;
  $("ownsides").hidden = !fix || !photo?.back;
  $("ownmore").hidden = fix || wait;
  $("owncut").hidden = what !== "rail" || !photo?.cut || !!photo?.front;
  $(worn ? "ownwear" : "ownrail").append($("again"));
  $("ownview").classList.toggle("large", fix);
  $("ownsave").disabled = wait || fix;
  $("addback").textContent = t(photo?.back ? "Remove the back" : "Add the back");
}
async function showPhoto() {
  if (photo.front && !$("owndress").checked) return fitOn();
  view_("rail");
  hint(
    photo.cut
      ? "Looks good? Give it a name."
      : forWear(photo.kind)
        ? "I can't tell it from the background. Lay it on a different color and try again. Or hang it up like this."
        : "I couldn't cut this one out. A photo on a plain background works best.",
  );
  await hangUp($("owncut").getAttribute("aria-pressed") === "true");
}
$("owndress").onchange = () => showPhoto();

// ON THE CHARACTER, with its own trousers and shoes. All sides follow a moment later, then it can be turned.
const WORN_IN = { coat: "cold", raincoat: "rain", jacket: "cool", sweater: "cool", longtee: "mild", tee: "hot" };
let sidesOf = [],
  part_ = [0, HIGH], // from the head to a little below the piece
  at_ = 0,
  fits = 0;
function drawFit(i = at_) {
  at_ = ((i % NEAR) + NEAR) % NEAR;
  const c = $("ownfit"),
    pic = sidesOf[at_];
  $("ownfit").setAttribute("aria-valuenow", at_ * 30);
  if (!pic) return;
  const [from, to] = part_,
    h = to - from,
    w = Math.min(SPAN, Math.round(h * 0.8));
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  const g = c.getContext("2d");
  g.clearRect(0, 0, w, h);
  g.drawImage(pic, (w - SPAN) / 2, -from);
}
async function fitOn() {
  const n = ++fits,
    x = photo,
    alive = () => n === fits && x === photo && $("own").open,
    who = Object.hasOwn(PEOPLE, S.mine.character ?? "") ? S.mine.character : "pony";
  view_("wait");
  hint("Trying it on...");
  try {
    for (const side of [x.front, x.back])
      if (side && !side.p) {
        side.p = await wrapper("ready", { img: side.img, points: side.points, cut: cutOf(x.kind) });
        if (!alive()) return;
      }
    draft = {
      id: DRAFT,
      kind: x.kind,
      name: "",
      color: side_(x.front.p.mid),
      pattern: x.front.p.same,
    };
    forgetMade(DRAFT);
    photos_.set(DRAFT, Promise.resolve({ front: x.front.p, back: x.back?.p ?? null }));
    const own_ = inSight(x.kind, ownLook(who, WORN_IN[x.kind]), true).filter(
        y => !["umbrella", "scarf"].includes(y.key),
      ),
      layers = await layersOf(who, putOn(who, own_, x.kind, DRAFT));
    if (!alive()) return;
    const back = x.turn; // after a photo of the back, that is what one wants to see
    x.turn = false;
    const [, top] = BOXES[who].base,
      low = layers.find(l => l.mine).box[3] + (OWN_AS[x.kind] === "coat" ? 60 : 130);
    part_ = [Math.max(0, top - 14), Math.min(HIGH, low)];
    sidesOf = [dressedFront(layers)];
    at_ = 0;
    if (!back) {
      view_("worn");
      drawFit(0);
      hint("Looks good? Give it a name.");
      $("ownsave").disabled = false;
    }
    const [all] = (await dressedSides(layers, HIGH, alive)) ?? [];
    if (!all || !alive()) return;
    sidesOf = [sidesOf[0], ...all.slice(1)];
    if (back) view_("worn");
    drawFit(back ? 6 : at_);
    hint(
      [x.front, x.back].some(y => y?.sure < CLEAR)
        ? "It looks a lot like its background. If the edges are off, lay it on a different color."
        : "Looks good? Drag to turn it, then give it a name.",
    );
  } catch {
    if (!alive()) return;
    x.front = x.back = null; // it can still hang on the rail
    await showPhoto();
    hint("That didn't work on your character. You can still hang it up.");
  }
}
const side_ = mid =>
  mid
    .map(v => Math.round(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
{
  const c = $("ownfit");
  let from = null;
  c.onpointerdown = e => {
    if (e.button > 0) return;
    from = { x: e.clientX, at: at_ };
    c.setPointerCapture?.(e.pointerId);
  };
  c.onpointermove = e => {
    if (from && sidesOf.length > 1)
      drawFit(from.at + Math.round((e.clientX - from.x) / Math.max(14, c.clientWidth / 14)));
  };
  c.onpointerup = c.onpointercancel = () => (from = null);
  c.onkeydown = e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    if (sidesOf.length > 1) drawFit(at_ + by);
  };
}

// THE BACK, with a photo of its own.
async function addBack(whole) {
  const x = photo;
  view_("wait");
  hint("Cutting it out...");
  const back = await cutPhoto(whole, x.kind);
  if (photo !== x) return;
  if (!back) {
    await fitOn();
    return hint("I can't tell the back from the background. Lay it on a different color.");
  }
  x.back = back;
  x.turn = true;
  await fitOn();
}
$("addback").onclick = () => {
  if (!photo.back) return askPhoto("back");
  photo.back = null;
  fitOn();
};

// FIXING THE POINTS. They lie on the photo and are dragged to the right place, or moved with the arrow keys.
const DOTS = {
  nl: "Neck",
  shoulder: "Shoulder",
  outer: "Sleeve, outside",
  inner: "Sleeve, inside",
  pit: "Armpit",
  hem: "Hem",
};
let fixing = "front";
const dotsOf = p => [
  ...["left", "right"].flatMap(s => Object.keys(DOTS).map(k => [p[s][k], DOTS[k], s])),
  [p.neck, "Neckline, middle", ""],
];
function drawFix() {
  const { whole, points } = photo[fixing],
    c = $("ownphoto");
  Object.assign(c, { width: whole.width, height: whole.height });
  c.getContext("2d").drawImage(whole, 0, 0);
  $("ownfix").style.setProperty("--shape", whole.width / whole.height);
  $("dots").innerHTML = dotsOf(points)
    .map(
      ([, name, s], i) =>
        `<button type="button" class="dot" data-i="${i}" aria-label="${t(name)}${s ? ` (${t(s === "left" ? "left" : "right")})` : ""}"></button>`,
    )
    .join("");
  for (const b of $("ownsides").children) b.setAttribute("aria-pressed", b.dataset.side === fixing);
  placeDots();
}
function placeDots() {
  const { whole, points: p } = photo[fixing],
    l = p.left,
    r = p.right;
  dotsOf(p).forEach(([[x, y]], i) => {
    const s = $("dots").children[i].style;
    s.left = (x / whole.width) * 100 + "%";
    s.top = (y / whole.height) * 100 + "%";
  });
  $("ownline").setAttribute("viewBox", `0 0 ${whole.width} ${whole.height}`);
  $("ownline").firstElementChild.setAttribute(
    "points",
    [
      l.nl,
      l.shoulder,
      l.outer,
      l.inner,
      l.pit,
      l.hem,
      r.hem,
      r.pit,
      r.inner,
      r.outer,
      r.shoulder,
      r.nl,
      p.neck,
      l.nl,
    ].join(" "),
  );
}
function moveDot(i, x, y) {
  const { whole, points } = photo[fixing],
    at = dotsOf(points)[i][0];
  at[0] = Math.max(0, Math.min(whole.width, x));
  at[1] = Math.max(0, Math.min(whole.height, y));
  photo[fixing].p = null;
  placeDots();
}
$("fix").onclick = () => {
  fits++;
  fixing = photo.back && at_ > 3 && at_ < 9 ? "back" : "front";
  view_("fix");
  drawFix();
  hint("Drag each dot to its place: neck, shoulders, sleeves, armpits and hem.");
  $("dots").firstElementChild.focus({ preventScroll: true });
};
$("ownsides").onclick = e => {
  if (!e.target.dataset.side) return;
  fixing = e.target.dataset.side;
  drawFix();
};
$("fixed").onclick = async () => {
  photo.turn = fixing === "back";
  await fitOn();
  $("fix").focus({ preventScroll: true });
};
{
  const d = $("dots");
  let from = null;
  d.onpointerdown = e => {
    const b = e.target.closest(".dot");
    if (!b || e.button > 0) return;
    const [x, y] = dotsOf(photo[fixing].points)[b.dataset.i][0];
    // It moves as far as the finger does, so the finger need not cover it.
    from = { b, x, y, cx: e.clientX, cy: e.clientY, k: photo[fixing].whole.width / d.clientWidth };
    b.setPointerCapture?.(e.pointerId);
    b.classList.add("held");
  };
  d.onpointermove = e =>
    from &&
    moveDot(+from.b.dataset.i, from.x + (e.clientX - from.cx) * from.k, from.y + (e.clientY - from.cy) * from.k);
  d.onpointerup = d.onpointercancel = () => {
    from?.b.classList.remove("held");
    from = null;
  };
  d.onkeydown = e => {
    const b = e.target.closest(".dot"),
      by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (!b || !by) return;
    e.preventDefault();
    const i = +b.dataset.i,
      [x, y] = dotsOf(photo[fixing].points)[i][0],
      far = e.shiftKey ? 20 : 4;
    moveDot(i, x + by[0] * far, y + by[1] * far);
  };
}

$("owncut").onclick = () => {
  const on = $("owncut").getAttribute("aria-pressed") !== "true";
  $("owncut").setAttribute("aria-pressed", on);
  hangUp(on);
};
$("own").addEventListener("close", () => {
  fits++;
  photo = null;
  draft = null;
  sidesOf = [];
  forgetMade(DRAFT);
});
const packed = (c, type, quality) => new Promise(ok => c.toBlob(ok, type, quality));
// WebP where the browser can write it, else a smaller PNG.
async function small(c) {
  for (const w of [560, 440, 350, 260]) {
    const s = sheetOf(w, w * 1.24),
      g = s.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(c, 0, 0, s.width, s.height);
    const b = await packed(s, "image/webp", 0.84);
    if (b && b.size < 380000) return b;
  }
}
// A photo for wearing has no clear parts, so where there is no WebP it is a JPEG.
async function clothFile({ cloth }) {
  const c = sheetOf(cloth.width, cloth.height);
  put(c, cloth);
  for (const q of [0.84, 0.72, 0.58, 0.4]) {
    let b = await packed(c, "image/webp", q);
    if (b?.type !== "image/webp") b = await packed(c, "image/jpeg", q);
    if (b && b.size < (q > 0.5 ? 130000 : 240000)) return b;
  }
}
$("ownform").onsubmit = async e => {
  e.preventDefault();
  if (["wait", "fix"].includes(shows)) return;
  const name = $("ownname").value.trim(),
    bad = $("ownbad"),
    x = photo,
    dress = $("owndress").checked,
    worn = shows === "worn" && !dress;
  bad.hidden = true;
  if (!name) {
    fail(bad, "Give it a name first.");
    return $("ownname").focus();
  }
  $("ownsave").disabled = true;
  let r;
  try {
    if (worn) await hangUp(true); // the picture for the rail
    const q = new URLSearchParams({ wardrobe: set(), kind: x.kind, name, whole: +dress }),
      f = new FormData();
    let body = await small($("ownpic"));
    if (worn) {
      const file = async side => {
        const { cloth, ...points } = x[side].p,
          b = await clothFile(x[side].p);
        if (!b) throw Error("large");
        f.append(side, b, side);
        return points;
      };
      f.append("picture", body, "picture");
      f.append("points", JSON.stringify({ front: await file("front"), back: x.back ? await file("back") : null }));
      body = f;
    }
    const a = await fetch("/api/clothes?" + q, { method: "PUT", body, signal: within(40000) });
    r = { ok: a.ok, status: a.status, data: await a.json().catch(() => ({})) };
  } catch {
    r = { ok: false, status: 0, data: {} };
  }
  $("ownsave").disabled = false;
  if (r.status === 401) {
    closeAll();
    return forget();
  }
  if (!r.ok)
    return fail(
      bad,
      r.status === 409
        ? "You've got 20 already. Delete one first."
        : r.status === 507
          ? "The wardrobe is full for everyone right now. Try again later."
          : r,
    );
  S.clothes = [...S.clothes, r.data];
  save("clothes", S.clothes);
  take({ [set() + "." + x.kind]: r.data.id });
  if (worn) photos_.set(r.data.id, Promise.resolve({ front: x.front.p, back: x.back?.p ?? null })); // no need to fetch what is here
  $("own").close();
  $("pick").close();
  if (room && worn) {
    room.kind = x.kind;
    await wear(x.kind, r.data.id);
    if (room) fillCloset();
    return;
  }
  draw();
  if ($("profile").open) wardrobe();
  toast("It's on the rail!");
};
$("drop").onclick = async () => {
  const id = design(kindOpen)[0],
    x = own(id);
  if (!x) return;
  if ($("drop").dataset.sure !== id) {
    $("drop").dataset.sure = id;
    $("drop").textContent = t("Sure? Tap again to delete {0}", x.name);
    return;
  }
  const r = await api("DELETE", "clothes/" + id);
  if (!r.ok) return toast(r.status ? "Something broke on our side. Try again." : "You're offline. Try again in a bit.");
  S.clothes = S.clothes.filter(y => y.id !== id);
  forgetMade(id);
  seen = ""; // the character may be wearing it
  save("clothes", S.clothes);
  for (const box of [S.mine, read("unsent", {})]) {
    for (const k in box) if (box[k] === id) delete box[k];
    save(box === S.mine ? "mine" : "unsent", box);
  }
  fillPick();
  draw();
  if ($("profile").open) wardrobe();
};
const closeAll = () => {
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
};
