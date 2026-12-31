// THE DRESSING ROOM. The clothes lie beside the character. Drag one onto it, or tap it, and it is on. A piece on the character is picked up with a tap and then dragged away, or pulled off upwards or downwards at once.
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
  letGo();
  room = null;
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
  outfit.worn = list ?? own; // the next change starts from here, also when it comes before this one is drawn
  take({ [key]: next });
  if (!wears(room.picked)) room.picked = null;
  sayPicked();
  const n = ++changes;
  await tryOn(outfit.worn);
  if (n !== changes || !room) return;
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
  if (left.length === outfit.worn.length) toast("Something has to be there, so they put on their own.");
  return change(left);
}

// TRYING ON: the outfit from the front, laid over the character until the finished one is there.
let trying = 0;
async function tryOn(list) {
  const n = ++trying,
    layers = await layersOf(outfit.who, list).catch(() => null);
  if (n !== trying || !room || !layers) return;
  const c = dressedFront(layers),
    to = $("try");
  to.width = c.width;
  to.height = c.height;
  to.getContext("2d").drawImage(c, 0, 0);
  if (side % TURN) await faceFront();
  if (n !== trying || !room) return;
  to.hidden = false;
  $("figure").classList.add("tried");
  unmark();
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

// WHICH PIECE IS THERE? Looks through the layers from the outside inwards, at the side that is in front.
const probe = sheetOf(1, 1).getContext("2d", { willReadFrequently: true });
const sideNow = () => ((Math.round(side / 30) % NEAR) + NEAR) % NEAR;
function pieceAt(cx, cy) {
  if (!figureLayers) return null;
  const r = $("front").getBoundingClientRect(),
    X = ((cx - r.left) / r.width) * SPAN + (HIGH - SPAN) / 2,
    Y = ((cy - r.top) / r.height) * HIGH,
    i = sideNow();
  const full = (l, x, y) => {
    const [x0, y0, x1, y1] = l.box;
    if (x < x0 || x >= x1 || y < y0 || y >= y1) return false;
    const w = l.pic.naturalWidth / 6,
      h = l.pic.naturalHeight / 2;
    probe.clearRect(0, 0, 1, 1);
    probe.drawImage(
      l.pic,
      (i % 6) * w + ((x - x0) / (x1 - x0)) * w,
      Math.floor(i / 6) * h + ((y - y0) / (y1 - y0)) * h,
      1,
      1,
      0,
      0,
      1,
      1,
    );
    return probe.getImageData(0, 0, 1, 1).data[3] > 70;
  };
  // A finger is wide: a little beside it counts too.
  for (const far of [0, 9, 18])
    for (let a = 0; a < (far ? 8 : 1); a++) {
      const x = X + far * Math.cos(a * 0.785),
        y = Y + far * Math.sin(a * 0.785),
        l = figureLayers.findLast(l => full(l, x, y));
      if (l?.key) return l.key;
    }
  return null;
}
// The piece that is picked up gets a bright edge, where it can be seen.
function unmark() {
  $("mark").hidden = true;
}
function mark() {
  const at = $("mark");
  if (!room?.picked || !figureLayers || side % 30 || !$("try").hidden) return unmark();
  const i = sideNow(),
    seen = sheetOf(SPAN, HIGH),
    g = seen.getContext("2d");
  let there = false;
  for (const l of figureLayers) {
    const mine = l.key === room.picked;
    if (!mine && !there) continue;
    g.globalCompositeOperation = mine ? "source-over" : "destination-out";
    lay(g, l.pic, l.box, i, 1);
    there ||= mine;
  }
  if (!there) return unmark();
  at.width = SPAN;
  at.height = HIGH;
  const o = at.getContext("2d");
  for (let a = 0; a < 16; a++) o.drawImage(seen, 2.8 * Math.cos((a * Math.PI) / 8), 2.8 * Math.sin((a * Math.PI) / 8));
  o.globalCompositeOperation = "source-in";
  o.fillStyle = "#fff";
  o.fillRect(0, 0, SPAN, HIGH);
  o.globalCompositeOperation = "destination-out";
  o.drawImage(seen, 0, 0);
  at.hidden = false;
}

// CARRYING. One piece at a time, from the shelf (on: false) or from the character (on: true).
let carried = null,
  quiet_ = 0; // until when a click is only the end of a drag
function carry(e, kind, art, on, from) {
  if (carried || e.button > 0) return; // -1 while moving
  carried = {
    id: e.pointerId,
    kind,
    art,
    on,
    from,
    x: e.clientX,
    y: e.clientY,
    touch: e.pointerType !== "mouse",
    go: false,
    over: null,
  };
  // On the shelf a finger also scrolls. Holding still for a moment picks the piece up in any direction.
  if (carried.touch && !on) carried.hold = setTimeout(() => carried && !carried.go && lift(), 260);
  if (!on) layersOf(outfit.who, putOn(outfit.who, outfit.worn, kind, art)).catch(() => {});
}
function lift() {
  const c = carried,
    g = $("ghost");
  c.go = true;
  clearTimeout(c.hold);
  g.innerHTML = thumb(c.art).replace('loading="lazy" ', "");
  g.hidden = false;
  document.body.classList.add("carrying");
  $("home").classList.toggle("taking", c.on);
  c.from?.classList.add("gone");
  if (c.on) {
    room.picked = c.kind;
    sayPicked();
    c.over = true;
  }
  follow(c.x, c.y);
}
// Over the character counts from its hair to its shoes, with some room at the sides.
function above(x, y) {
  const r = $("figure").getBoundingClientRect(),
    more = carried.on ? 6 : 34;
  return x > r.left - more && x < r.right + more && y > r.top - 20 && y < r.bottom + 24;
}
function follow(x, y) {
  const c = carried;
  c.x = x;
  c.y = y;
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
  c.from?.classList.remove("gone");
  document.body.classList.remove("carrying");
  $("home").classList.remove("taking", "leaving");
  $("figure").classList.remove("ready");
  $("ghost").classList.remove("on");
  $("ghost").hidden = true;
  return c;
}
async function drop() {
  const c = letGo();
  if (!c?.go) return;
  quiet_ = performance.now() + 350;
  const done = c.on ? !c.over && canGo(c.kind) : c.over && wears(c.kind)?.art !== c.art;
  if (!done) {
    tryEnd();
    if (c.on && !c.over)
      shed(c.kind); // says why it stays
    else flyBack(c);
    return mark();
  }
  $("figure").classList.remove("settle");
  void $("figure").offsetWidth;
  $("figure").classList.add("settle");
  await (c.on ? shed(c.kind) : wear(c.kind, c.art));
}
// What was let go beside the character goes back to where it came from.
function flyBack(c) {
  const r = c.from?.getBoundingClientRect(),
    g = $("ghost");
  if (!r || calm.matches) return;
  g.hidden = false;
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
  a.onfinish = a.oncancel = () => {
    if (!carried) g.hidden = true;
  };
}
addEventListener("pointermove", e => {
  const c = carried;
  if (!c || e.pointerId !== c.id) return;
  if (c.go) return follow(e.clientX, e.clientY);
  const dx = Math.abs(e.clientX - c.x),
    dy = Math.abs(e.clientY - c.y);
  if (!c.touch || c.on) {
    if (Math.hypot(dx, dy) > 6) (lift(), follow(e.clientX, e.clientY));
    return;
  }
  const down = getComputedStyle($("shelf")).overflowY === "auto"; // the shelf scrolls up and down, so sideways is out
  if (Math.hypot(dx, dy) > 9) {
    if (down ? dx > dy : dy > dx) (lift(), follow(e.clientX, e.clientY));
    else letGo();
  }
});
addEventListener("pointerup", e => carried && e.pointerId === carried.id && drop());
addEventListener("pointercancel", e => {
  if (!carried || e.pointerId !== carried.id) return;
  if (carried.go) carried.over = carried.on;
  drop();
});
addEventListener("touchmove", e => carried?.go && e.cancelable && e.preventDefault(), { passive: false });
for (const id of ["shelf", "worn", "figure"]) $(id).addEventListener("contextmenu", e => room && e.preventDefault());

$("shelf").onpointerdown = e => {
  const b = e.target.closest("[data-art]");
  if (b) carry(e, room.kind, b.dataset.art, false, b);
};
// A tap puts it on, or takes off what is on already.
$("shelf").onclick = e => {
  const b = e.target.closest("[data-art]");
  if (!b || performance.now() < quiet_) return;
  if (wears(room.kind)?.art === b.dataset.art) shed(room.kind);
  else wear(room.kind, b.dataset.art);
};
$("worn").onpointerdown = e => {
  const b = room && e.target.closest("[data-kind]");
  if (b) carry(e, b.dataset.kind, wears(b.dataset.kind).art, true, b);
};
$("worn").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (!b || !outfit || performance.now() < quiet_) return;
  const kind = b.dataset.kind || null;
  if (!room) return enterRoom(kind, kind);
  pick(room.picked === kind ? null : kind);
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
  if (carried?.go) {
    carried.over = carried.on;
    drop();
  } else if (room.picked) pick(null);
  else leaveRoom();
});
