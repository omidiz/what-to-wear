// Writes src/known.js, the characters, clothes and backgrounds that the server accepts in a post: node tools/known.mjs. Run it when clothes.js, people.js or sky.js have changed. test/people.mjs says when it is old.
import fs from "fs";
import vm from "vm";
const D = new URL("../public/", import.meta.url),
  TO = new URL("../src/known.js", import.meta.url);
export function known() {
  const c = vm.createContext({ navigator: { language: "en" }, Intl, AbortSignal, Date, Math, devicePixelRatio: 1 });
  vm.runInContext(
    ["fa.js", "clothes.js", "outfit.js", "people.js", "boxes.js", "doll.js", "sky.js"]
      .map(f => fs.readFileSync(new URL(f, D), "utf8"))
      .join("\n") + "\nglobalThis.X = { WARDROBE, OCCASIONS, CLOTHES_OF, PEOPLE, SLOT, SKIES, DOLL };",
    c,
  );
  const { WARDROBE, OCCASIONS, CLOTHES_OF, PEOPLE, SLOT, SKIES, DOLL } = c.X,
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
      ].filter(a => DOLL[a]);
  return `// Made by tools/known.mjs from the files of the app: what a post may contain.
export const CAST = ${JSON.stringify(Object.keys(PEOPLE).join(" "))}.split(" ");
export const SKY = ${JSON.stringify(
    Object.keys(SKIES)
      .flatMap(k => [k, k + "-night"])
      .join(" "),
  )}.split(" ");
// Where each kind of clothing goes, and all the designs for each place.
export const SLOT = ${JSON.stringify(SLOT)};
export const DESIGNS = {
${[...new Set(Object.values(SLOT))].map(s => `  ${s}: new Set("${of(s).join(" ")}".split(" ")),`).join("\n")}
};
`;
}
if (process.argv[1]?.endsWith("known.mjs")) {
  fs.writeFileSync(TO, known());
  console.log("written", fs.statSync(TO).size, "bytes");
}
