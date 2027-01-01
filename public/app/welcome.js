// THE START: a poster for those who are here for the first time, and the page where a character is picked. One strong color for each kind of weather, and someone dressed for it, seen from close by.
const CHAPTERS = [
    ["Rain", "braids", "It's pouring. Out comes the green raincoat."],
    ["Snow", "beard", "Now it's snowing. Warm hat, big scarf, long coat."],
    ["Sun", "stars", "And then the sun is back. A T-shirt will do."],
    ["You", "silver", "And where you are? Wear checks your weather and dresses your character for it."],
  ],
  // The words above, the outfit and the color that go together.
  POSTERS = { Rain: "rain", Snow: "cold", Sun: "hot", Wind: "cool", You: "cool" },
  STAY = 5000; // how long each chapter stays when nobody touches it
let chapter = 0,
  telling = 0;
// The color goes over the whole page, also over what lies behind the edges of a phone.
function setPoster(weather) {
  const root = document.documentElement;
  if (!weather) return void delete root.dataset.poster;
  root.dataset.poster = weather;
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(root).getPropertyValue("--poster").trim();
}
// Someone, as large as fits. The one before stays until the new picture is there.
async function showBig(box, who, weather) {
  const src = personPic(who, weather);
  if (box.dataset.src === src) return;
  box.dataset.src = src;
  const pic = Object.assign(new Image(), { src, alt: "", draggable: false });
  await pic.decode().catch(() => {});
  if (box.dataset.src !== src || !pic.naturalWidth) return;
  pic.style.cssText = `--w:${pic.naturalWidth};--h:${pic.naturalHeight}`;
  box.replaceChildren(pic);
}
const words = (list, on) =>
  list.map(x => `<button type="button" data-sky="${x}" aria-pressed="${x === on}">${t(x)}</button>`).join("");
function tellIt(n) {
  const [word, who, line] = CHAPTERS[(chapter = n)];
  $("line").textContent = t(line);
  $("chapters").innerHTML ||= words(
    CHAPTERS.map(x => x[0]),
    word,
  );
  for (const b of $("chapters").children) {
    b.setAttribute("aria-pressed", b.dataset.sky === word);
    b.textContent = t(b.dataset.sky);
  }
  showBig($("star"), who, POSTERS[word]);
  setPoster(POSTERS[word]);
}
const hush = () => {
  clearInterval(telling);
  telling = 0;
};
function welcome() {
  const first = $("welcome").hidden;
  go("welcome");
  tellIt(chapter);
  if (!first) return;
  for (const [word, who] of CHAPTERS.slice(1)) new Image().src = personPic(who, POSTERS[word]);
  hush();
  // The story is told once and ends with its question. It stops as soon as someone picks a chapter.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    telling = setInterval(() => {
      if ($("welcome").hidden || chapter === CHAPTERS.length - 1) return hush();
      if (document.visibilityState === "visible") tellIt(chapter + 1);
    }, STAY);
}
$("chapters").onclick = e => {
  const b = e.target.closest("[data-sky]");
  if (!b) return;
  hush();
  tellIt(CHAPTERS.findIndex(x => x[0] === b.dataset.sky));
};
$("begin").onclick = () => askWho();
$("star").onclick = () => askWho(CHAPTERS[chapter][1]); // those who tap someone want that one

// PICKING A CHARACTER: once at the start, and again from the outfit. The order is mixed, so that nobody stands next to someone alike. Those of RETIRED are not offered any more, but whoever has one keeps it.
const RETIRED = ["tall", "pony"],
  IN_LINE =
    "puffs beard pink cap silver jam joy tache braids messy bob stars moss hoodie storm beanie fluff quiff long kid bun specs".split(
      " ",
    ),
  castFor = (mine = S.mine.character) => [...IN_LINE, ...RETIRED.filter(x => x === mine)];
const trial = { who: null, sky: "Rain" };
function tryWho() {
  for (const b of $("people").children) b.setAttribute("aria-pressed", b.dataset.who === trial.who);
  for (const b of $("skies").children) b.setAttribute("aria-pressed", b.dataset.sky === trial.sky);
  showBig($("tried"), trial.who, POSTERS[trial.sky]);
  setPoster(POSTERS[trial.sky]);
}
function askWho(who) {
  const again = !$("cast").hidden,
    cast = castFor(),
    now = Object.hasOwn(PEOPLE, S.mine.character ?? "") && S.mine.character;
  if (!again) {
    trial.who = (cast.includes(who) && who) || now || trial.who || cast[0];
    const weather = now && typeof outfit !== "undefined" && outfit?.weather;
    trial.sky = weather
      ? ({ rain: "Rain", cold: "Snow", hot: "Sun" }[weather] ?? "Wind")
      : CHAPTERS[chapter][0].replace("You", "Wind");
  }
  $("people").innerHTML = cast
    .map(
      (id, i) =>
        `<button type="button" data-who="${id}" aria-label="${t("Character {0}", D(i + 1))}"><img src="/faces/${id}.webp?1" alt="" width="208" height="208" draggable="false" decoding="async"></button>`,
    )
    .join("");
  $("skies").innerHTML = words(["Rain", "Snow", "Sun", "Wind"]);
  if (!again) go("cast");
  tryWho();
}
$("people").onclick = e => {
  const b = e.target.closest("[data-who]");
  if (!b) return;
  trial.who = b.dataset.who;
  tryWho();
};
$("skies").onclick = e => {
  const b = e.target.closest("[data-sky]");
  if (!b) return;
  trial.sky = b.dataset.sky;
  tryWho();
};
$("pickit").onclick = () => {
  save("show", "character");
  take({ character: trial.who });
  next();
};
$("noone").onclick = () => {
  take({ character: "none" });
  next();
};
$("other").onclick = () => askWho();
