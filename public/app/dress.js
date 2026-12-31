// THE DRESSING ROOM. The clothes lie beside the character. Drag one onto it, or tap it, and it is on. With a mouse, any piece on the character is dragged off directly. A finger taps it first, or pulls it up or down, because sideways it turns the character.
// "room" is null, or { weather, kind, picked, past, tips, shown, looks, themes, arts }: for which weather, which kind of clothes is shown, which piece is picked up, the outfits before, to go back to, the styling tips, and those that were shown before. Then the same for whole looks: the three there are, and the themes and pieces that were shown.
// The first two groups come from tips.js: whole looks, and single pieces that go with what is on.
const YOU = "you",
  MATCH = "match";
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
  room = {
    weather: outfit.weather,
    kind: shelfOf(kind) || YOU,
    picked,
    past: [],
    tips: null,
    shown: [],
    looks: null,
    themes: [],
    arts: [],
  };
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
const piece = (kind, art, name, i, why = "") =>
  `<button type="button" class="piece" data-kind="${kind}" data-art="${art}" aria-pressed="${wears(kind)?.art === art}">${i < 16 ? thumb(art) : thumb(art).replace("<img ", '<img loading="lazy" ')}<b><bdi>${esc(name)}</bdi></b>${why && `<small>${esc(why)}</small>`}</button>`;
function fillCloset(keep) {
  const { kind } = room;
  $("kindsof").innerHTML = [YOU, MATCH, ...DRESS_KINDS]
    .map(
      k =>
        `<button type="button" data-kind="${k}" aria-pressed="${k === kind}"${wears(k) ? ' class="has"' : ""}>${k === YOU ? t("For you") : k === MATCH ? t("Goes with it") : title(k)}</button>`,
    )
    .join("");
  $("shelf").classList.toggle("tips", kind === MATCH);
  $("shelf").classList.toggle("looks", kind === YOU);
  if (kind === MATCH) fillTips(keep);
  else if (kind === YOU) {
    if (!keep) fillLooks();
  } else if (!keep) {
    const theirs = closet(kind, outfit.who),
      mine = theirs.filter(([art]) => CLOTHES_OF[art].who === outfit.who);
    const yours = S.clothes.filter(x => x.kind === kind && canWear(x.id)).map(x => [x.id, x.name]);
    $("shelf").innerHTML =
      (OWN_AS[kind]
        ? `<button type="button" class="piece" id="addhere" aria-haspopup="dialog"><i class="thumb plus" aria-hidden="true"></i><b>${t("Add your own")}</b></button>`
        : "") +
      [...yours, ...mine, ...everyDesign(kind), ...theirs.filter(x => !mine.includes(x))]
        .map(([art, name], i) => piece(kind, art, name, i))
        .join("");
    $("shelf").scrollTo(0, 0);
  }
  if (keep) {
    for (const b of $("shelf").querySelectorAll("[data-art]"))
      b.setAttribute("aria-pressed", wears(b.dataset.kind)?.art === b.dataset.art);
    for (const b of $("shelf").querySelectorAll("[data-look]"))
      b.setAttribute("aria-pressed", isOn(room.looks[b.dataset.look]));
  }
  $("kindsof").querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
  sayPicked();
}
// THE THREE LOOKS: whole outfits for this weather, each on the character itself. They are drawn one after the other.
let looking = 0;
const lookPics = new Map(), // the last pictures, so that coming back costs nothing
  isOn = x => written(topDown([...x.list])) === written(topDown([...outfit.worn]));
// Without the empty space around it. The top is the same for every outfit, unless a hat is higher.
function trimmed(c, who) {
  const k = 0.25,
    s = sheetOf(SPAN * k, HIGH * k),
    g = s.getContext("2d", { willReadFrequently: true });
  g.drawImage(c, 0, 0, s.width, s.height);
  const px = g.getImageData(0, 0, s.width, s.height).data;
  let left = s.width,
    right = 0,
    top = BOXES[who].base[1] * k;
  for (let i = 0; i < px.length / 4; i++)
    if (px[i * 4 + 3] > 30) {
      const x = i % s.width;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, i / s.width);
    }
  const out = sheetOf((right - left) / k + 12, HIGH - top / k + 6);
  out.getContext("2d").drawImage(c, 6 - left / k, 6 - top / k);
  return out;
}
async function lookPic(who, list) {
  const key = who + "=" + written(list);
  if (!lookPics.has(key)) {
    lookPics.set(key, await pictureOf(trimmed(dressedFront(await layersOf(who, list, true)), who)));
    if (lookPics.size > 12) lookPics.delete(lookPics.keys().next().value);
  }
  return lookPics.get(key);
}
function newLooks() {
  const get = () => looksFor(outfit, room.themes, room.arts);
  let looks = get();
  if (looks.length < 3) {
    room.themes = room.themes.slice(-3); // all were shown: the first ones come back
    looks = get();
  }
  room.themes.push(...looks.map(x => x.theme));
  room.arts = [...room.arts, ...looks.flatMap(x => x.list.map(y => y.art))].slice(-45);
  return looks;
}
async function fillLooks(more) {
  const n = ++looking,
    alive = () => n === looking && room?.kind === YOU,
    shelf = $("shelf");
  if (more || !room.looks) {
    shelf.innerHTML = `<div class="look"><i class="plate"></i></div>`.repeat(3);
    await new Promise(ok => requestAnimationFrame(() => setTimeout(ok))); // the room opens first
    if (!alive()) return;
    room.looks = newLooks();
  }
  shelf.innerHTML = room.looks
    .map(
      (x, i) =>
        `<button type="button" class="look" data-look="${i}" aria-pressed="${isOn(x)}"><i class="plate"></i><b>${esc(x.name)}</b><small>${esc(x.line)}</small></button>`,
    )
    .join("");
  shelf.scrollTo(0, 0);
  for (const [i, x] of room.looks.entries()) {
    const src = await lookPic(outfit.who, x.list).catch(() => null);
    if (!alive()) return;
    if (!src) continue;
    const pic = Object.assign(new Image(), { className: "doll", alt: "", draggable: false, src });
    await pic.decode().catch(() => {});
    if (!alive()) return;
    shelf.children[i].firstChild.replaceChildren(pic);
    await breath();
    if (!alive()) return;
  }
}
// The three tips. While one after the other is put on, they stay where they are. New ones come when all are on, when what they go with is gone, or when asked for.
function fillTips(keep) {
  const old = room.tips,
    on = x => wears(x.kind)?.art === x.art,
    stay = keep && old && outfit.worn.some(x => x.art === old.focus.art) && !old.tips.every(on);
  if (!stay) {
    const ask = { ...outfit, list: outfit.worn, picked: room.picked };
    room.tips = tipsFor({ ...ask, past: room.shown });
    room.shown.push(...room.tips.tips.map(x => x.art));
    if (room.shown.length > 45) room.shown = room.shown.slice(-9); // then the first ones come back
    $("shelf").innerHTML =
      room.tips.tips.map((x, i) => piece(x.kind, x.art, look(x.art)[1], i, reason(x.reason, x.art))).join("") +
      `<div id="ideas"><button type="button" class="pill" id="finish">${t("Finish the look")}</button><button type="button" class="link" id="others">${t("Other ideas")}</button></div>`;
    $("shelf").scrollTo(0, 0);
    if (!navigator.connection?.saveData) for (const x of room.tips.tips) fetchFor(x.kind, x.art);
  }
  $("finish").hidden = !missing(outfit.worn, outfit.items).length;
}
// What the outfit lacks for the weather, or what is too much. Only a note.
function weatherNote() {
  const names = list => list.map(x => t(x)).join(L === "fa" ? "، " : ", "),
    gone = missing(outfit.worn, outfit.items),
    much = tooWarm(outfit.worn, outfit.items, outfit.hours);
  return gone.length
    ? t("Still missing: {0}", names(gone.map(k => MORE[k])))
    : much.length
      ? t("Might be too warm: {0}", names(much.map(x => x.name)))
      : "";
}
// The line above the clothes: what is picked up, or what to do.
function sayPicked() {
  const x = room.picked && wears(room.picked);
  const match = room.kind === MATCH && room.tips,
    with_ = match && outfit.worn.find(y => y.art === match.focus.art),
    note = match && weatherNote(),
    you = room.kind === YOU && !x,
    look = you && room.looks?.find(isOn);
  $("tip").innerHTML =
    x && !(with_ && x.art === with_.art)
      ? esc(t(x.name))
      : with_
        ? `<b>${esc(t("Goes well with your {0}", L === "fa" || own(with_.art) ? t(with_.name) : with_.name.toLowerCase()))}</b>${note && `<span>${esc(note)}</span>`}`
        : you
          ? `<b>${esc(look ? look.name : t("Looks for this weather"))}</b><span>${esc(look ? look.line : t("Tap one to put it all on."))}</span>`
          : t("Drag clothes onto your character, or tap them.");
  $("tip").classList.toggle("picked", !!x && !with_);
  $("off").hidden = !x;
  $("undo").disabled = !room.past.length;
  $("fresh").hidden = !you;
  $("undress").hidden = !!x || you || !S.mine[lookKey(outfit.who, room.weather)];
  for (const b of $("worn").querySelectorAll("[data-kind]")) {
    b.setAttribute("aria-pressed", b.dataset.kind === room.picked);
    b.removeAttribute("aria-haspopup");
  }
  mark();
}
function pick(kind, show = true) {
  room.picked = kind;
  if ([YOU, MATCH].includes(room.kind)) {
    if (kind) {
      room.kind = MATCH; // what goes with this piece
      fillCloset();
    } else sayPicked();
  } else if (kind && show && room.kind !== shelfOf(kind)) {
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
// What would hide a piece: with "all" everything over it, else only what is closed in front.
const over_ = { sweater: ["outer"], top: ["outer", "sweater"] };
const inSight = (kind, list, all) =>
  list.filter(x => !over_[SLOT[kind]]?.includes(SLOT[x.key]) || !(all || CLOSED.includes(dollOf(x.art)?.shape)));
// One's own piece should be seen: what is closed over it comes off. It can go on again afterwards.
const withOn = (kind, art) => putOn(outfit.who, canWear(art) ? inSight(kind, outfit.worn) : outfit.worn, kind, art);
function wear(kind, art) {
  const list = withOn(kind, art);
  room.picked = null;
  tell(t("{0} is on.", t(thing(kind, art).name)));
  return change(list);
}
// A whole look at once. One "Undo" takes it off again, and so does another tap.
function wearLook(x) {
  if (isOn(x)) return room.past.length ? goBack() : undefined;
  room.picked = null;
  tell(t("{0}: it's on.", x.name));
  return change(topDown([...x.list]));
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
// "look": a whole look instead of one piece.
function carry(e, kind, art, on, from, tap, look = null) {
  if (e.button > 0) return; // -1 while moving
  if (carried) giveUp();
  const mouse = e.pointerType === "mouse";
  carried = {
    id: e.pointerId,
    kind,
    art,
    look,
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
  if (look) fetchLook(look);
  else if (!on) fetchFor(kind, art);
}
// Its pictures come before they are needed.
const fetchFor = (kind, art) => layersOf(outfit.who, withOn(kind, art)).catch(() => {});
const fetchLook = x => layersOf(outfit.who, x.list).catch(() => {});
function measure() {
  carried.figure = $("figure").getBoundingClientRect();
  carried.closet = $("closet").getBoundingClientRect();
}
function lift() {
  const c = carried,
    g = $("ghost"),
    r = (c.from?.querySelector("img") ?? c.from)?.getBoundingClientRect();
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
          translate: `${r.left + r.width / 2 - c.x}px ${r.top + r.height / 2 - c.y}px`,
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
  } else if (!c.on) tryOn(c.look?.list ?? withOn(c.kind, c.art));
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
  const done = c.on ? !c.over && canGo(c.kind) : c.over && (c.look ? !isOn(c.look) : wears(c.kind)?.art !== c.art);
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
  await (c.look ? wearLook(c.look) : wear(c.kind, c.art));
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
const putOrShed = ({ kind, art }) => (wears(kind)?.art === art ? shed(kind) : wear(kind, art));
const lookAt = e => {
  const b = e.target.closest("[data-look]");
  return b && [b, room.looks[b.dataset.look]];
};
$("shelf").onpointerdown = e => {
  const [l, x] = lookAt(e) ?? [];
  if (x) return carry(e, "", x.list[0].art, false, l, () => wearLook(x), x);
  const b = e.target.closest("[data-art]");
  if (b) carry(e, b.dataset.kind, b.dataset.art, false, b, () => putOrShed(b.dataset));
};
$("shelf").onpointerover = e => {
  if (e.pointerType !== "mouse" || carried) return;
  const x = lookAt(e)?.[1],
    b = e.target.closest("[data-art]");
  if (x) fetchLook(x);
  if (b) fetchFor(b.dataset.kind, b.dataset.art);
};
$("shelf").onclick = e => {
  if (e.target.id === "finish") return finishLook();
  if (e.target.closest("#addhere")) return addOwn(room.kind);
  if (e.target.id === "others") {
    fillCloset();
    return $("others").focus({ preventScroll: true });
  }
  const x = lookAt(e)?.[1],
    b = e.target.closest("[data-art]");
  if ((!x && !b) || isSpent()) return;
  if (x) wearLook(x);
  else putOrShed(b.dataset);
};
$("fresh").onclick = () => fillLooks(true);
// All that is missing at once. One "Undo" takes it back.
function finishLook() {
  const list = finish(outfit.who, outfit.worn, outfit.items, outfit.weather);
  room.picked = null;
  tell(t("That's everything for this weather."));
  $("roomtitle").focus({ preventScroll: true });
  return change(list);
}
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
$("undo").onclick = goBack;
function goBack() {
  if (!room.past.length) return;
  const text = room.past.pop();
  room.picked = null;
  change(text ? topDown(text.split("|").map(x => thing(...x.split(":")))) : null, true);
}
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
