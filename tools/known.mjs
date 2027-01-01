// Writes src/known.js, the characters, clothes and backgrounds that the server accepts in a post: node tools/known.mjs. Run it when clothes.js, people.js or sky.js have changed. test/people.mjs says when it is old.
import fs from "fs";
import vm from "vm";
const D = new URL("../public/", import.meta.url),
  TO = new URL("../src/known.js", import.meta.url);
export function known() {
  const c = vm.createContext({ navigator: { language: "en" }, Intl, AbortSignal, Date, Math, devicePixelRatio: 1 });
  vm.runInContext(
    [
      "fa.js",
      "clothes.js",
      "outfit.js",
      "people.js",
      "boxes.js",
      "doll.js",
      "tips.js",
      "scenes/scenes.js",
      "sky.js",
      "themes.js",
    ]
      .map(f => fs.readFileSync(new URL(f, D), "utf8"))
      .join("\n") +
      "\nglobalThis.X = { WARDROBE, OCCASIONS, CLOTHES_OF, PEOPLE, SLOT, SKIES, SCENES, DOLL, DAILY, SHADES, themeOf, fitsTheme, patterned, lch, colorName };",
    c,
  );
  const {
      WARDROBE,
      OCCASIONS,
      CLOTHES_OF,
      PEOPLE,
      SLOT,
      SKIES,
      SCENES,
      DOLL,
      DAILY,
      SHADES,
      themeOf,
      fitsTheme,
      patterned,
      lch,
      colorName,
    } = c.X,
    // A design may be there for more than one kind, such as loafers in place of sandals. So they are listed by where they go.
    of = slot =>
      [
        ...new Set(
          Object.keys(SLOT)
            .filter(k => SLOT[k] === slot)
            .flatMap(kind => [
              ...["women", "men", "children"].flatMap(set => [
                ...(WARDROBE[kind]?.[set] ?? []),
                ...Object.values(OCCASIONS).flatMap(o => o[set]?.[kind]?.split(" ") ?? []),
              ]),
              ...Object.values(CLOTHES_OF)
                .filter(x => x.kind === kind)
                .map(x => x.id),
            ]),
        ),
      ].filter(a => DOLL[a]),
    arts = [...new Set(Object.values(SLOT))].flatMap(of),
    shades = {};
  for (const a of new Set(arts)) (shades[colorName(lch(DOLL[a].color))] ??= []).push(a);
  return `// Made by tools/known.mjs from the files of the app: what a post may contain.
export const CAST = ${JSON.stringify(Object.keys(PEOPLE).join(" "))}.split(" ");
export const SKY = ${JSON.stringify(
    [...Object.keys(SKIES).flatMap(k => [k, k + "-night"]), ...Object.keys(SCENES)].join(" "),
  )}.split(" ");
// Where each kind of clothing goes, and all the designs for each place.
export const SLOT = ${JSON.stringify(SLOT)};
export const DESIGNS = {
${[...new Set(Object.values(SLOT))].map(s => `  ${s}: new Set("${of(s).join(" ")}".split(" ")),`).join("\n")}
};
// The theme of the day, as in public/themes.js.
const DAILY = ${JSON.stringify(DAILY)},
  SHADES = ${JSON.stringify(SHADES)},
  lch = ${lch},
  colorName = ${colorName};
const COLOR = {};
for (const [color, all] of Object.entries({
${Object.entries(shades)
  .map(([c, all]) => `  ${c}: "${all.join(" ")}",`)
  .join("\n")}
}))
  for (const art of all.split(" ")) COLOR[art] = color;
const PATTERNED = new Set("${[...new Set(arts)].filter(patterned).join(" ")}".split(" "));
export const THEMES = Object.keys(DAILY);
export ${themeOf}
${fitsTheme}
// "worn" as in a post, "own": the colors and patterns of clothes from photos. The theme that it fits on that day, or an empty text.
export function themeFor(day, worn, own = {}) {
  const pieces = worn.split("|").map(x => {
      const [kind, art] = x.split(":"),
        my = own[art];
      return {
        slot: SLOT[kind],
        color: my ? colorName(lch(my.color)) : COLOR[art],
        pattern: my ? !!my.pattern : PATTERNED.has(art),
      };
    }),
    theme = themeOf(day);
  return fitsTheme(theme, pieces) ? theme : "";
}
`;
}
if (process.argv[1]?.endsWith("known.mjs")) {
  fs.writeFileSync(TO, known());
  console.log("written", fs.statSync(TO).size, "bytes");
}
