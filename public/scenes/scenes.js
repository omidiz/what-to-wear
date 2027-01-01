// THE SCENES behind the character. They are made in wear-characters, with programs/scenes.py, and this file comes from there too.
// They have the camera of the characters, so the floor lies under their feet, the sizes fit and the light comes from the same side. Each scene is there twice: <name>-tall.webp for screens that stand and <name>.webp for screens that lie.
//
// How to build them in (tried in the real page on 16 sizes of screen, in English and Persian, and in the dressing room):
// 1. Put a box that fills the screen into #sky, over the colours and under the rain and the snow that fall. The sun, the stars and the clouds of sky.js are not needed there. The box needs overflow: hidden.
// 2. Set --high, --mid, --low and --day from "colours" and call placeScene(box, "street", document.getElementById("figure")). Call it again when the size of the page, the character or the room changes, and while the page is scrolled: it only moves things.
// 3. Two lines of style: "#home button { text-shadow: inherit }", because the words on buttons do not get the dark glow of the other words and are hard to read on snow, and "#figure::before { opacity: <ground> }" for the round shadow under the feet.
// When: street for rain, park for snow, beach for a clear sky from about 24 degrees, room for grey or cold days without rain. At night the street and the room are right as they are. Park and beach are pictures of the day.

// How much a picture shows, in heights of #figure: how wide it is, how far it goes up from the lower edge of #figure, and how far down. Its middle is the middle of the figure.
const SCENE_SIZE = { tall: [1.5, 1.75, 0.75], wide: [4, 1.75, 0.3] };
// skies: the kinds of sky.js that it suits. colours: at the top, in the middle, at the bottom and for the sheets, as in SKIES, so that the bar below goes on in the colour of the floor. shade: what lies over the picture, so that white words can be read. ground: how strong the round shadow of #figure::before should be.
const SCENES = {
  street: {
    skies: ["drizzle", "rain", "pour", "thunder"],
    colours: "#16222C #25384A #1E2C38 #1B2C37",
    shade: { top: ["12,22,32", 0.24], side: ["12,22,32", 0.08], low: ["12,22,32", 0.14] },
    ground: 0.7,
  },
  park: {
    skies: ["snow"],
    colours: "#2E5582 #3F6695 #34588A #27466F",
    shade: { top: ["20,48,94", 0.36], side: ["20,48,94", 0.12], low: ["20,48,94", 0.3] },
    ground: 0.45,
  },
  beach: {
    skies: ["clear", "partly"],
    colours: "#0D4A74 #1A5C8A #6E5535 #0F4467",
    shade: { top: ["8,44,70", 0.38], side: ["8,44,70", 0.18], low: ["84,58,30", 0.42] },
    ground: 0.55,
  },
  room: {
    skies: [],
    colours: "#0F2A28 #1B4340 #44250F #1B3634",
    shade: { top: ["8,20,20", 0.46], side: ["8,20,20", 0.18], low: ["38,18,6", 0.36] },
    ground: 0.7,
  },
};
// Puts a scene into the box, where the figure stands now. Without a name the box is emptied. turned: the page is written from right to left.
function placeScene(box, name, figure, turned = document.documentElement.dir === "rtl") {
  const scene = SCENES[name],
    h = figure?.offsetHeight;
  if (!scene || !h) return box.replaceChildren();
  const at = figure.getBoundingClientRect(),
    own = box.getBoundingClientRect(),
    beside = own.width >= 900, // as in style.css: from here on the words stand beside the figure, not around it
    x = at.left + at.width / 2 - own.left,
    y = at.bottom - own.top,
    tall = own.height >= own.width && (SCENE_SIZE.tall[0] / 2) * h >= Math.max(x, own.width - x), // where the tall picture would be too narrow, the wide one is taken
    [wide, up, down] = SCENE_SIZE[tall ? "tall" : "wide"],
    src = `/scenes/${name}${tall ? "-tall" : ""}.webp`,
    { top, side, low } = scene.shade,
    c = ([colour, a], k = 1) => `rgba(${colour},${Math.min(1, a * k).toFixed(3)})`,
    X = n => `${(turned ? own.width - x : x) + n * h}px`, // so many heights beside the middle of the figure
    Y = n => `${y - n * h}px`; // so many heights above its lower edge
  let [picture, shade] = box.children;
  if (!shade || picture.getAttribute("src") !== src) {
    picture = new Image();
    picture.alt = "";
    picture.src = src;
    shade = document.createElement("div");
    box.replaceChildren(picture, shade);
  }
  picture.style.cssText = `position:absolute;max-width:none;width:${wide * h}px;height:${(up + down) * h}px;left:${x - (wide * h) / 2}px;top:${y - up * h}px`;
  shade.style.cssText = `position:absolute;inset:0;${turned ? "transform:scaleX(-1);" : ""}background:${(beside
    ? [
        `linear-gradient(${c(top)},transparent ${Y(0.86)})`,
        `radial-gradient(${(turned ? own.width - x : x) - 0.16 * h}px ${0.62 * h}px at 0 ${Y(0.84)},${c(top)},${c(top, 0.9)} 55%,transparent)`,
        `radial-gradient(${0.34 * h}px ${0.52 * h}px at ${X(0.47)} ${Y(0.56)},${c(side)},${c(side, 0.9)} 55%,transparent)`,
        `radial-gradient(${0.44 * h}px ${0.2 * h}px at ${X(0.46)} ${Y(0.08)},${c(low)},${c(low, 0.95)} 55%,transparent)`,
      ]
    : [
        `linear-gradient(${c(top)},${c(top, 0.92)} ${Y(1.12)},transparent ${Y(0.86)})`,
        `linear-gradient(90deg,${c(side)},${c(side)} ${X(-0.3)},transparent ${X(-0.13)},transparent ${X(0.13)},${c(side)} ${X(0.3)},${c(side)})`,
        `linear-gradient(transparent ${Y(0.05)},${c(low)} ${Y(-0.05)},${c(low, 1.25)})`,
      ]
  ).join()}`;
}
