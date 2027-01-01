// POSTING today's look, and the public name that it needs. What is shown here is what others will see.
let posting_ = null, // { who, list, weather, pose, sky, night, today }
  afterName = null;
$("share").onclick = async () => {
  if (!person() || !outfit) return savePicture($("share")); // clothes on the rail can only be saved
  const now = document.documentElement.dataset,
    sky = now.place || now.sky || "partly",
    night = !now.place && "night" in now;
  posting_ = {
    who: outfit.who,
    list: outfit.worn,
    weather: outfit.weather,
    pose: 0,
    sky,
    night: night ? "-night" : "",
    today: null,
  };
  const opt = (v, text, is) => `<option value="${v}"${v === is ? " selected" : ""}>${t(text)}</option>`;
  const group = (name, all) =>
    `<optgroup label="${t(name)}">${Object.entries(all)
      .map(([k, v]) => opt(k, v, sky.split("-")[0]))
      .join("")}</optgroup>`;
  $("postsky").innerHTML = group("Places", PLACE_NAMES) + group("Sky", SKY_NAMES);
  $("posttime").value = posting_.night = sky.endsWith("-night") ? "-night" : posting_.night;
  posting_.sky = $("postsky").value;
  $("postoccasion").innerHTML = Object.entries(OCCASION)
    .map(([k, v]) => opt(k, v, ""))
    .join("");
  $("postmine").checked = S.person?.photos !== false;
  $("postin").checked = !!S.city?.on;
  $("postbad").hidden = true;
  stepOf("post");
  raise($("sharing"));
  drawPost();
  nameCity(() => posting_ && sayPost());
  if (S.person) {
    const p = posting_,
      r = await api("GET", "looks/mine"),
      x = r.ok && r.data.looks[0];
    if (p !== posting_ || !x || x.until < Date.now()) return;
    p.today = x;
    sayPost();
  }
};
const stepOf = name => {
  $("postform").hidden = name !== "post";
  $("nameform").hidden = name !== "name";
  $("postview").hidden = name !== "post";
  $("posttitle").textContent = t(
    name === "post" ? "Share your look" : S.person ? "Change my name" : "Your public name",
  );
};
// The clothes as they will be posted: one's own as they are, or something similar.
const postList = () => {
  const { list } = posting_;
  if ($("postmine").checked) return list;
  return list.map(x => (x.art.startsWith("own-") ? thing(x.key, similar(x.key, own(x.art))) : x));
};
// The chosen background. A place has a night only when there is a picture of it.
const hasNight = () => !isPlace(posting_.sky) || isPlace(posting_.sky + "-night"),
  backdrop = () => posting_.sky + (hasNight() ? posting_.night : "");
const lookNow = () => ({
  mine: true,
  who: posting_.who,
  worn: written(postList()),
  weather: posting_.weather,
  pose: posting_.pose,
  sky: backdrop(),
});
const postCity = () => (S.city && $("postin").checked ? S.city.id : ""); // where else it shows up
function sayPost() {
  const has = posting_.list.some(x => x.art.startsWith("own-")),
    can = S.person?.photos !== false,
    city = postCity() && foundIn(S.city);
  $("postown").hidden = !has || !can;
  $("postcity").hidden = !S.city;
  $("posttocity").hidden = !!S.city;
  $("postinsay").textContent = S.city ? t("Show it in {0} too", cityNow()) : "";
  $("posthint").textContent =
    !has && city
      ? t(
          "Everyone can see it for 24 hours, and find it in {0}. Your exact place and your email address stay private.",
          city,
        )
      : t(
          !has
            ? "Everyone can see it for 24 hours. Your place and your email address stay private."
            : !can
              ? "Your own clothes were removed twice, so others see something similar."
              : $("postmine").checked
                ? "Everyone can see it for 24 hours, with your own clothes from the photo."
                : "Everyone can see it for 24 hours. In place of your own clothes they see something similar.",
        ) + (city ? " " + t("Everyone can find it in {0}.", city) : "");
  const day = themeOf(dayOf(new Date())),
    fit = fitsTheme(day, piecesOf(postList()));
  $("postthemesay").textContent = t(
    fit ? "Your look fits today's theme: {0}." : "Today's theme: {0}.",
    t(DAILY[day].text),
  );
  $("todress").hidden = fit;
  $("postgo").textContent = t(posting_.today ? "Replace today's look" : "Post it");
}
let draws = 0;
async function drawPost() {
  const n = ++draws,
    x = lookNow(),
    view = $("postview");
  sayPost();
  $("posttime").parentElement.hidden = !hasNight();
  for (const b of $("poses").children) b.setAttribute("aria-pressed", +b.dataset.pose === x.pose);
  const old = view.querySelector("canvas");
  view.innerHTML = `<div class="lookcard"><span class="plate">${sceneOf(x.sky)}</span><b><bdi>${esc(S.person?.name ?? "")}</bdi></b></div>`;
  if (old) view.querySelector(".plate").append(old);
  const c = await smallPicOf(x).catch(() => null);
  if (n !== draws || !c) return;
  c.className = "small";
  view.querySelector("canvas")?.remove();
  view.querySelector(".plate").append(c);
}
$("poses").onclick = e => {
  const b = e.target.closest("[data-pose]");
  if (!b) return;
  posting_.pose = +b.dataset.pose;
  drawPost();
};
$("postsky").onchange = $("posttime").onchange = () => {
  posting_.sky = $("postsky").value;
  posting_.night = $("posttime").value;
  drawPost();
};
$("postmine").onchange = drawPost;
$("postin").onchange = sayPost;
$("posttocity").onclick = () => pickCity(true);
$("todress").onclick = () => {
  $("sharing").close();
  enterRoom();
};
$("postsave").onclick = () => savePicture($("postsave"), backdrop());
$("sharing").addEventListener("close", () => {
  posting_ = afterName = null;
});

const blobOf = (c, type, q) => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(Error("blob"))), type, q));
// As good as fits: the server takes 250 KB for a piece.
const fitting = async (c, most) => {
  for (const q of [0.9, 0.8, 0.65, 0.5]) {
    const b = await blobOf(c, "image/webp", q);
    if (b.size <= most) return b;
  }
  throw Error("large");
};
const dayOf = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
$("postform").onsubmit = e => {
  e.preventDefault();
  whenMember(sendPost);
};
async function sendPost() {
  const p = posting_;
  if (!p) return;
  const button = $("postgo"),
    say = text => {
      fail($("postbad"), text);
      $("postbad").scrollIntoView({ block: "nearest" });
    };
  button.disabled = true;
  $("postbad").hidden = true;
  try {
    const city = postCity(),
      list = postList(),
      form = new FormData(),
      cloth = {};
    for (const { art } of list.filter(x => x.art.startsWith("own-"))) {
      const made = await wornOn(art, p.who);
      await made.rest;
      cloth[art] = made.box;
      form.append(art + ".small", await fitting(smallOf(made, p.pose), 40000));
      form.append(art + ".pic", await fitting(made.pic, 250000));
      form.append(art + ".deep", await blobOf(made.deep, "image/png"));
    }
    const { who, worn, weather, pose, sky } = lookNow();
    form.append(
      "look",
      JSON.stringify({
        day: dayOf(new Date()),
        who,
        worn,
        weather,
        pose,
        sky,
        occasion: $("postoccasion").value,
        cloth,
        city,
      }),
    );
    const r = await api("POST", "looks", form);
    if (p !== posting_) return;
    if (r.ok) {
      if (S.city && S.city.on !== !!city) save("city", Object.assign(S.city, { on: !!city }));
      $("sharing").close();
      history.pushState({ explore: true }, "");
      openExplore();
      return toast("It's out there! Everyone can see it for 24 hours.");
    }
    if (r.status === 401) {
      $("sharing").close();
      return forget();
    }
    const why = r.data.error;
    if (why === "city") {
      // it is not in the list any more
      loseCity();
      $("postin").checked = false;
      sayPost();
      return say("That city isn't there any more. Pick another one.");
    }
    say(
      why === "checking"
        ? "Today's look was reported or removed, so you can post again tomorrow."
        : why === "photos"
          ? "Your own clothes were removed twice, so others see something similar."
          : why === "stopped"
            ? "You can't post or like anything right now, because of the rules."
            : r.status === 429
              ? "That's plenty for now. Try again later."
              : r.status === 507
                ? "There's no room for more photos right now. Try it without your own clothes."
                : r,
    );
    if (why === "photos" && S.person) {
      S.person.photos = false;
      $("postmine").checked = false;
      drawPost();
    }
  } catch {
    if (p === posting_) say("Your own clothes didn't load. Try again.");
  } finally {
    button.disabled = false;
  }
}

// THE PUBLIC NAME, once before the first post, like, follow or report. "then" goes on afterwards.
let robot = null;
async function askName(then) {
  if (!$("sharing").open) raise($("sharing"));
  afterName = then;
  stepOf("name");
  $("firsttime").hidden = !!S.person;
  $("public").value = S.person?.name ?? "";
  $("oldenough").checked = false;
  $("namebad").hidden = true;
  $("namego").disabled = false;
  $("namego").textContent = t(S.person ? "Save the name" : "That's my name");
  $("public").focus({ preventScroll: true });
  if (S.person) return;
  const r = await api("GET", "public");
  if (r.ok && !r.data.open) return fail($("namebad"), "Public names aren't open yet. Come back in a bit.");
  if (r.ok && r.data.key) checkRobot(r.data.key);
}
// Cloudflare Turnstile. It is loaded only here.
function checkRobot(key) {
  const show = () => {
    if (robot != null) turnstile.remove(robot);
    robot = turnstile.render("#robot", {
      sitekey: key,
      theme: "dark",
      language: L === "fa" ? "fa" : "auto",
      size: "flexible",
    });
  };
  if (globalThis.turnstile) return show();
  document.head.append(
    Object.assign(document.createElement("script"), {
      src: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
      onload: show,
      onerror: () =>
        fail($("namebad"), "The check against robots didn't load. Try again, or without a content blocker."),
    }),
  );
}
$("nameform").onsubmit = async e => {
  e.preventDefault();
  const name = $("public").value.trim(),
    first = !S.person,
    say = text => fail($("namebad"), text);
  $("namebad").hidden = true;
  if (!/^(?=.*[a-z])[a-z0-9_]{3,20}$/i.test(name)) {
    $("public").focus();
    return say("3 to 20 English letters, numbers or _.");
  }
  if (first && !$("oldenough").checked) return say("Posting is for people of 16 and older who follow the rules.");
  $("namego").disabled = true;
  const r = await api("PUT", "public", {
    name,
    ...(first && { old: true, rules: true, token: robot != null ? turnstile.getResponse(robot) : undefined }),
  });
  $("namego").disabled = false;
  if (!r.ok) {
    if (robot != null) turnstile.reset(robot);
    const why = r.data.error;
    return say(
      why === "robot"
        ? "Finish the check against robots first."
        : why === "later"
          ? "Public names aren't open yet. Come back in a bit."
          : why === "renamed"
            ? "You can change it once every 30 days."
            : why === "public"
              ? r.status === 409
                ? "That name is taken. Try another."
                : "3 to 20 English letters, numbers or _."
              : r,
    );
  }
  S.person = r.data.person;
  save("person", S.person);
  const then = afterName,
    back = !!posting_;
  afterName = null;
  if (back) {
    stepOf("post");
    drawPost();
  } else $("sharing").close();
  if (!$("explore").hidden) drawExplore();
  then?.();
};
