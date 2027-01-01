// THE WELCOME: a short story for those who are here for the first time. Three characters in three kinds of weather, and then the question what it is like where you are.
// The pictures in story/ are the tall ones of scenes/, smaller. "box" is the size of the character's picture: with an umbrella it is larger.
const STORY = [
  ["street", "silver", "rain", [1080, 1543], "It's pouring on this street, so out comes the yellow raincoat."],
  ["park", "braids", "cold", [800, 1320], "In the park it's snowing. Puffer jacket on, ears covered."],
  ["beach", "stars", "hot", [800, 1320], "At the beach it's hot. A T-shirt and shorts will do."],
  [
    "room",
    "beard",
    "cool",
    [800, 1320],
    "And where you are? Wear checks your weather and dresses your character for it.",
  ],
];
const falling = place =>
  place === "street"
    ? `<i class="wet" style='background-image:${rainTile(46, 34, 1, 320, 640)};--o:.5;--s:.95s'></i>`
    : place === "park"
      ? `<i class="snow" style='background-image:${snowTile(40, 2, 360, 480, 0)};--o:.9;--s:12s'></i>`
      : "";
function welcome() {
  const box = $("story");
  if (box.dataset.lang !== L) {
    box.dataset.lang = L;
    box.innerHTML = STORY.map(
      ([place, who, weather, [w, h], text], i) =>
        `<li class="in-${place}" style="--i:${i}"><div class="page"><div><img class="place" src="/story/${place}.webp?1" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" draggable="false"><span class="who"><img src="${personPic(who, weather)}" alt="" width="${w}" height="${h}" style="--w:${w};--h:${h}" ${i ? 'loading="lazy"' : ""} decoding="async" draggable="false"></span>${falling(place)}</div></div><p>${t(text)}</p></li>`,
    ).join("");
  }
  go("welcome");
}
$("begin").onclick = askWho;
$("story").onclick = e => e.target.closest(".who") && askWho(); // those who tap a character want one
