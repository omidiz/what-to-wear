// EXPLORE: the looks that others posted, one look from all sides, and the page of a person. The server keeps only what a look is made of (src/social.js), it is drawn here.
const tabs = name => {
  $("tabs").hidden = !["home", "explore"].includes(name);
  document.body.classList.toggle("tabbed", !$("tabs").hidden);
  for (const [tab, is] of [
    ["tab1", "home"],
    ["tab2", "explore"],
  ])
    name === is ? $(tab).setAttribute("aria-current", "page") : $(tab).removeAttribute("aria-current");
};
const shutAll = () => {
  linked = false;
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
};
const barHeight = () =>
  $("tabs").hidden || getComputedStyle($("tabs")).position !== "fixed" ? 0 : $("tabs").offsetHeight;
$("tab1").onclick = () => {
  if (!$("home").hidden) return scrollTo(0, 0);
  if (history.state?.explore) history.back();
  else go("home");
};
$("tab2").onclick = () => {
  if (!$("explore").hidden) return scrollTo(0, 0);
  history.pushState({ explore: true }, "");
  openExplore();
};
// "Back" on a phone leads from Explore to today.
addEventListener("popstate", () => {
  if ($("explore").hidden) return;
  shutAll();
  go("home");
});

// READING A LOOK. What someone's own clothes are called here; the names people gave them stay private.
const OWN_NAMES = {
  tee: "Own T-shirt",
  longtee: "Own long-sleeve top",
  sweater: "Own sweater",
  jacket: "Own jacket",
  coat: "Own coat",
  raincoat: "Own raincoat",
};
// The clothes as they are to be seen here. A photo that is hidden, or gone, becomes a similar piece. "plain": always, for putting them on someone else.
function wornIn(x, plain) {
  if (!Object.hasOwn(PEOPLE, x.who)) return null; // a character this version does not know yet
  const list = [];
  for (const part of x.worn.split("|")) {
    const [kind, art] = part.split(":");
    if (!Object.hasOwn(SLOT, kind)) continue;
    if (!art.startsWith("own-")) {
      if (Object.hasOwn(NAMES, art)) list.push(thing(kind, art));
      continue;
    }
    const c = x.cloth?.[art],
      my = x.mine && S.clothes.some(y => y.id === art);
    if (my && (!plain || canWear(art))) list.push(thing(kind, art));
    else if (c?.seen && !plain) {
      guests.set(art, { id: art, kind, color: c.color, pattern: c.pattern, name: OWN_NAMES[kind], guest: true });
      list.push(thing(kind, art));
    } else list.push(thing(kind, similar(kind, c)));
  }
  return topDown(decent(x.who, list));
}
const isPhoto = (x, art) => art.startsWith("own-") && !!x.cloth?.[art]; // it comes from the server
const clothFrom = async (x, art, part) => {
  const r = await fetch(`/api/looks/${x.id}/${art}/${part}`, { signal: within(20000) });
  if (!r.ok) throw Error(r.status);
  const i = await createImageBitmap(await r.blob()),
    pic = picture(i.width, i.height);
  pic.getContext("2d").drawImage(i, 0, 0);
  i.close?.();
  return { pic, box: JSON.parse(r.headers.get("x-box")) };
};
// One pose of a finished piece, small.
const smallOf = ({ pic, box }, pose) => {
  const w = pic.width / 6,
    h = pic.height / 2,
    i = POSES[pose],
    c = picture(Math.round((box[2] - box[0]) * HALF), Math.round((box[3] - box[1]) * HALF)),
    g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(pic, (i % 6) * w, Math.floor(i / 6) * h, w, h, 0, 0, c.width, c.height);
  return c;
};
async function smallPicOf(x) {
  const list = wornIn(x),
    cloth = {};
  if (!list) return null;
  await Promise.all(
    list
      .filter(y => y.art.startsWith("own-"))
      .map(async ({ art }) => {
        if (isPhoto(x, art)) cloth[art] = await clothFrom(x, art, "small").catch(() => null);
        if (cloth[art] || guests.has(art)) return;
        const made = await wornOn(art, x.who); // an older look of one's own
        await made.rest;
        cloth[art] = { pic: smallOf(made, x.pose), box: made.box };
      }),
  );
  return smallLook(x.who, list, x.pose, cloth, x.weather);
}

// THE GRID. A card is drawn when it comes near, a few at a time, and gives its memory back when it is far away.
const cards = new Map(); // the look of each card
let drawing = 0;
const waiting = [];
const nextCard = () => {
  while (drawing < 3 && waiting.length) {
    const el = waiting.shift(),
      x = cards.get(el);
    if (!x || !el.isConnected || !el.near) continue;
    drawing++;
    smallPicOf(x)
      .then(c => {
        if (!c || !el.near) return;
        c.className = "small";
        el.querySelector("canvas")?.remove();
        el.querySelector(".plate").append(c);
      })
      .catch(() => {})
      .finally(() => {
        drawing--;
        nextCard();
      });
  }
};
const sight = new IntersectionObserver(
  list => {
    for (const { target: el, isIntersecting } of list) {
      el.near = isIntersecting;
      if (isIntersecting) {
        if (!el.querySelector("canvas")) waiting.push(el);
      } else {
        const c = el.querySelector("canvas");
        if (c) {
          c.width = 0;
          c.remove();
        }
      }
    }
    nextCard();
  },
  { rootMargin: "500px 0px" },
);
const likesOf = n => (n ? t(n === 1 ? "{0} like" : "{0} likes", D(n)) : "");
const cardOf = (x, open, note = likesOf(x.likes)) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "lookcard";
  if (x.id) el.dataset.look = x.id;
  el.innerHTML = `<span class="plate">${sceneOf(x.sky)}</span><b><bdi>${esc(x.by ?? x.name)}</bdi></b><small>${esc(note)}</small>`;
  el.onclick = () => open(x);
  cards.set(el, x);
  sight.observe(el);
  return el;
};
const emptyGrid = box => {
  for (const el of box.children) {
    sight.unobserve(el);
    cards.delete(el);
  }
  box.replaceChildren();
};

// THE SCREEN.
const sift = { weather: "", occasion: "any", of: "", theme: "" }; // "of": whose looks, "following", "city" or everyone's
let feed = [],
  nextLooks = null,
  shownFor = null, // the choice that the looks on the screen belong to
  nearby = null, // what the server showed for a city: the "city", its "land" (too few people in the city), or "none"
  asks = 0;
const WEATHER_NAMES = { cold: "Cold", cool: "Cool", mild: "Mild", hot: "Hot", rain: "Rainy" };
function openExplore() {
  go("explore");
  drawExplore();
  fetchLooks();
}
function drawExplore() {
  const opt = (v, text, is) => `<option value="${v}"${v === is ? " selected" : ""}>${t(text)}</option>`;
  $("siftweather").innerHTML =
    opt("", "Any weather", sift.weather) +
    Object.entries(WEATHER_NAMES)
      .map(([k, v]) => opt(k, v, sift.weather))
      .join("");
  $("siftoccasion").innerHTML =
    opt("any", "Any occasion", sift.occasion) +
    Object.entries(OCCASION)
      .map(([k, v]) => opt(k, v, sift.occasion))
      .join("");
  $("sifted").hidden = $("mypage").hidden = !S.person;
  if ((!S.person && sift.of === "following") || (!S.city && sift.of === "city")) sift.of = "";
  drawOf();
  nameCity(drawOf);
  $("keptones").hidden = !S.user;
  const day = themeOf(dayOf(new Date()));
  if (sift.theme) sift.theme = day;
  $("dailyname").innerHTML = `${t("Today's theme:")} <b>${t(DAILY[day].text)}</b>`;
  drawDaily();
  emptyGrid($("looks"));
  $("looks").append(...feed.map(x => cardOf(x, openLook)));
  drawIdeas();
}
async function fetchLooks(more) {
  const n = ++asks,
    q = new URLSearchParams();
  if (sift.weather) q.set("weather", sift.weather);
  if (sift.occasion !== "any") q.set("occasion", sift.occasion);
  if (sift.of) q.set("of", sift.of);
  if (sift.of === "city") q.set("city", S.city.id);
  if (sift.theme) q.set("theme", sift.theme);
  const asked = String(q);
  if (more && nextLooks) q.set("before", nextLooks);
  $("morelooks").disabled = true;
  if (!more) $("looks").classList.add("old");
  const r = await api("GET", "looks?" + q);
  if (n !== asks) return;
  $("morelooks").disabled = false;
  $("looks").classList.remove("old");
  if (r.data.error === "city") {
    // it is not in the list any more
    sift.of = "";
    loseCity();
    drawOf();
    fetchLooks();
    return pickCity();
  }
  if (!r.ok) {
    $("nolooks").textContent = t(
      r.status === 0 ? "You're offline. Try again in a bit." : "Something broke on our side. Try again.",
    );
    $("nolooks").hidden = false;
    if (asked === shownFor) return;
    // what is there belongs to another choice
    shownFor = nextLooks = null;
    feed = [];
    emptyGrid($("looks"));
    $("morelooks").hidden = true;
    return drawIdeas();
  }
  shownFor = asked;
  if (more && r.data.near !== nearby) return fetchLooks(); // someone came or went, and it is the country now, or the city
  nearby = r.data.near;
  drawOf();
  const fresh = r.data.looks.filter(x => Object.hasOwn(PEOPLE, x.who));
  feed = more ? [...feed, ...fresh.filter(x => !feed.some(y => y.id === x.id))] : fresh;
  nextLooks = r.data.next;
  if (!more) emptyGrid($("looks"));
  $("looks").append(...feed.slice(more ? $("looks").children.length : 0).map(x => cardOf(x, openLook)));
  $("morelooks").hidden = !nextLooks;
  if (nearby === "none")
    $("nolooks").textContent =
      t("Fewer than 5 people show a look in {0} today. Once there are 5, you see them here.", landName(S.city.land)) +
      (r.data.mine ? " " + t("Yours is one of them.") : "");
  else
    $("nolooks").textContent = t(
      sift.of === "following"
        ? sift.theme || sift.weather || sift.occasion !== "any"
          ? "No looks like that right now."
          : "Nobody you follow has posted today."
        : sift.theme && !sift.weather && sift.occasion === "any"
          ? "Nobody has done today's theme yet. Be the first!"
          : sift.weather || sift.occasion !== "any"
            ? "No looks like that right now."
            : "Nobody has posted today. Be the first!",
    );
  $("nolooks").hidden = feed.length > 0;
  drawIdeas();
}
$("morelooks").onclick = () => fetchLooks(true);
$("siftweather").onchange = e => {
  sift.weather = e.target.value;
  fetchLooks();
};
$("siftoccasion").onchange = e => {
  sift.occasion = e.target.value;
  fetchLooks();
};
// Whose looks, and the line that says so.
function drawOf() {
  for (const b of $("siftof").children) b.setAttribute("aria-pressed", b.dataset.of === sift.of);
  $("citychange").hidden = sift.of !== "city";
  $("exploresay").textContent =
    sift.of !== "city"
      ? t("Looks from the last 24 hours.")
      : nearby === "land" && !isLand(S.city.id)
        ? t("Fewer than 5 people show a look in {0} today, so this is all of {1}.", cityNow(), landName(S.city.land))
        : t("Looks from {0}, from the last 24 hours.", cityNow());
}
$("siftof").onclick = e => {
  const of = e.target.closest("[data-of]")?.dataset.of;
  if (of === undefined || of === sift.of) return;
  if (of === "city" && !S.city) return pickCity();
  sift.of = of;
  nearby = null;
  drawOf();
  fetchLooks();
};
$("citychange").onclick = () => pickCity();
const drawDaily = () => {
  $("dailyshow").setAttribute("aria-pressed", !!sift.theme);
  $("dailyshow").textContent = t(sift.theme ? "Show all" : "Show them");
};
$("dailyshow").onclick = () => {
  sift.theme = sift.theme ? "" : themeOf(dayOf(new Date()));
  drawDaily();
  fetchLooks();
};
$("mypage").onclick = () => S.person && openPerson(S.person.name);
function forgetLooks() {
  feed = [];
  nextLooks = null;
  asks++;
  guests.clear();
  emptyGrid($("looks"));
  nearby = shownFor = null;
  Object.assign(sift, { weather: "", occasion: "any", of: "", theme: "" });
}
// As long as few people post, the app shows some of its own ideas below, and says so.
let ideas = null;
function drawIdeas() {
  const on = feed.length < 8 && sift.of !== "following" && !sift.theme && !!outfit?.items;
  $("fromwear").hidden = !on;
  if (!on) return;
  const key = [outfit.weather, today(), set()].join();
  if (ideas?.key !== key) {
    const cast = castFor(""),
      start = new Date().getDate() * 5;
    ideas = { key, list: [] };
    for (let i = 0; ideas.list.length < 4 && i < 8; i++) {
      const who = cast[(start + i * 7) % cast.length],
        x = looksFor(
          { who, weather: outfit.weather, items: outfit.items, hours: outfit.hours },
          ideas.list.map(y => y.theme),
          ideas.list.flatMap(y => y.list.map(z => z.art)),
        )[0];
      if (x)
        ideas.list.push({
          ...x,
          who,
          worn: written(x.list),
          weather: outfit.weather,
          pose: i % 3,
          sky: { cold: "park", cool: "room", mild: "partly", hot: "beach", rain: "street" }[outfit.weather],
        });
    }
  }
  emptyGrid($("idealooks"));
  $("idealooks").append(...ideas.list.map(x => cardOf(x, tryLook, t("Try it on"))));
}
// Someone's look on one's own character. In the dressing room it can be changed, and undone.
function tryLook(x) {
  const list = wornIn(x, true),
    leave = () => {
      shutAll();
      if (history.state?.explore) history.replaceState(null, "");
    };
  if (!person()) {
    toast("Pick a character first, then try it again.");
    return;
  }
  leave();
  go("home");
  if (!outfit) return toast("Pick your place first, then try it again.");
  enterRoom();
  wearLook({
    name: t("Their look"),
    list: topDown(
      decent(
        outfit.who,
        list.map(y => thing(y.key, y.art)),
      ),
    ),
  });
}

// ONE LOOK, from all sides.
const lookTurner = spinnerOn("looksides");
let now_ = null, // the look that is open
  angle = 0,
  spin_ = 0;
const ago = at => {
  const m = Math.round((at - Date.now()) / 60000),
    f = new Intl.RelativeTimeFormat(locale(), { numeric: "auto" });
  if (m > -1) return t("just now");
  if (m > -60) return f.format(m, "minute");
  return m > -1440 ? f.format(Math.round(m / 60), "hour") : f.format(Math.round(m / 1440), "day");
};
function turnLook(to) {
  angle = to;
  const a = ((to % 360) + 360) % 360,
    on = lookTurner.ready > 0;
  if (on) lookTurner.show(a / 360);
  $("looksides").hidden = !on;
  $("lookfront").style.visibility = on ? "hidden" : "";
  $("lookfigure").setAttribute("aria-valuenow", Math.round(a) % 360);
}
// Behind an opened look a place is as large and sharp as on the first screen. The small one is there until it has come.
function placeLook() {
  if (!now_ || !isPlace(now_.sky) || !$("lookfigure").offsetHeight) return;
  let box = $("lookscene").querySelector(".place");
  if (!box) {
    box = Object.assign(document.createElement("div"), { className: "place" });
    $("lookscene").querySelector(".scene").prepend(box);
  }
  placeScene(box, now_.sky, $("lookfigure"));
}
new ResizeObserver(placeLook).observe($("lookview"));
function openLook(x) {
  now_ = x;
  const box = $("lookat"),
    list = wornIn(x),
    alive = () => now_ === x && box.open;
  if (!list) return;
  $("lookby").textContent = x.past ? t("A look you kept") : x.by;
  $("lookby").dir = x.past ? "" : "ltr";
  $("lookabout").textContent = [
    t(WEATHER_NAMES[x.weather]),
    t(OCCASION[x.occasion]),
    ...(x.past ? [] : [ago(x.at)]),
  ].join(L === "fa" ? "، " : ", ");
  $("lookscene").innerHTML = sceneOf(x.sky);
  placeLook();
  $("lookworn").innerHTML = list
    .map(y => {
      const src = isPhoto(x, y.art) && !S.clothes.some(c => c.id === y.art);
      return `<li data-art="${y.art}">${src ? '<i class="thumb"></i>' : thumb(y.art)}<span>${esc(t(y.name))}</span></li>`;
    })
    .join("");
  $("lookperson").textContent = t("More from {0}", x.by);
  $("lookperson").hidden = $("lookreport").hidden = !!x.mine || !!x.past;
  $("looklink").hidden = !(x.until > Date.now()) || (x.mine && ["hidden", "removed"].includes(x.state));
  $("lookdelete").hidden = !x.mine;
  $("looktry").hidden = !!x.mine;
  $("lookwhy").hidden = true;
  const hidden = Object.values(x.cloth ?? {}).some(c => !c.seen);
  $("lookstate").textContent = t(
    !x.mine
      ? ""
      : x.until < Date.now()
        ? "Only you can see this one now."
        : x.state === "removed"
          ? "This look was removed, because it broke the rules."
          : x.state === "hidden"
            ? "Some people reported this look. It's hidden until it has been checked."
            : hidden
              ? "Others see something similar in place of your own clothes."
              : "Everyone can see this look.",
  );
  $("lookstate").hidden = !x.mine;
  if (x.mine && x.city && x.until > Date.now() && ["open", "fine"].includes(x.state))
    (isLand(x.city)
      ? Promise.resolve(landName(x.city))
      : x.city === S.city?.id
        ? Promise.resolve(cityNow())
        : allCities().then(all => all.find(y => y.id === +x.city).name)
    )
      .then(name => alive() && ($("lookstate").textContent += " " + t("It shows up in {0} too.", name)))
      .catch(() => {});
  drawLike(x);
  drawKeep(x);
  cancelAnimationFrame(spin_);
  lookTurner.clear();
  if (topBox() !== box) raise(box);
  box.scrollTo(0, 0);
  turnLook(POSES[x.pose] * 30);
  showLook(x, list, alive).catch(() => alive() && toast("That one didn't load. Try again."));
}
async function showLook(x, list, alive) {
  const c = $("lookfront"),
    g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  // the small one is there at once
  const small = document.querySelector(`[data-look="${x.id}"] canvas`) ?? (await smallPicOf(x).catch(() => null));
  if (!alive()) return;
  if (small?.width) g.drawImage(small, 0, 0, c.width, c.height);
  if (isOwnLook(x.who, x.weather, list)) {
    const all = await ownFrames(x.who, x.weather, await loadPic(personPic(x.who, x.weather)), alive);
    if (!all || !alive()) return;
    await lookTurner.load(...all, AWAY[x.who], alive);
    if (alive()) turnLook(angle);
    return;
  }
  const cloth = {};
  for (const { art } of list)
    if (isPhoto(x, art))
      cloth[art] = Promise.all([clothFrom(x, art, "pic"), clothFrom(x, art, "deep")]).then(([a, b]) => ({
        pic: a.pic,
        deep: b.pic,
        box: a.box,
        rest: null,
      }));
  const layers = await layersOf(x.who, list, false, cloth);
  if (!alive()) return;
  // the pieces from a photo, as small pictures beside their names
  for (const l of layers)
    if (l.mine) {
      const at = $("lookworn").querySelector(`[data-art="${l.mine}"] i`),
        w = l.pic.width / 6,
        h = l.pic.height / 2,
        k = 100 / Math.max(w, h),
        s = sheetOf(100, 100);
      s.getContext("2d").drawImage(l.pic, 0, 0, w, h, (100 - w * k) / 2, (100 - h * k) / 2, w * k, h * k);
      at?.replaceWith(Object.assign(s, { className: "thumb" }));
    }
  const all = await dressedSides(layers, (navigator.deviceMemory ?? 8) < 4 ? 480 : 640, alive);
  if (!all || !alive()) return;
  await lookTurner.load(...all, AWAY[x.who], alive);
  if (alive()) turnLook(angle);
}
$("lookat").addEventListener("close", () => {
  if ($("lookat").open) return; // it was only raised
  afterLink();
  now_ = null;
  lookTurner.clear();
  $("looksides").hidden = true;
});
{
  const f = $("lookfigure");
  let from = null;
  const rest = (speed = 0) => {
    const end = Math.round((angle + speed * 260) / 30) * 30;
    cancelAnimationFrame(spin_);
    if (calm.matches) return turnLook(end);
    let left = end - angle,
      last = performance.now();
    const go = at => {
      left *= Math.exp(-Math.min(48, Math.max(1, at - last)) / 130);
      last = at;
      turnLook(Math.abs(left) < 0.2 ? end : end - left);
      if (Math.abs(left) >= 0.2) spin_ = requestAnimationFrame(go);
    };
    spin_ = requestAnimationFrame(go);
  };
  f.onpointerdown = e => {
    if (e.button) return;
    cancelAnimationFrame(spin_);
    from = { x: e.clientX, angle, last: e.timeStamp, was: angle, speed: 0 };
    f.setPointerCapture(e.pointerId);
  };
  f.onpointermove = e => {
    if (!from) return;
    const to = from.angle - ((e.clientX - from.x) * 150) / Math.max(110, f.offsetWidth),
      ms = Math.max(1, e.timeStamp - from.last);
    from.speed = Math.max(-1.4, Math.min(1.4, (to - from.was) / ms));
    from.was = to;
    from.last = e.timeStamp;
    turnLook(to);
  };
  f.onpointerup = f.onpointercancel = e => {
    if (!from) return;
    const { speed, last } = from;
    from = null;
    rest(e.timeStamp - last < 80 ? speed : 0);
  };
  f.onkeydown = e => {
    const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    cancelAnimationFrame(spin_);
    turnLook(Math.round(angle / 30) * 30 + d * 30);
  };
}
$("looktry").onclick = () => now_ && tryLook(now_);
$("lookperson").onclick = () => now_ && openPerson(now_.by);

// LIKING, REPORTING, DELETING. They need an account and a public name.
function drawLike(x) {
  $("looklike").hidden = !!x.past || (!!x.mine && !x.likes);
  $("looklike").disabled = !!x.mine;
  $("looklike").setAttribute("aria-pressed", !!x.liked);
  $("looklike").textContent = x.mine ? likesOf(x.likes) : t("I like it") + (x.likes ? ` (${D(x.likes)})` : "");
  for (const el of document.querySelectorAll(`[data-look="${x.id}"]`)) {
    el.querySelector("small").textContent = likesOf(x.likes);
    Object.assign(cards.get(el) ?? {}, { likes: x.likes, liked: x.liked });
  }
}
// Those without an account are asked to make one, those without a public name to choose one. Then it goes on.
const whenMember = then => {
  if (!S.user) {
    shutAll();
    toast("Make a free account first.");
    mode("signup");
    return go("gate");
  }
  if (S.person?.stopped) return toast("You can't post or like anything right now, because of the rules.");
  if (!S.person) return askName(then);
  return then();
};
const oops = r =>
  toast(
    r.status === 0
      ? "You're offline. Try again in a bit."
      : r.status === 429
        ? "That's plenty for now. Try again later."
        : r.status === 404
          ? "That look is gone."
          : "Something broke on our side. Try again.",
  );
$("looklike").onclick = () =>
  whenMember(async () => {
    const x = now_;
    if (!x) return;
    const before = { likes: x.likes, liked: x.liked };
    Object.assign(x, { liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) });
    drawLike(x); // at once, and back again if it did not work
    const r = await api(x.liked ? "PUT" : "DELETE", `looks/${x.id}/like`);
    Object.assign(x, r.ok ? r.data : before);
    if (now_ === x) drawLike(x);
    if (!r.ok) oops(r);
  });
// KEEPING: only for oneself. It needs an account, but no public name.
function drawKeep(x) {
  $("lookkeep").hidden = !!x.mine;
  $("lookkeep").setAttribute("aria-pressed", !!x.kept);
  $("lookkeep").textContent = t(x.kept ? "Kept" : "Keep");
}
$("lookkeep").onclick = async () => {
  const x = now_;
  if (!x) return;
  if (!S.user) return whenMember(() => {});
  x.kept = !x.kept;
  drawKeep(x);
  const r = await api(x.kept ? "PUT" : "DELETE", `looks/${x.id}/keep`);
  if (!r.ok) {
    x.kept = !x.kept;
    if (now_ === x) drawKeep(x);
    return r.data.error === "full" ? toast("You can keep 100 looks. Take one out first.") : oops(r);
  }
  toast(x.kept ? "Kept. You'll find it in Explore." : "Taken out.");
  for (const y of feed) if (y.id === x.id) y.kept = x.kept;
  if ($("keptbox").open) fillKept();
};
let fills = 0;
async function fillKept() {
  const n = ++fills,
    r = await api("GET", "looks/kept");
  if (n !== fills) return;
  if (!r.ok) return oops(r);
  const all = r.data.looks.filter(x => Object.hasOwn(PEOPLE, x.who));
  $("keptabout").textContent = t(
    all.length
      ? "Only you see them. After 24 hours they have no name any more, and they go when their owner deletes them."
      : "Nothing here yet. Open a look and tap Keep.",
  );
  emptyGrid($("keptlooks"));
  $("keptlooks").append(
    ...all.map(x =>
      cardOf(
        x.past ? { ...x, by: t(WEATHER_NAMES[x.weather]) } : x,
        () => openLook(x),
        x.past ? t(OCCASION[x.occasion]) : likesOf(x.likes),
      ),
    ),
  );
  return true;
}
$("keptones").onclick = async () => {
  if ((await fillKept()) && !$("keptbox").open) raise($("keptbox"));
};
$("keptbox").addEventListener("close", () => emptyGrid($("keptlooks")));

// A LINK TO A LOOK: /?look=<id>. It works as long as the look is public.
let linked = false;
$("looklink").onclick = async () => {
  const x = now_,
    url = `${location.origin}/?look=${x.id}`;
  if (navigator.share && matchMedia("(pointer:coarse)").matches)
    try {
      return await navigator.share({ title: "Wear", text: t("Look at this outfit!"), url });
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  try {
    await navigator.clipboard.writeText(url);
    toast("Copied the link. It works for 24 hours after posting.");
  } catch {
    toast(url);
  }
};
async function openLinked(id) {
  const r = /^[0-9a-f]{16}$/.test(id) ? await api("GET", "looks/" + id) : { status: 404 };
  if (r.ok && Object.hasOwn(PEOPLE, r.data.who)) {
    linked = true;
    return openLook(r.data);
  }
  if (r.status !== 404) return oops(r);
  linked = true;
  raise($("gone"));
}
// Then on to Explore, or to the start for someone who has not chosen anything yet.
function afterLink() {
  if (!linked) return;
  linked = false;
  if ((S.user || S.mine.wardrobe) && $("explore").hidden) $("tab2").onclick();
}
$("goneok").onclick = () => $("gone").close();
$("gone").addEventListener("close", afterLink);
$("lookreport").onclick = () =>
  whenMember(() => {
    $("lookwhy").hidden = !$("lookwhy").hidden;
    if (!$("lookwhy").hidden) $("lookwhy").scrollIntoView({ block: "nearest" });
  });
$("lookwhy").onclick = async e => {
  const why = e.target.closest("[data-why]")?.dataset.why,
    x = now_;
  if (!why || !x) return;
  const r = await api("POST", `looks/${x.id}/report`, { why });
  if (!r.ok) return oops(r);
  dropLook(x.id);
  $("lookat").close();
  toast("Thanks for telling me. You won't see it any more, and I'll check it.");
};
function dropLook(id) {
  feed = feed.filter(x => x.id !== id);
  for (const el of document.querySelectorAll(`[data-look="${id}"]`)) {
    sight.unobserve(el);
    cards.delete(el);
    el.remove();
  }
  if (!$("explore").hidden) {
    $("nolooks").hidden = feed.length > 0;
    drawIdeas();
  }
}
let surely = 0;
$("lookdelete").onclick = async () => {
  const x = now_;
  if (!x) return;
  if (Date.now() - surely > 5000) {
    surely = Date.now();
    return toast("Sure? Tap again to delete it.");
  }
  surely = 0;
  const r = await api("DELETE", "looks/" + x.id);
  if (!r.ok && r.status !== 404) return oops(r);
  dropLook(x.id);
  $("lookat").close();
  toast("Deleted.");
};

// THE PAGE OF A PERSON, and one's own with all looks.
let who_ = null;
async function openPerson(name) {
  const r = await api("GET", "people/" + name);
  if (!r.ok) return oops(r);
  who_ = r.data;
  const p = who_;
  $("someonename").textContent = p.name;
  $("someonename").dir = "ltr";
  $("follow").hidden = p.me || p.blocked;
  $("block").hidden = p.me;
  $("newpublic").hidden = !p.me;
  $("desk").hidden = !p.me || !S.owner;
  $("blockedbox").hidden = true;
  drawPerson();
  emptyGrid($("theirs"));
  if (topBox() !== $("someone")) raise($("someone"));
  $("someone").scrollTo(0, 0);
  if (!p.me) {
    if (p.look) $("theirs").append(cardOf({ ...p.look, by: t("Today's look") }, () => openLook(p.look)));
    return;
  }
  const [mine, blocked] = await Promise.all([api("GET", "looks/mine"), api("GET", "blocked")]);
  if (who_ !== p) return;
  if (mine.ok)
    $("theirs").append(
      ...mine.data.looks.map(x =>
        cardOf(
          {
            ...x,
            by:
              x.until > Date.now()
                ? t("Today's look")
                : new Intl.DateTimeFormat(locale(), { day: "numeric", month: "long" }).format(x.at),
          },
          () => openLook({ ...x, by: p.name }),
        ),
      ),
    );
  if (mine.ok && !mine.data.looks.length) $("someoneabout").textContent += " " + t("You haven't posted anything yet.");
  if (blocked.ok && blocked.data.names.length) {
    $("blockedbox").hidden = false;
    $("blocked").innerHTML = blocked.data.names
      .map(
        n =>
          `<li><bdi>${esc(n)}</bdi> <button class="link" type="button" data-name="${esc(n)}">${t("Unblock")}</button></li>`,
      )
      .join("");
  }
}
function drawPerson() {
  const p = who_;
  $("someoneabout").textContent = p.blocked
    ? t("You blocked them. They can't see you, and you can't see them.")
    : t(p.me ? "Followed by {0}." : p.followers === 1 ? "{0} follower." : "{0} followers.", D(p.followers)) +
      (!p.me && !p.look ? " " + t("No look today.") : "");
  $("follow").setAttribute("aria-pressed", p.following);
  $("follow").textContent = t(p.following ? "Following" : "Follow");
  $("block").textContent = t(p.blocked ? "Unblock" : "Block");
}
$("follow").onclick = () =>
  whenMember(async () => {
    const p = who_,
      r = await api(p.following ? "DELETE" : "PUT", `people/${p.name}/follow`);
    if (!r.ok) return oops(r);
    p.followers += r.data.following ? 1 : -1;
    p.following = r.data.following;
    drawPerson();
  });
$("block").onclick = async () => {
  const p = who_;
  if (!S.user) return whenMember(() => {});
  if (!p.blocked && Date.now() - surely > 5000) {
    surely = Date.now();
    return toast("Sure? Tap again to block them.");
  }
  surely = 0;
  const r = await api(p.blocked ? "DELETE" : "PUT", `people/${p.name}/block`);
  if (!r.ok) return oops(r);
  $("someone").close();
  $("lookat").close();
  toast(r.data.blocked ? "Blocked. You won't see each other any more." : "Unblocked.");
  fetchLooks();
};
$("blocked").onclick = async e => {
  const name = e.target.closest("[data-name]")?.dataset.name;
  if (!name) return;
  const r = await api("DELETE", `people/${name}/block`);
  if (!r.ok) return oops(r);
  e.target.closest("li").remove();
  $("blockedbox").hidden = !$("blocked").children.length;
};
$("someone").addEventListener("close", () => {
  if ($("someone").open) return;
  who_ = null;
  emptyGrid($("theirs"));
});
$("newpublic").onclick = () => askName(() => openPerson(S.person.name));
// The owner's page is a file of its own, so that nobody else has to load it.
$("desk").onclick = () => {
  if (globalThis.openDesk) return openDesk();
  document.head.append(
    Object.assign(document.createElement("script"), { src: "/app/owner.js", onload: () => openDesk() }),
  );
};
