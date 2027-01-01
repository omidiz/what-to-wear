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

// Changing a design later: from the rail or from the profile. What the character wears is changed in dress.js.
let kindOpen = null;
const shelf = (all, now) =>
  `<div class="shelf">${all.map(([art, name]) => `<button type="button" class="item choice" data-art="${art}" aria-pressed="${art === now}">${pic(art, 146).replace("<img ", '<img loading="lazy" ')}<b><bdi>${esc(name)}</bdi></b></button>`).join("")}</div>`;
function fillPick() {
  const kind = kindOpen,
    now = design(kind)[0],
    mine = own(now),
    theirs = closet(kind, S.mine.character).filter(x => !modest() || !/^(tee|shorts)$/.test(kind));
  $("options").innerHTML =
    options(kind, { width: 940, height: innerHeight * 0.7, now }) +
    (theirs.length ? `<h3>${t("From the characters")}</h3>` + shelf(theirs, now) : "");
  $("drop").hidden = !mine;
  $("drop").textContent = mine ? t("Delete {0}", mine.name) : "";
  $("forocc").hidden = !S.occasion;
  $("forocc").textContent = S.occasion
    ? t("This is just for: {0}", t(S.occasion === "work" && set() === "children" ? "School" : OCCASION[S.occasion]))
    : "";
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
  take({
    [[set(), S.occasion, kindOpen].filter(Boolean).join(".")]: b.dataset.art,
    ...(own(b.dataset.art) ? { [set() + "." + kindOpen]: b.dataset.art } : {}),
  });
  $("pick").close();
  draw();
  if ($("profile").open) wardrobe();
  ($("profile").open ? $("mine") : $("rails")).querySelector(`[data-kind=${kindOpen}]`)?.focus({ preventScroll: true });
};
$("rails").onclick = $("mine").onclick = e => {
  const b = e.target.closest("[data-kind]");
  if (b) openPick(b.dataset.kind);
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
  for (const b of $("places").children)
    b.setAttribute("aria-pressed", (b.dataset.places === "yes") === read("places", true));
  $("placesbox").hidden = !person();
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
$("places").onclick = e => {
  const v = e.target.dataset.places;
  if (v) {
    save("places", v === "yes");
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
