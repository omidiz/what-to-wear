// Whose clothes: the first screen of a visitor, and later of a new account. Every wardrobe keeps its choices.
function askSet() {
  const guest = !S.user;
  $("asked").textContent = t(guest ? "What should you wear today?" : "Pick your wardrobe.");
  $("asked2").textContent = t(
    guest ? "Pick a wardrobe and have a look. No account needed." : "You can switch anytime in your profile.",
  );
  $("guest").hidden = !guest;
  const W = document.documentElement.clientWidth,
    small = W <= 700,
    h = Math.round(small ? Math.max(84, Math.min(150, (innerHeight - 530) / 3)) : Math.min(230, (W / 9) * 1.15));
  $("both").innerHTML = Object.entries({
    women: ["wrap", "midi", "tall"],
    men: ["peacoat", "chinos", "chelsea"],
    children: ["frogcoat", "patchjeans", "velcros"],
  })
    .map(
      ([k, arts], n) =>
        `<button type="button" data-set="${k}" aria-pressed="${S.mine.wardrobe === k}"><span class="rail" style="--h:${h}px;--b:${Math.max(4, h * 0.019).toFixed(1)}px">${arts.map((a, i) => `<span class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</span>`).join("")}</span><b>${t(SETS[k])}</b></button>`,
    )
    .join("");
  go("sets");
}
$("both").onclick = e => {
  const b = e.target.closest("[data-set]");
  if (b) {
    take({ wardrobe: b.dataset.set });
    next();
  }
};

// Choosing one design of each kind, one kind after the other.
let step = 0,
  moving = 0;
const options = (kind, top) =>
  rails(
    list(kind),
    ([art, name], i, h) =>
      `<button type="button" class="item choice${top.fresh ? " fresh" : ""}" style="--i:${i}" data-art="${art}" aria-pressed="${(top.now ?? chosen(kind)?.[0]) === art}">${pic(art, h)}<b><bdi>${esc(name)}</bdi></b></button>`,
    top,
  );
function ask() {
  const kind = KINDS[step];
  $("step").textContent = title(kind);
  $("count").textContent = t("Pick one. {0} of {1}.", D(step + 1), D(KINDS.length));
  $("bar").setAttribute("aria-valuemax", KINDS.length);
  $("bar").setAttribute("aria-valuenow", step);
  $("bar").firstChild.style.width = (step / KINDS.length) * 100 + "%";
  $("pickers").innerHTML = options(kind, { width: 1500, height: innerHeight - 300, fresh: true });
}
$("pickers").onclick = e => {
  const b = e.target.closest("[data-art]");
  if (!b || moving) return;
  take({ [set() + "." + KINDS[step]]: b.dataset.art });
  for (const x of $("pickers").querySelectorAll("[data-art]")) x.setAttribute("aria-pressed", x === b);
  moving = setTimeout(() => {
    moving = 0;
    const more = KINDS.findIndex((k, i) => i > step && !picked(k));
    if (more < 0) return next();
    step = more;
    ask();
    $("step").focus({ preventScroll: true });
    scrollTo(0, 0);
  }, 420);
};
$("back").onclick = () => {
  if (moving) return;
  if (!step) return askSet();
  step--;
  ask();
};
$("rest").onclick = () => {
  if (moving) return;
  take(rest());
  go("home");
};

// Changing a design later: from the rail or from the profile. Or, "dressing", what the character wears.
let kindOpen = null,
  dressing = false;
const shelf = (all, now) =>
  `<div class="shelf">${all.map(([art, name]) => `<button type="button" class="item choice" data-art="${art}" aria-pressed="${art === now}">${pic(art, 146).replace("<img ", '<img loading="lazy" ')}<b><bdi>${esc(name)}</bdi></b></button>`).join("")}</div>`;
function fillPick() {
  const kind = kindOpen,
    now = dressing ? outfit.worn.find(x => x.key === kind)?.art : design(kind)[0],
    mine = !dressing && own(now),
    theirs = closet(kind, dressing ? outfit.who : S.mine.character).filter(
      x => !modest() || !/^(tee|shorts)$/.test(kind),
    );
  $("kindsof").hidden = !dressing;
  $("options").innerHTML =
    (dressing
      ? `<h3>${t("From the wardrobe")}</h3>` + shelf(everyDesign(kind), now)
      : options(kind, { width: 940, height: innerHeight * 0.7, now })) +
    (theirs.length ? `<h3>${t("From the characters")}</h3>` + shelf(theirs, now) : "");
  $("drop").hidden = !(mine || (dressing && canGo(kind)));
  $("drop").textContent = mine ? t("Delete {0}", mine.name) : t("Take it off");
  $("addown").hidden = dressing;
  $("forocc").hidden = !dressing && !S.occasion;
  $("forocc").textContent = dressing
    ? t(
        {
          cold: "This outfit is for cold days.",
          cool: "This outfit is for cool days.",
          mild: "This outfit is for mild days.",
          hot: "This outfit is for hot days.",
          rain: "This outfit is for rainy days.",
        }[outfit.weather],
      )
    : S.occasion
      ? t("This is just for: {0}", t(S.occasion === "work" && set() === "children" ? "School" : OCCASION[S.occasion]))
      : "";
  if (dressing)
    $("kindsof").innerHTML = DRESS_KINDS.map(
      k =>
        `<button type="button" data-kind="${k}" aria-pressed="${k === kind}"${outfit.worn.some(x => x.key === k) ? ' class="has"' : ""}>${title(k)}</button>`,
    ).join("");
}
function choose5(kind) {
  dressing = false;
  openPick(kind);
}
function openPick(kind) {
  kindOpen = kind;
  $("kind").textContent = title(kind);
  fillPick();
  if (!$("pick").open) $("pick").showModal();
  $("pick").scrollTop = 0;
  $("options").querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
}
$("options").onclick = e => {
  const b = e.target.closest("[data-art]");
  if (!b) return;
  if (dressing) return wearIt(putOn(outfit.who, outfit.worn, kindOpen, b.dataset.art));
  take({
    [[set(), S.occasion, kindOpen].filter(Boolean).join(".")]: b.dataset.art,
    ...(own(b.dataset.art) ? { [set() + "." + kindOpen]: b.dataset.art } : {}),
  });
  $("pick").close();
  draw();
  if ($("profile").open) wardrobe();
  ($("profile").open ? $("mine") : $("rails")).querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true });
};
// Dressing the character. Every design of a kind is there, those of the wardrobe in use first.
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
const everyDesign = kind => {
  const all = WARDROBE[kind],
    more = Object.values(OCCASIONS)
      .flatMap(o => Object.values(o).flatMap(x => x[kind]?.split(" ") ?? []))
      .filter(x => KIND_OF[x] === kind);
  return [...new Set([...(all[set()] ?? []), ...all.women, ...all.men, ...all.children, ...more])]
    .filter(x => DOLL[x])
    .map(look);
};
const KIND_OF = {};
for (const k in WARDROBE) for (const s in SETS) for (const x of WARDROBE[k][s] ?? []) KIND_OF[x] ??= k;
for (const o of Object.values(OCCASIONS))
  for (const x of Object.values(o)) for (const k in x) for (const a of x[k].split(" ")) KIND_OF[a] ??= k;
const canGo = kind => {
  const x = outfit.worn.find(x => x.key === kind);
  if (!x) return false;
  const left = takeOff(outfit.who, outfit.worn, SLOT[kind]);
  return !left.some(y => y.art === x.art);
};
function wearIt(list) {
  const { who, weather } = outfit,
    text = list.map(x => x.key + ":" + x.art).join("|"),
    first = ownLook(who, weather)
      .map(x => x.key + ":" + x.art)
      .join("|");
  take({ [lookKey(who, weather)]: text === first ? "" : text });
  $("pick").close();
  draw();
  $("worn").querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true });
}
$("worn").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (!b || !outfit) return;
  dressing = true;
  const has = s => covers(outfit.worn, s) || outfit.worn.some(x => SLOT[x.key] === s);
  let kind = b.dataset.kind;
  if (kind === "socks") kind = "shoes";
  openPick(
    kind ||
      (!has("hat")
        ? /cold|cool|rain/.test(outfit.weather)
          ? "woolhat"
          : "sunhat"
        : !has("scarf")
          ? "scarf"
          : !has("outer")
            ? "jacket"
            : "sweater"),
  );
  $("kindsof").querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
};
$("kindsof").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (!b) return;
  openPick(b.dataset.kind);
  const now = $("kindsof").querySelector("[aria-pressed=true]");
  now.focus({ preventScroll: true });
  now.scrollIntoView({ inline: "center", block: "nearest" });
};
$("undress").onclick = () => {
  take({ [lookKey(outfit.who, outfit.weather)]: "" });
  draw();
  $("other").focus({ preventScroll: true });
};
$("rails").onclick = $("mine").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (b) choose5(b.dataset.kind);
};
const wardrobe = () => {
  $("mine").innerHTML = kinds()
    .map(k => {
      const [art, name] = design(k);
      return `<button type="button" class="item" data-kind="${k}" aria-haspopup="dialog">${pic(art, 150)}<b><bdi>${esc(name)}</bdi></b></button>`;
    })
    .join("");
};
const sets = () => {
  for (const b of $("which").children) b.setAttribute("aria-pressed", b.dataset.set === set());
};
$("which").onclick = e => {
  const k = e.target.dataset.set;
  if (!k || k === set()) return;
  take({ wardrobe: k });
  sets();
  wardrobe();
  settings();
  if (!S.user || KINDS.every(picked)) draw();
  else {
    $("profile").close();
    next();
  }
};
$("me").onclick = () => {
  const short = S.name?.length > 18 ? S.name.split(" ")[0] : S.name;
  $("hello").textContent = S.name ? t("Hey {0}!", L === "fa" ? `\u2068${short}\u2069` : short) : t("Profile");
  $("mail").textContent = S.user ?? "";
  $("mail").hidden = $("account").hidden = !S.user;
  $("join").hidden = !!S.user;
  talk();
  settings();
  $("newname").value = S.name ?? "";
  $("renamed").hidden = true;
  $("who").value = S.user ?? "";
  $("erase").hidden = true;
  $("wipe").setAttribute("aria-expanded", "false");
  $("sure").value = "";
  wardrobe();
  sets();
  langs();
  $("profile").showModal();
  $("profile").scrollTop = 0;
};
$("unit").onclick = () => {
  S.unit = S.unit === "F" ? "C" : "F";
  save("unit", S.unit);
  draw();
};
$("leave").onclick = async () => {
  await push();
  const r = await api("POST", "logout", {});
  if (!r.ok) return ($("mail").textContent = t("You're still logged in. Check your connection and try again."));
  $("profile").close();
  forget();
};
$("wipe").onclick = () => {
  $("erase").hidden = !$("erase").hidden;
  $("wipe").setAttribute("aria-expanded", !$("erase").hidden);
  $("kept2").hidden = true;
  if (!$("erase").hidden) $("sure").focus();
};
$("erase").onsubmit = async e => {
  e.preventDefault();
  const r = await api("DELETE", "me", { key: await keyFrom(S.user, $("sure").value) });
  if (!r.ok) return fail($("kept2"), r.status === 401 ? "Wrong password." : r);
  $("profile").close();
  forget();
};
for (const b of document.querySelectorAll("[data-close]")) b.onclick = () => b.closest("dialog").close();
for (const d of document.querySelectorAll("dialog"))
  d.onclick = e => {
    if (e.target === d) d.close();
  };

// The settings that change what hangs on the rail: how warm someone feels, and modest clothes.
function settings() {
  for (const b of $("warmth").children)
    b.setAttribute("aria-pressed", b.dataset.warmth === (S.mine.warmth ?? "normal"));
  for (const b of $("modest").children) b.setAttribute("aria-pressed", b.dataset.modest === (S.mine.modest ?? "no"));
  $("modestbox").hidden = set() === "children";
  morningButtons();
}
$("warmth").onclick = e => {
  const v = e.target.dataset.warmth;
  if (v) {
    take({ warmth: v });
    settings();
    draw();
  }
};
$("modest").onclick = e => {
  const v = e.target.dataset.modest;
  if (v) {
    take({ modest: v });
    settings();
    wardrobe();
    draw();
  }
};
$("join1").onclick = () => {
  $("profile").close();
  mode("signup");
  go("gate");
  $("name").focus();
};
$("join2").onclick = () => {
  $("profile").close();
  mode("login");
  go("gate");
  $("email").focus();
};

