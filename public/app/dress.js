// THE DRESSING ROOM. The clothes lie beside the character. Drag one onto it, or tap it, and it is on. With a mouse, any piece on the character is dragged off directly. A finger taps it first, or pulls it up or down, because sideways it turns the character.
// "room" is null, or { weather, kind, picked, past }: for which weather, which kind of clothes is shown, which piece is picked up, and the outfits before, to go back to.
const DRESS_KINDS = [
  "coat",
  "jacket",
  "raincoat",
  "sweater",
  "longtee",
  "tee",
  "jeans",
  "shorts",
  "shoes",
  "sandals",
  "boots",
  "scarf",
  "woolhat",
  "sunhat",
  "umbrella",
];
const KIND_OF = {};
for (const k in WARDROBE) for (const s in SETS) for (const x of WARDROBE[k][s] ?? []) KIND_OF[x] ??= k;
for (const o of Object.values(OCCASIONS))
  for (const x of Object.values(o)) for (const k in x) for (const a of x[k].split(" ")) KIND_OF[a] ??= k;
// Every design of a kind that a character can wear, those of the wardrobe in use first.
const everyDesign = kind => {
  const all = WARDROBE[kind],
    more = Object.values(OCCASIONS)
      .flatMap(o => Object.values(o).flatMap(x => x[kind]?.split(" ") ?? []))
      .filter(x => KIND_OF[x] === kind);
  return [...new Set([...(all[set()] ?? []), ...all.women, ...all.men, ...all.children, ...more])]
    .filter(x => DOLL[x])
    .map(look);
};
// Can it come off? A top or trousers can only be changed for others.
const canGo = kind => {
  const x = outfit.worn.find(x => x.key === kind);
  return !!x && !takeOff(outfit.who, outfit.worn, SLOT[kind]).some(y => y.art === x.art);
};
const wears = kind => outfit.worn.find(x => x.key === kind);
const written = list => list.map(x => x.key + ":" + x.art).join("|");

function enterRoom(kind, picked = null) {
  if (!outfit || room) return;
  const has = s => covers(outfit.worn, s) || outfit.worn.some(x => SLOT[x.key] === s),
    next = !has("hat")
      ? /cold|cool|rain/.test(outfit.weather)
        ? "woolhat"
        : "sunhat"
      : !has("scarf")
        ? "scarf"
        : !has("outer")
          ? "jacket"
          : "sweater";
  room = { weather: outfit.weather, kind: shelfOf(kind) || next, picked, past: [] };
  $("home").classList.add("dressing");
  $("closet").hidden = $("roombar").hidden = false;
  $("weatherof").textContent = t(
    {
      cold: "This outfit is for cold days.",
      cool: "This outfit is for cool days.",
      mild: "This outfit is for mild days.",
      hot: "This outfit is for hot days.",
      rain: "This outfit is for rainy days.",
    }[room.weather],
  );
  scrollTo(0, 0);
  fillCloset(); // first, because the character gets the room that is left
  draw();
  sayPicked();
  $("roomtitle").focus({ preventScroll: true });
}
function leaveRoom() {
  if (!room) return;
  giveUp();
  room = null;
  under = null;
  $("home").classList.remove("dressing");
  $("closet").hidden = $("roombar").hidden = true;
  unmark();
  $("try").hidden = true;
  draw();
  $("dress").focus({ preventScroll: true });
}
const shelfOf = kind => (kind === "socks" ? "shoes" : kind);
function fillCloset(keep) {
  const kind = room.kind,
    now = wears(kind)?.art,
    theirs = closet(kind, outfit.who),
    mine = theirs.filter(([art]) => CLOTHES_OF[art].who === outfit.who),
    all = [...mine, ...everyDesign(kind), ...theirs.filter(x => !mine.includes(x))];
  $("kindsof").innerHTML = DRESS_KINDS.map(
    k =>
      `<button type="button" data-kind="${k}" aria-pressed="${k === kind}"${wears(k) ? ' class="has"' : ""}>${title(k)}</button>`,
  ).join("");
  if (keep) for (const b of $("shelf").children) b.setAttribute("aria-pressed", b.dataset.art === now);
  else {
    $("shelf").innerHTML = all
      .map(
        ([art, name], i) =>
          `<button type="button" class="piece" data-art="${art}" aria-pressed="${art === now}">${i < 16 ? thumb(art) : thumb(art).replace("<img ", '<img loading="lazy" ')}<b><bdi>${esc(name)}</bdi></b></button>`,
      )
      .join("");
    $("shelf").scrollTo(0, 0);
  }
  $("kindsof").querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
  sayPicked();
}
// The line above the clothes: what is picked up, or what to do.
function sayPicked() {
  const x = room.picked && wears(room.picked);
  $("tip").textContent = x ? t(x.name) : t("Drag clothes onto your character, or tap them.");
  $("tip").classList.toggle("picked", !!x);
  $("off").hidden = !x;
  $("undo").disabled = !room.past.length;
  $("undress").hidden = !!x || !S.mine[lookKey(outfit.who, room.weather)];
  for (const b of $("worn").querySelectorAll("[data-kind]")) {
    b.setAttribute("aria-pressed", b.dataset.kind === room.picked);
    b.removeAttribute("aria-haspopup");
  }
  mark();
}
function pick(kind, show = true) {
  room.picked = kind;
  if (kind && show && room.kind !== shelfOf(kind)) {
    room.kind = shelfOf(kind);
    fillCloset();
  } else sayPicked();
}
// Another outfit, right away. The one before it can come back. "null" is the original one.
let changes = 0;
async function change(list, back) {
  const { who } = outfit,
    key = lookKey(who, room.weather),
    own = ownLook(who, room.weather),
    before = S.mine[key] ?? "",
    text = list ? written(list) : "",
    next = text === written(own) ? "" : text;
  if (next === before) return;
  if (!back) room.past.push(before);
  const old = outfit.worn;
  outfit.worn = list ?? own; // the next change starts from here, also when it comes before this one is drawn
  take({ [key]: next });
  if (!wears(room.picked)) room.picked = null;
  sayPicked();
  const n = ++changes;
  const there = await tryOn(outfit.worn);
  if (n !== changes || !room) return;
  if (!there) {
    // Its pictures did not come. Nothing is worn that cannot be seen.
    outfit.worn = old;
    if (!back) room.past.pop();
    take({ [key]: before });
    toast("That one didn't load. Try again.");
  }
  draw();
  fillCloset(true);
}
const tell = text => {
  $("said").textContent = "";
  setTimeout(() => ($("said").textContent = text), 60);
};
function wear(kind, art) {
  const list = putOn(outfit.who, outfit.worn, kind, art);
  room.picked = null;
  tell(t("{0} is on.", t([NAMES[art]].flat()[0])));
  return change(list);
}
function shed(kind) {
  const x = wears(kind);
  if (!x) return;
  if (!canGo(kind)) {
    toast("They need something to wear there. Swap it for another one.");
    return;
  }
  room.picked = null;
  tell(t("{0} is off.", t(x.name)));
  const left = takeOff(outfit.who, outfit.worn, SLOT[kind]);
  if (left.some(y => SLOT[y.key] === SLOT[kind])) toast("Something has to be there, so they put on their own.");
  return change(left);
}

// TRYING ON: the outfit from the front, laid over the character until the finished one is there.
let trying = 0,
  tried = {}; // the last one, and its layers: over the edge and back costs nothing
async function tryOn(list) {
  const n = ++trying,
    { who } = outfit,
    text = who + "=" + written(list);
  if (tried.text !== text) {
    const layers = await layersOf(who, list).catch(() => null);
    if (!layers) return false;
    if (n !== trying || !room) return true;
    tried = { text, layers, front: dressedFront(layers) };
  }
  const { front, layers } = tried,
    to = $("try");
  to.width = front.width;
  to.height = front.height;
  to.getContext("2d").drawImage(front, 0, 0);
  if (side % TURN) await faceFront();
  if (n !== trying || !room) return true;
  to.hidden = false;
  $("figure").classList.add("tried");
  if (!carried) figureLayers = layers; // what is on already can be picked up before it is finished
  unmark();
  return true;
}
function tryEnd() {
  trying++;
  $("try").hidden = true;
  $("figure").classList.remove("tried");
}
const faceFront = () =>
  new Promise(ok => {
    const end = Math.round(side / TURN) * TURN;
    let left = end - side;
    if (calm.matches || !spinner.ready) return (turnTo(end), ok());
    run(ms => {
      left *= Math.exp(-ms / 60);
      if (Math.abs(left) > 1) return (turnTo(end - left), true);
      turnTo(end);
      ok();
      return false;
    });
  });

// WHICH PIECE IS THERE? A small map of the side that is in front says for every point which layer is on top. It is made once for each side.
const MAP = 0.4,
  maps = new WeakMap(),
  sideNow = () => ((Math.round(side / 30) % NEAR) + NEAR) % NEAR;
function mapOf(layers, i) {
  if (!maps.has(layers)) maps.set(layers, []);
  return (maps.get(layers)[i] ??= (() => {
    const c = sheetOf(SPAN * MAP, HIGH * MAP),
      g = c.getContext("2d", { willReadFrequently: true }),
      top = new Uint8Array(c.width * c.height);
    layers.forEach((l, n) => {
      g.clearRect(0, 0, c.width, c.height);
      lay(g, l.pic, l.box, i, MAP);
      const px = g.getImageData(0, 0, c.width, c.height).data;
      for (let k = 0; k < top.length; k++) if (px[k * 4 + 3] > 70) top[k] = n + 1;
    });
    return { top, w: c.width, h: c.height };
  })());
}
function pieceAt(cx, cy) {
  if (!figureLayers) return null;
  const r = $("front").getBoundingClientRect(),
    { top, w, h } = mapOf(figureLayers, sideNow()),
    X = ((cx - r.left) / r.width) * w,
    Y = ((cy - r.top) / r.height) * h;
  // A finger is wide: a little beside it counts too.
  for (const far of [0, 4, 8])
    for (let a = 0; a < (far ? 8 : 1); a++) {
      const x = Math.floor(X + far * Math.cos(a * 0.785)),
        y = Math.floor(Y + far * Math.sin(a * 0.785)),
        key = x >= 0 && x < w && y >= 0 && y < h && figureLayers[top[y * w + x] - 1]?.key;
      if (key) return key;
    }
  return null;
}
// The piece that is picked up gets a bright edge, where it can be seen.
let under = null, // the piece under the mouse
  marked = "";
function unmark() {
  $("mark").hidden = true;
  marked = "";
}
function mark() {
  const at = $("mark"),
    kind = room?.picked ?? under;
  if (!room || !kind || !figureLayers || side % 30 || !$("try").hidden) return unmark();
  at.classList.toggle("light", !room.picked);
  const now = [seen, sideNow(), kind].join();
  if (marked === now) return;
  const i = sideNow(),
    shape = sheetOf(SPAN, HIGH),
    g = shape.getContext("2d");
  let there = false;
  for (const l of figureLayers) {
    const mine = l.key === kind;
    if (!mine && !there) continue;
    g.globalCompositeOperation = mine ? "source-over" : "destination-out";
    lay(g, l.pic, l.box, i, 1);
    there ||= mine;
  }
  if (!there) return unmark();
  at.width = SPAN;
  at.height = HIGH;
  const o = at.getContext("2d");
  for (let a = 0; a < 16; a++) o.drawImage(shape, 2.8 * Math.cos((a * Math.PI) / 8), 2.8 * Math.sin((a * Math.PI) / 8));
  o.globalCompositeOperation = "source-in";
  o.fillStyle = "#fff";
  o.fillRect(0, 0, SPAN, HIGH);
  o.globalCompositeOperation = "destination-out";
  o.drawImage(shape, 0, 0);
  at.hidden = false;
  marked = now;
}
// The mouse shows what it would take. Beside the clothes it turns the character.
function hover(e) {
  if (!room || carried || held || e.pointerType !== "mouse") return;
  const kind = side % 30 ? null : pieceAt(e.clientX, e.clientY);
  $("figure").classList.toggle("holds", !!kind);
  if (kind === under) return;
  under = kind;
  mark();
}

// CARRYING. One piece at a time, from the shelf (on: false) or from the character (on: true). "tap" is what happens when it was only a click: a hand is never quite still.
let carried = null,
  spent = 0; // this click was a drag, or has been answered already
busy = () => !!carried?.go;
const spend = () => {
  clearTimeout(spent);
  spent = setTimeout(() => (spent = 0), 800);
};
const isSpent = () => {
  const was = spent;
  clearTimeout(spent);
  spent = 0;
  return !!was;
};
for (const on of ["pointerdown", "keydown"]) addEventListener(on, isSpent, true);
function carry(e, kind, art, on, from, tap) {
  if (e.button > 0) return; // -1 while moving
  if (carried) giveUp();
  const mouse = e.pointerType === "mouse";
  carried = {
    id: e.pointerId,
    kind,
    art,
    on,
    from,
    tap: mouse ? tap : null, // a finger's tap comes as a click
    x: e.clientX,
    y: e.clientY,
    x0: e.clientX,
    y0: e.clientY,
    far: 0,
    at: performance.now(),
    touch: !mouse,
    was: room.picked,
    go: false,
    over: null,
  };
  // On the shelf a finger also scrolls. Holding still for a moment picks the piece up in any direction.
  if (carried.touch && !on) carried.hold = setTimeout(() => carried && !carried.go && lift(), 260);
  if (!on) fetchFor(kind, art);
}
// Its pictures come before they are needed.
const fetchFor = (kind, art) => layersOf(outfit.who, putOn(outfit.who, outfit.worn, kind, art)).catch(() => {});
function measure() {
  carried.figure = $("figure").getBoundingClientRect();
  carried.closet = $("closet").getBoundingClientRect();
}
function lift() {
  const c = carried,
    g = $("ghost"),
    r = c.from?.getBoundingClientRect();
  c.go = true;
  clearTimeout(c.hold);
  for (const a of g.getAnimations({ subtree: true })) a.cancel();
  // The picture that is there already, so that it is in the hand at once.
  const pic = c.from?.querySelector("img")?.cloneNode();
  if (pic) {
    pic.decoding = "sync";
    pic.loading = "eager";
    g.replaceChildren(pic);
  } else g.innerHTML = thumb(c.art).replace('decoding="async"', 'decoding="sync"');
  g.classList.remove("on");
  g.hidden = false;
  document.body.classList.add("carrying");
  $("home").classList.toggle("taking", c.on);
  c.from?.classList.add("gone");
  measure();
  under = null;
  if (c.on) {
    room.picked = c.kind;
    sayPicked();
    c.over = true;
  }
  follow(c.x, c.y);
  // It comes to the hand from where it lay.
  if (r && !calm.matches)
    g.firstChild.animate(
      [
        {
          translate: `${r.left + r.width / 2 - c.x}px ${r.top + r.width / 2 - c.y}px`,
          scale: r.width > 90 ? 0.8 : 0.65,
        },
        {},
      ],
      { duration: 130, easing: "ease-out" },
    );
}
// From the shelf, everything beside the closet is the character's. From the character, a piece is off when it is clearly away from it. The edge moves a little with the piece, so that nothing flickers there.
function above(x, y) {
  const { on, over, figure: f, closet: k } = carried,
    in_ = (r, m) => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  if (!on) return x > 0 && y > 0 && x < innerWidth && y < innerHeight && !in_(k, over ? -14 : 0);
  return in_(f, over ? 14 : 0) || carried.far < 56;
}
function follow(x, y) {
  const c = carried;
  c.x = x;
  c.y = y;
  c.far = Math.max(c.far, Math.hypot(x - c.x0, y - c.y0));
  $("ghost").style.translate = `${x}px ${y - (c.touch ? 46 : 0)}px`;
  const over = above(x, y - (c.touch && !c.on ? 30 : 0));
  if (over === c.over) return;
  c.over = over;
  $("ghost").classList.toggle("on", over && !c.on);
  $("figure").classList.toggle("ready", over && !c.on);
  $("home").classList.toggle("leaving", !over && c.on);
  if (c.on ? over : !over) {
    tryEnd();
    mark();
  } else if (!c.on) tryOn(putOn(outfit.who, outfit.worn, c.kind, c.art));
  else if (canGo(c.kind)) tryOn(takeOff(outfit.who, outfit.worn, SLOT[c.kind]));
}
function letGo() {
  const c = carried;
  if (!c) return;
  carried = null;
  clearTimeout(c.hold);
  for (const x of document.querySelectorAll(".gone")) x.classList.remove("gone");
  document.body.classList.remove("carrying");
  $("home").classList.remove("taking", "leaving");
  $("figure").classList.remove("ready");
  $("ghost").hidden = true;
  return c;
}
// Back to how it was before it was picked up.
function giveUp() {
  const c = letGo();
  if (!c?.go) return;
  tryEnd();
  flyBack(c);
  mark();
}
async function drop() {
  const c = letGo();
  if (!c) return;
  const click = c.tap && (!c.go || (c.far < 16 && performance.now() - c.at < 500));
  if (c.go || click) spend();
  if (click) {
    if (c.go) tryEnd();
    if (c.go && c.on) room.picked = c.was;
    return c.tap();
  }
  if (!c.go) return;
  const done = c.on ? !c.over && canGo(c.kind) : c.over && wears(c.kind)?.art !== c.art;
  if (!done) {
    tryEnd();
    if (c.on && !c.over)
      shed(c.kind); // says why it stays
    else if (!c.over || c.on) flyBack(c);
    return mark();
  }
  $("figure").classList.remove("settle");
  void $("figure").offsetWidth;
  $("figure").classList.add("settle");
  if (c.on) return shed(c.kind);
  // It stays in sight until the character wears it.
  $("ghost").hidden = !$("try").hidden;
  await wear(c.kind, c.art);
  if (!carried) $("ghost").hidden = true;
}
// What was let go beside the character goes back to where it came from.
function flyBack(c) {
  const from = c.from?.isConnected ? c.from : $("worn").querySelector(`[data-kind="${c.kind}"]`),
    r = from?.getBoundingClientRect(),
    g = $("ghost");
  if (!r || calm.matches) return;
  g.hidden = false;
  g.classList.remove("on");
  const a = g.animate(
    [
      { translate: g.style.translate },
      { translate: `${r.left + r.width / 2}px ${r.top + r.height / 2}px`, opacity: 0.2 },
    ],
    {
      duration: 210,
      easing: "ease-in",
    },
  );
  a.onfinish = () => {
    if (!carried) g.hidden = true;
  };
}
addEventListener("pointermove", e => {
  const c = carried;
  if (!c || e.pointerId !== c.id) return;
  if (!c.touch && !e.buttons) return giveUp(); // let go where the page could not see it
  if (c.go) return follow(e.clientX, e.clientY);
  const dx = Math.abs(e.clientX - c.x),
    dy = Math.abs(e.clientY - c.y);
  if (!c.touch || c.on) {
    if (Math.hypot(dx, dy) > 5) (lift(), follow(e.clientX, e.clientY));
    return;
  }
  const down = getComputedStyle($("shelf")).overflowY === "auto"; // the shelf scrolls up and down, so sideways is out
  if (Math.hypot(dx, dy) > 9) {
    if (down ? dx > dy : dy > dx) (lift(), follow(e.clientX, e.clientY));
    else letGo();
  }
});
addEventListener("pointerup", e => {
  if (!carried || e.pointerId !== carried.id) return;
  if (carried.go) follow(e.clientX, e.clientY);
  drop();
});
addEventListener("pointercancel", e => carried && e.pointerId === carried.id && giveUp());
addEventListener("blur", () => carried && giveUp());
addEventListener("resize", () => carried?.go && measure());
addEventListener("dragstart", e => room && e.preventDefault()); // the browser's own dragging would take it out of the hand
addEventListener("touchmove", e => carried?.go && e.cancelable && e.preventDefault(), { passive: false });
for (const id of ["shelf", "worn", "figure"]) $(id).addEventListener("contextmenu", e => room && e.preventDefault());

// A tap puts it on, or takes off what is on already.
const putOrShed = art => (wears(room.kind)?.art === art ? shed(room.kind) : wear(room.kind, art));
$("shelf").onpointerdown = e => {
  const b = e.target.closest("[data-art]");
  if (b) carry(e, room.kind, b.dataset.art, false, b, () => putOrShed(b.dataset.art));
};
$("shelf").onpointerover = e => {
  const b = e.pointerType === "mouse" && !carried && e.target.closest("[data-art]");
  if (b) fetchFor(room.kind, b.dataset.art);
};
$("shelf").onclick = e => {
  const b = e.target.closest("[data-art]");
  if (b && !isSpent()) putOrShed(b.dataset.art);
};
const toggle = kind => pick(room.picked === kind ? null : kind);
$("worn").onpointerdown = e => {
  const b = room && e.target.closest("[data-kind]"),
    x = b && wears(b.dataset.kind);
  if (x) carry(e, x.key, x.art, true, b, () => toggle(x.key));
};
$("worn").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (!b || !outfit || isSpent()) return;
  const kind = b.dataset.kind || null;
  if (!room) return enterRoom(kind, kind);
  toggle(kind);
};
$("worn").onkeydown = e => {
  const b = room && /^(Delete|Backspace)$/.test(e.key) && e.target.closest("[data-kind]");
  if (!b) return;
  e.preventDefault();
  Promise.resolve(shed(b.dataset.kind)).then(() => $("roomtitle").focus({ preventScroll: true }));
};
$("kindsof").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (!b) return;
  room.kind = b.dataset.kind;
  room.picked = null;
  fillCloset();
  $("kindsof").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
};
$("off").onclick = () => {
  shed(room.picked);
  $("roomtitle").focus({ preventScroll: true });
};
$("undo").onclick = () => {
  if (!room.past.length) return;
  const text = room.past.pop();
  room.picked = null;
  change(text ? topDown(text.split("|").map(x => thing(...x.split(":")))) : null, true);
};
$("undress").onclick = () => {
  room.picked = null;
  change(null);
  $("roomtitle").focus({ preventScroll: true });
};
$("dress").onclick = () => enterRoom();
$("ready").onclick = leaveRoom;
addEventListener("keydown", e => {
  if (e.key !== "Escape" || !room || document.querySelector("dialog[open]")) return;
  if (carried?.go) giveUp();
  else if (room.picked) pick(null);
  else leaveRoom();
});
