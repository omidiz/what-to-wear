# The character pack

[Back to the README](../README.md)

Characters, shapes of clothing and scenes are made in a repository of their own, `wear-characters`. This page is the agreement between the two: what a finished pack holds, and who may change what.

## Who changes what

| Made in `wear-characters` | Made here |
|---|---|
| `public/people/` | Everything else |
| `public/people.js`, `public/boxes.js` | |
| The characters' own clothes in `public/clothes/` and `public/clothes/small/`: files that begin with the name of a character | |
| `public/scenes/` | |

`people.js` and `boxes.js` are read and written by programs, line by line. Do not reformat them.

## How a pack arrives

1. The pack is a branch `characters/<what>`, started from `next`, with only the files above.
2. When the tank top, T-shirt, long-sleeve top, sweater, coat or jeans of a character have changed, or their boxes, `node tools/measures.mjs <name>` has measured it again. When any layer or box has changed, `node tools/fronts.mjs <name>` has made the small pictures again.
3. When a scene is new or has changed, `node tools/scenes.mjs` has made the small ones again. Each scene is there twice: `<name>.webp`, 3200 x 1640, and `<name>-tall.webp`, 1500 x 2500. One for the night is called `<name>-night`. What a place is for is decided here, in `placeFor` of `sky.js`, and it needs a name in `PLACE_NAMES`.
4. `node test/pack.mjs <name>` and `node test/people.mjs` pass.
5. It comes with a picture of the character: the front in all five outfits, and all around in one.
6. It is looked at and merged into `next` here. Only this repository is ever put online.

## What a character needs

`<name>` has only small letters, is never changed later and never used again for someone else, because saved outfits contain it.

| File in `public/people/` | Size |
|---|---|
| `<name>-<weather>.webp`, for cold, cool, mild, hot and rain | The front, 800 x 1320 |
| `<name>-<weather>-turn.webp` | The 11 other sides in one row, 30 degrees apart |
| `<name>-<weather>-depth.webp` | All 12 sides, 6 in a row, half as large: how far each point stands out |
| `small/<name>.webp` | 347 x 572 |
| `layers/<name>/<shape>.webp` | Every shape in `LAYERS` of `doll.js`, in grey, 12 sides, 6 in a row |
| `layers/<name>/<shape>-depth.webp` | The same, its depth |
| `layers/<name>/<shape>-<mark>.webp` | Masks for the stripes, checks, dots and so on that some design uses |
| `layers/<name>/measures.json`, `coatshut.webp`, `coatshut-depth.webp` | For photos of the visitors' own clothes: how wide the body and the arms are at each height, and the coat closed in front. `node tools/measures.mjs <name>` makes all three |
| `fronts/<name>/<layer>.webp`, `fronts/made.json` | The small pictures for Explore: every layer at half size, in three poses. `node tools/fronts.mjs <name>` makes them |
| `../faces/<name>.webp` | Its face for the page where a character is picked, 208 x 208. `python3 tools/faces.py <name>` makes it; its place in the row is in `IN_LINE` of `app/welcome.js` |
| `clothes/<name><weather><kind>.webp` | Each of its own clothes, 240 x 240 |

In `people.js`: its clothes in `PEOPLE`, its places in `PLACES`, the shapes and colors of its clothes in `CUT`. In `boxes.js`: a box for each layer and its camera distance in `AWAY`.

## Limits

- The layers of one character stay under 5.5 MB. Today they take about 3 MB.
- The whole site stays under 18,000 files. Free hosting ends at 20,000. A character takes about 300.
- Every name of a garment has a Persian word in `fa.js`. New words come with the pack as a list.

## Where characters come from

Every new character is designed from a written description of our own. It is not made after a picture by someone else, a character of a film or a brand, or a photo of a real person.
