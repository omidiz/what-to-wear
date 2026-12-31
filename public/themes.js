// THE THEME OF THE DAY: the same one everywhere on the same date. A look fits by its colors, patterns and pieces, so nobody has to say so.
// tools/known.mjs takes DAILY, SHADES, themeOf and fitsTheme from here for the server, which decides in the same way. test/themes.mjs checks that every wardrobe can do every theme in every weather. After a change: node tools/known.mjs.
const DAILY = {
  yellow: { text: "Something yellow", some: ["yellow"] },
  hat: { text: "A hat", slot: "hat" },
  blue: { text: "Something blue", some: ["blue"] },
  pattern: { text: "A pattern", pattern: true },
  earth: { text: "The colors of the earth", some: ["brown"] },
  one: { text: "All in one color", one: true },
  green: { text: "Something green", some: ["green"] },
  sea: { text: "Blue and white, like the sea", all: ["blue", "white"] },
  red: { text: "Something red", some: ["red"] },
  many: { text: "Four different colors", many: 4 },
  white: { text: "Something white", some: ["white"] },
  sky: { text: "Yellow and blue, like sun and sky", all: ["yellow", "blue"] },
  berries: { text: "Red and white, like strawberries and cream", all: ["red", "white"] },
};
// Colors that count as one here
const SHADES = {
  mustard: "yellow",
  navy: "blue",
  turquoise: "blue",
  burgundy: "red",
  beige: "brown",
};
// "day" is a date like 2027-01-31, that of the person who asks.
function themeOf(day) {
  const all = Object.keys(DAILY);
  return all[Math.floor(Date.parse(day + "T12:00:00Z") / 86400000) % all.length];
}
// "pieces": { slot, color, pattern } of everything that is worn. What is covered does not count, and socks don't either.
function fitsTheme(theme, pieces) {
  const on = slot => pieces.some(x => x.slot === slot),
    seen = pieces.filter(
      x =>
        x.slot !== "socks" &&
        !(x.slot === "sweater" && on("outer")) &&
        !(x.slot === "top" && (on("outer") || on("sweater"))),
    ),
    colors = list => [...new Set(list.map(x => SHADES[x.color] ?? x.color))],
    has = colors(seen),
    d = DAILY[theme];
  if (d.some) return d.some.some(c => has.includes(c));
  if (d.all) return d.all.every(c => has.includes(c));
  if (d.slot) return seen.some(x => x.slot === d.slot);
  if (d.pattern) return seen.some(x => x.pattern);
  if (d.many) return has.length >= d.many;
  const main = seen.filter(x => !["feet", "umbrella"].includes(x.slot)); // shoes may be another color
  return main.length > 1 && colors(main).length === 1;
}
// The characters' own clothes have their patterns only in the picture, so their names count too.
const patterned = art =>
  !!DOLL[art]?.mark || /pattern|strip|check|plaid|tartan|dotted|flower|print/i.test([NAMES[art]].flat()[0] ?? "");
const piecesOf = list =>
  list.map(x => {
    const my = own(x.art);
    return {
      slot: SLOT[x.key],
      color: colorName(lch((my ?? DOLL[x.art])?.color ?? "8A8F98")),
      pattern: my ? !!my.pattern : patterned(x.art),
    };
  });
