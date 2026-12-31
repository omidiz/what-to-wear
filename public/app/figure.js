// THE CHARACTER, dressed for the view. "show" is what this device shows: the character or the clothes on the rail. The characters have no modest clothes yet.
const person = () =>
  !modest() && read("show", "") !== "clothes" && Object.hasOwn(PEOPLE, S.mine.character ?? "")
    ? S.mine.character
    : null;
// It stands in the middle, with what it wears around it. Its front is a picture; as soon as it turns, spinner in doll.js takes over.
let room = null, // the dressing room, see dress.js
  figureLayers = null, // what the character on the screen is made of, when it was dressed here
  side = 0,
  seen = "",
  held = null,
  outfit = null,
  moving_ = 0,
  speed = 0;
const TURN = 360,
  calm = matchMedia("(prefers-reduced-motion:reduce)"),
  figureOf = {
    made: [
      SPAN / HIGH,
      who => {
        const [a, , b] = BOXES[who].base,
          m = (HIGH - SPAN) / 2;
        return [(a - m) / SPAN, (b - m) / SPAN];
      },
    ],
  };
const thumb = art =>
  `<img class="thumb${CLOTHES_OF[art] ? "" : " hung"}" src="${CLOTHES_OF[art] ? `/people/clothes/${art}.webp?1` : NAMES[art] ? `/clothes/small/${art}.webp?1` : `/api/clothes/${art}`}" alt="" draggable="false" decoding="async">`;
function stand(who, v) {
  const worn = room && (madeLook(who, room.weather) ?? ownLook(who, room.weather));
  const o = room
      ? { weather: room.weather, worn, more: [], made: true }
      : v
        ? outfitOf(who, v.items, v.hours)
        : { weather: "cool", worn: [], more: [] },
    id = who + "-" + o.weather,
    W = document.documentElement.clientWidth,
    wide = W >= 900,
    comma = L === "fa" ? "، " : ", ";
  outfit = v
    ? {
        who,
        weather: o.weather,
        worn: madeLook(who, o.weather) ?? ownLook(who, o.weather),
        made: o.made,
        items: v.items,
        hours: v.hours,
      }
    : null;
  const [from, to] = o.made ? figureOf.made[1](who) : (PLACES[id] ?? [0, 1]),
    k = o.made ? SPAN / HIGH : o.weather === "rain" ? 0.7 : 0.606,
    half = Math.max(0.5 - from, to - 0.5) + 0.01;
  const tile = x =>
      `<li><button type="button" class="wear" data-kind="${x.key}" aria-haspopup="dialog">${thumb(x.art)}<span><b><bdi>${esc(t(x.name))}</bdi></b>${x.time ? `<small>${x.time}</small>` : ""}</span></button></li>`,
    n = o.worn.length + (room ? 0 : 1);
  $("worn").innerHTML = room
    ? o.worn.map(tile).join("")
    : v
      ? o.worn.map(tile).join("") +
        `<li><button type="button" class="wear" data-kind="" aria-haspopup="dialog"><i class="thumb plus" aria-hidden="true"></i><span><b>${t("Add")}</b></span></button></li>`
      : "";
  $("person").style.setProperty("--rows", Math.ceil(n / 2));
  $("more").innerHTML = o.more.length
    ? `${t("Don't forget:")} ` +
      o.more
        .map(x => `<b>${t(x.name)}</b>${x.time ? ` <span>(${x.time[0].toLowerCase() + x.time.slice(1)})</span>` : ""}`)
        .join(comma)
    : "";
  $("more").hidden = !o.more.length;
  $("drag").hidden = read("turned", false);
  const free =
      innerHeight -
      $("times").offsetHeight -
      (wide ? $("now").offsetTop + 6 : $("stage").offsetTop + $("under").offsetHeight) -
      12,
    most = room
      ? Math.min(860, ($("stage").clientWidth - 2 * 90) / (2 * half * k))
      : wide
        ? 860
        : Math.min(640, (W - 2 * 92) / (2 * half * k)),
    h = Math.round(
      room
        ? Math.max(180, Math.min($("stage").clientHeight - 12, most))
        : Math.min(Math.max(free, wide ? 420 : 330), most),
    ),
    full = h * k,
    box = $("home").style;
  box.setProperty("--h", h + "px");
  box.setProperty("--full", full.toFixed(1) + "px");
  box.setProperty("--w", (2 * half * full).toFixed(1) + "px");
  box.setProperty("--x", ((half - 0.5) * full).toFixed(1) + "px");
  box.setProperty("--foot", $("times").offsetHeight + "px");
  box.setProperty("--below", wide ? $("under").offsetHeight + "px" : "0px");
  $("figure").setAttribute("aria-valuetext", [...o.worn, ...o.more].map(x => t(x.name)).join(comma));
  const key = id + (o.made ? "=" + (S.mine[lookKey(who, o.weather)] || "own") : "");
  if (seen === key) return turnTo(side);
  const same = seen.startsWith(id);
  seen = key;
  if (!same) side = 0;
  still();
  spinner.clear();
  if (!room || $("try").hidden) figureLayers = null; // while it is tried on, those layers are the right ones
  turnTo(side);
  const alive = () => seen === key;
  (o.made ? showMade(who, outfit.worn, alive, same) : showOwn(who, o.weather, alive)).catch(() => {
    if (alive()) {
      seen = "";
      $("front").style.opacity = "";
    }
  });
}
const idle = () =>
  new Promise(ok => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 700 }) : setTimeout(ok, 60)));
// Packed beside the page, so that nothing stands still meanwhile.
const pictureOf = c =>
  new Promise((ok, no) =>
    c.toBlob(
      b => {
        if (!b) return no();
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.onerror = no;
        r.readAsDataURL(b);
      },
      "image/webp",
      0.95,
    ),
  );
const front = (src, come) =>
  new Promise((ok, no) => {
    const f = $("front");
    f.onload = ok;
    f.onerror = no;
    f.src = src;
    f.style.opacity = "";
    if (come) {
      f.classList.remove("come");
      void f.offsetWidth;
      f.classList.add("come");
    }
  });
// Its own outfit: the front, then the other sides, and how far each point stands out.
async function showOwn(who, weather, alive) {
  await front(personPic(who, weather), true);
  if (!alive() || (navigator.connection?.saveData && !held)) {
    wanted = () => ownSides(who, weather, alive);
    return;
  }
  await ownSides(who, weather, alive);
}
let wanted = null,
  aim = 0;
async function ownSides(who, weather, alive) {
  wanted = null;
  await idle();
  const first = $("front"),
    [turn, deep] = await Promise.all([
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
  if (!alive()) return;
  await spinner.load(pics, deeps, AWAY[who], alive);
  if (alive()) turnTo(side);
}
// An outfit put together here: colored and laid over each other on this device.
async function showMade(who, worn, alive, same) {
  if (same && !room) $("front").style.opacity = 0.55;
  const layers = await layersOf(who, worn);
  if (!alive()) return;
  const c = dressedFront(layers);
  const src = await pictureOf(c);
  if (!alive()) return;
  await front(src, !same);
  if (!alive()) return;
  figureLayers = layers;
  if (room) {
    if (!carried?.go) tryEnd(); // or the next piece is being tried on already
    mark();
  }
  await idle();
  const all = await dressedSides(layers, (navigator.deviceMemory ?? 8) < 4 ? 560 : 726, alive);
  if (!all || !alive()) return;
  await spinner.load(...all, AWAY[who], alive);
  if (alive()) turnTo(side);
}
// side: degrees, 0 is the front. The front has a sharper picture of its own.
function turnTo(at) {
  side = at;
  const a = ((at % TURN) + TURN) % TURN,
    on = spinner.ready > 0 && a > 0.01;
  if (on) spinner.show(a / TURN);
  $("sides").hidden = !on;
  $("front").style.visibility = on ? "hidden" : "";
  $("figure").setAttribute("aria-valuenow", Math.round(a) % TURN);
  if (room && !carried?.go) mark();
}
function still() {
  cancelAnimationFrame(moving_);
  moving_ = 0;
  speed = 0;
}
// Every frame of the screen shows one step: while dragging it follows the finger, then it runs out and comes to rest on a picture.
function run(step) {
  cancelAnimationFrame(moving_);
  let last = performance.now();
  const go = now => {
    const ms = Math.min(48, Math.max(1, now - last));
    last = now;
    moving_ = step(ms) ? requestAnimationFrame(go) : 0;
  };
  moving_ = requestAnimationFrame(go);
}
function settle() {
  const T = 340,
    near = x => Math.round(x / 30) * 30;
  if (calm.matches) return turnTo(near(side));
  const end = (aim = near(side + speed * T));
  let left = end - side;
  run(ms => {
    left *= Math.exp((-ms / T) * (Math.abs(left) < 6 ? 3 : 1));
    if (Math.abs(left) < 0.12) {
      turnTo(end);
      return false;
    }
    turnTo(end - left);
    return true;
  });
}
function turned() {
  if (!read("turned", false)) {
    save("turned", true);
    $("drag").style.visibility = "hidden";
  }
}
{
  const f = $("figure");
  f.onpointerdown = e => {
    if (e.button) return;
    still();
    const px = Math.max(110, f.offsetWidth);
    held = {
      x: e.clientX,
      y: e.clientY,
      at: e.timeStamp,
      from: side,
      to: side,
      k: 150 / px,
      past: [[e.timeStamp, side]],
    };
    // In the dressing room a mouse takes the piece it is on, and turns the character beside the clothes. A finger takes the piece that is picked up, or any other one when it is pulled up or down.
    const kind = room && pieceAt(e.clientX, e.clientY),
      x = kind && wears(kind);
    held.piece = x ? kind : null;
    if (x && (e.pointerType === "mouse" || kind === room.picked)) {
      held = null;
      turnTo(Math.round(side / 30) * 30);
      return carry(e, kind, x.art, true, null, () => pick(room.picked === kind ? null : kind));
    }
    f.setPointerCapture(e.pointerId);
    wanted?.();
  };
  f.onpointermove = e => {
    if (!held) return hover(e);
    if (held.piece && !held.turning) {
      const dx = Math.abs(e.clientX - held.x),
        dy = Math.abs(e.clientY - held.y);
      if (Math.hypot(dx, dy) < 8) return;
      if (dy > dx * 1.3) {
        const kind = held.piece;
        held = null;
        turnTo(Math.round(side / 30) * 30);
        carry(e, kind, wears(kind).art, true, null);
        return;
      }
      held.turning = true;
    }
    held.to = held.from - (e.clientX - held.x) * held.k;
    held.past.push([e.timeStamp, held.to]);
    if (held.past.length > 6) held.past.shift();
    if (Math.abs(held.to - held.from) > 3) turned();
    if (!moving_)
      run(() => {
        if (!held) return false;
        turnTo(held.to);
        return true;
      });
  };
  f.onpointerleave = () => {
    if (!under) return;
    under = null;
    mark();
  };
  // In the dressing room the space around the character turns it too.
  $("stage").addEventListener(
    "pointerdown",
    e => room && !e.target.closest("#figure, button, a") && f.onpointerdown(e),
  );
  f.onpointerup = f.onpointercancel = e => {
    if (!held) return;
    const [[t0, a]] = held.past,
      ms = e.timeStamp - t0;
    speed = ms > 0 && ms < 160 ? Math.max(-1.4, Math.min(1.4, (held.to - a) / ms)) : 0;
    const tap =
      e.type === "pointerup" && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 7 && e.timeStamp - held.at < 600;
    side = held.to;
    held = null;
    settle();
    if (tap) tapped(e.clientX, e.clientY);
  };
  f.onkeydown = e => {
    const d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    wanted?.();
    const end = (aim = (moving_ ? aim : Math.round(side / 30) * 30) + d * 30);
    if (calm.matches || !spinner.ready) turnTo(end);
    else {
      let left = end - side;
      run(ms => {
        left *= Math.exp(-ms / 70);
        if (Math.abs(left) < 0.2) {
          turnTo(end);
          return false;
        }
        turnTo(end - left);
        return true;
      });
    }
    turned();
  };
}
// A tap on the character picks up what it wears there. Outside the dressing room it opens it.
function tapped(x, y) {
  if (!room) return enterRoom();
  const kind = pieceAt(x, y);
  pick(kind === room.picked ? null : kind);
}
// Choosing a character: once at the start, and again from the outfit.
function askWho() {
  $("people").innerHTML = Object.keys(PEOPLE)
    .map(
      (id, i) =>
        `<button type="button" data-who="${id}" aria-pressed="${S.mine.character === id}" aria-label="${t("Character {0}", D(i + 1))}" style="--i:${i}"><img src="/people/small/${id}.webp?1" alt="" width="242" height="400" draggable="false" decoding="async"></button>`,
    )
    .join("");
  go("cast");
}
$("people").onclick = e => {
  const b = e.target.closest("[data-who]");
  if (!b) return;
  save("show", "character");
  take({ character: b.dataset.who });
  next();
};
$("noone").onclick = () => {
  take({ character: "none" });
  next();
};
$("other").onclick = askWho;
$("show").onclick = () => {
  if (person()) save("show", "clothes");
  else {
    save("show", "character");
    if (!person()) return askWho();
  }
  draw();
  $("show").focus({ preventScroll: true });
};
