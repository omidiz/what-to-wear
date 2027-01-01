// One screen at a time.
const SCREENS = ["wait", "gate", "code", "named", "welcome", "sets", "cast", "setup", "home", "explore"],
  KINDS = Object.keys(WARDROBE).filter(k => WARDROBE[k].men),
  kinds = () =>
    !modest()
      ? KINDS
      : set() === "women"
        ? [...KINDS.filter(k => k !== "shorts" && k !== "tee"), "tunic", "headscarf"]
        : KINDS.filter(k => k !== "shorts"); // what those who dress modestly wear instead
function go(name) {
  for (const s of SCREENS) $(s).hidden = s !== name;
  tabs(name);
  setPoster(name === "sets" ? "cool" : ["welcome", "cast"].includes(name) && document.documentElement.dataset.poster);
  scrollTo(0, 0);
  if (name === "home") {
    sign = "";
    hung = new Set();
    draw();
    if (S.place) refresh();
  } else if (!["wait", "explore"].includes(name)) showSky("", false);
  else if (ground_ || sky_.name) showSky(sky_.kind, sky_.night); // the looks are easier to see under the plain sky
}

// The server. Every answer is { ok, status, data }, status 0 when there is no connection.
async function api(method, path, data) {
  try {
    const r = await fetch("/api/" + path, {
      signal: within(data instanceof FormData ? 60000 : 15000),
      method,
      headers: data && !(data instanceof FormData) ? { "content-type": "application/json" } : {},
      body: data instanceof FormData ? data : data && JSON.stringify(data),
    });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}
// The password stays here. The server gets a key made from it, slow to guess. "what-to-wear:" is part of every key: with another text no password would work.
async function keyFrom(email, password) {
  const e = new TextEncoder(),
    k = await crypto.subtle.importKey("raw", e.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]),
    b = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        iterations: 600000,
        salt: e.encode("what-to-wear:" + email.trim().toLowerCase()),
      },
      k,
      256,
    );
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function called(name) {
  S.name = name;
  save("name", name);
}
function enter(user, fresh) {
  if (!S.user && !fresh) save("unsent", {});
  S.user = user.email;
  called(user.name ?? null);
  S.person = user.person ?? null;
  S.owner = !!user.owner;
  save("person", S.person);
  S.clothes = user.clothes ?? [];
  save("clothes", S.clothes);
  S.mine = { ...user.choices, ...read("unsent", {}) };
  if (fresh && S.mine.wardrobe) take(rest());
  save("user", S.user);
  save("mine", S.mine);
  push();
}
// What is still to do before the outfit shows. A visitor without an account only picks a wardrobe.
const rest = () => Object.fromEntries(KINDS.filter(k => !picked(k)).map(k => [set() + "." + k, list(k)[0][0]]));
const next = () => {
  if (S.user && !S.name) {
    go("named");
    return $("myname").focus();
  }
  if (!S.user && !S.mine.wardrobe && !S.mine.character) return welcome();
  if (!modest() && !S.mine.character && (read("show", "") !== "clothes" || !S.mine.wardrobe)) return askWho();
  if (!S.mine.wardrobe) return askSet();
  if (!S.user) return go("home");
  const open = KINDS.findIndex(k => !picked(k));
  if (open < 0) go("home");
  else {
    step = open;
    ask();
    go("setup");
  }
};
function forget() {
  quiet();
  globalThis.caches?.delete("wear-own");
  for (const k of [
    "user",
    "name",
    "mine",
    "clothes",
    "unsent",
    "place",
    "w3",
    "w4",
    "occasion",
    "used",
    "show",
    "person",
    "city",
  ])
    try {
      localStorage.removeItem("wear." + k);
    } catch {}
  S.user = S.name = S.place = S.w = S.person = S.city = null;
  S.owner = false;
  forgetLooks();
  $("name").value = $("myname").value = $("words").value = "";
  S.mine = {};
  S.clothes = [];
  S.occasion = "";
  view = null;
  $("trip").innerHTML = "";
  $("mine").innerHTML = "";
  mode("login");
  go("gate");
}
// Choices are kept here first and sent to the server. Those that could not be sent wait for the next time.
async function push() {
  if (!S.user) return;
  const list = Object.fromEntries(Object.entries(read("unsent", {})).slice(0, 50));
  if (!Object.keys(list).length) return;
  const r = await api("PUT", "choices", list);
  if (r.status === 401) return forget();
  if (r.ok || r.status === 400) {
    const left = read("unsent", {});
    for (const k in list) if (left[k] === list[k]) delete left[k];
    save("unsent", left);
    if (Object.keys(left).some(k => !(k in list))) return push();
  }
}
function take(list) {
  if (list.wardrobe)
    save("used", [...new Set([...read("used", []), set(), list.wardrobe].slice(S.mine.wardrobe ? 0 : -1))]);
  S.mine = { ...S.mine, ...list };
  save("mine", S.mine);
  save("unsent", { ...read("unsent", {}), ...list });
  push();
}

// Login, a new account, or a new password.
let doing = "login";
const WORDS = {
  login: ["Welcome back! Log in to open your wardrobe.", "Log in", "Make an account", "Password", "current-password"],
  signup: [
    "Make an account and your clothes come with you, on every device.",
    "Make my account",
    "I already have one",
    "Password",
    "new-password",
  ],
  recover: [
    "No worries. Type your recovery code and pick a new password.",
    "Save the new password",
    "Back to log in",
    "New password",
    "new-password",
  ],
};
function mode(name) {
  doing = name;
  const [lead, button, other, label, fill] = WORDS[name];
  $("lead").textContent = t(lead);
  $("go").textContent = t(button);
  $("swap").textContent = t(other);
  $("passname").textContent = t(label);
  $("password").autocomplete = fill;
  $("passhelp").hidden = name === "login";
  $("codebox").hidden = name !== "recover";
  $("namebox").hidden = name === "recover";
  $("namehelp").hidden = name !== "login";
  $("forgot").hidden = name !== "login";
  $("mailme").hidden = true;
  if (name === "recover")
    api("GET", "mail").then(r => {
      $("mailme").hidden = !(r.data.on && doing === "recover");
    });
  $("wrong").hidden = true;
  $("password").value = $("recovery").value = "";
  const W = document.documentElement.clientWidth,
    small = W <= 860,
    width = small ? W : Math.max(300, W - 460 - W * 0.1);
  $("shop").innerHTML = (
    small
      ? [["wrap", "cable", "jeans", "frogcoat"]]
      : [
          ["wrap", "cable", "peacoat"],
          ["jeans", "frogcoat", "umbrella"],
        ]
  )
    .map((r, n) => {
      const h = Math.round(Math.min((width / r.length) * 1.1, small ? 128 : Math.max(170, innerHeight / 2 - 60)));
      return `<div class="rail" style="--h:${h}px;--b:${Math.max(4, h * 0.019).toFixed(1)}px${small ? "" : ";margin-bottom:26px"}">${r.map((a, i) => `<div class="item fresh" style="--i:${i + n * 3}">${pic(a, h)}</div>`).join("")}</div>`;
    })
    .join("");
}
// Questions and suggestions. The text stays in the box until it has arrived.
$("letter").onsubmit = async e => {
  e.preventDefault();
  const box = $("words"),
    text = box.value.trim();
  $("unsent").hidden = true;
  $("posted").textContent = "";
  if (text.length < 2) {
    fail($("unsent"), "Type something first.");
    box.focus();
    return;
  }
  $("post").disabled = true;
  const r = await api("POST", "message", { text, lang: L, member: !!S.user });
  $("post").disabled = false;
  if (r.status === 401) {
    $("profile").close();
    forget();
    box.value = text;
    return;
  }
  if (!r.ok) return fail($("unsent"), r.status === 429 ? "That's plenty for now. Try again later." : r);
  box.value = "";
  $("posted").textContent = t("Got it, thank you!");
};
const talk = () => {
  $("talkhint").textContent = t(
    S.user ? "I read every message." : "I read every message. Want an answer? Add your email address.",
  );
  $("unsent").hidden = true;
  $("posted").textContent = "";
};
const fail = (box, r) => {
  box.textContent = t(
    typeof r === "string"
      ? r
      : r.status === 0
        ? "You're offline. Try again in a bit."
        : r.status === 429
          ? "That's a lot of tries. Take a 15 minute break, then try again."
          : r.status === 409
            ? "This email already has an account. Log in instead."
            : r.data.error === "name"
              ? "That name doesn't work. Try another."
              : r.data.error === "email"
                ? "That email doesn't look right."
                : r.data.error === "code"
                  ? "That code doesn't go with this email."
                  : r.status === 401
                    ? "Wrong email or password."
                    : "Something broke on our side. Try again.",
  );
  box.hidden = false;
};
$("enter").onsubmit = async e => {
  e.preventDefault();
  const name = $("name").value.trim(),
    email = latin($("email").value),
    password = $("password").value,
    was = doing;
  $("wrong").hidden = true;
  if (was === "signup" && !name) {
    fail($("wrong"), "What should I call you?");
    return $("name").focus();
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    fail($("wrong"), "That email doesn't look right.");
    return $("email").focus();
  }
  if (password.length < (was === "login" ? 1 : 8)) {
    fail($("wrong"), was === "login" ? "Type your password." : "Make it at least 8 characters.");
    return $("password").focus();
  }
  $("go").disabled = true;
  const r = await api("POST", was, {
    email,
    key: await keyFrom(email, password),
    ...(was === "recover" ? { recovery: latin($("recovery").value) } : name ? { name } : {}),
  }).catch(() => ({ status: 500, data: {} }));
  $("go").disabled = false;
  if (!r.ok) return fail($("wrong"), r);
  $("password").value = "";
  enter(r.data, was === "signup");
  if (r.data.recovery) {
    $("secret").textContent = r.data.recovery;
    $("copy").textContent = t("Copy it");
    go("code");
  } else next();
};
$("swap").onclick = () => {
  mode(doing === "login" ? "signup" : "login");
  $(doing === "signup" ? "name" : "email").focus();
};
$("forgot").onclick = () => {
  mode("recover");
  $("email").focus();
};
$("peek").onclick = () => {
  const shown = $("password").type === "text";
  $("password").type = shown ? "password" : "text";
  $("peek").textContent = t(shown ? "Show" : "Hide");
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("secret").textContent);
    $("copy").textContent = t("Copied!");
  } catch {
    $("copy").textContent = t("Select it and copy");
  }
};
$("kept").onclick = () => {
  $("secret").textContent = "";
  next();
};
$("mailme").onclick = async () => {
  const email = latin($("email").value).trim();
  $("wrong").hidden = true;
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    fail($("wrong"), "That email doesn't look right.");
    return $("email").focus();
  }
  $("mailme").disabled = true;
  const r = await api("POST", "forgot", { email, lang: L });
  $("mailme").disabled = false;
  if (!r.ok) return fail($("wrong"), r);
  toast("Sent! If that email has an account, the code is on its way.");
  $("recovery").focus();
};
$("skip").onclick = () => (S.mine.wardrobe ? go("home") : askWho());
$("tolog").onclick = () => {
  mode("login");
  go("gate");
};

// The name: asked once of an account that has none, and changed in the profile.
async function rename(input, box) {
  const name = input.value.trim();
  box.hidden = true;
  if (!name) {
    fail(box, "What should I call you?");
    input.focus();
    return false;
  }
  const r = await api("PUT", "name", { name });
  if (r.status === 401) {
    $("profile").close();
    forget();
    return false;
  }
  if (!r.ok) {
    fail(box, r);
    return false;
  }
  called(r.data.name);
  return true;
}
$("naming").onsubmit = async e => {
  e.preventDefault();
  if (await rename($("myname"), $("noname"))) next();
};
$("rename").onsubmit = async e => {
  e.preventDefault();
  if (await rename($("newname"), $("renamed"))) {
    fail($("renamed"), "Saved!");
    draw();
  }
};
