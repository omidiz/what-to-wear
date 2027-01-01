# Characters and clothes

[Back to the README](../README.md)

There are twenty-four characters, rendered beforehand from 3D models made with Blender. Two of them, `RETIRED` in `public/app/figure.js`, are not offered any more. Whoever has one keeps it, and looks with them still open. Each has an outfit of its own for five kinds of weather. The models are not in this repository.

## Files

| In `public/people/` | What it is |
|---|---|
| `<name>-<weather>.webp` | The front |
| `<name>-<weather>-turn.webp` | The 11 other sides in one row |
| `<name>-<weather>-depth.webp` | How far every point stands out |
| `small/` | The pictures for choosing |
| `layers/<name>/<shape>.webp` | Every shape of clothing on every character, in grey and from 12 sides, with its depth and with masks for stripes, checks, dots and so on |
| `layers/<name>/<weather><part>.webp` | The character's own clothes, as they are |
| `clothes/` | The pictures of the characters' clothes without the hook |

`PEOPLE` in `public/people.js` names what they wear, and `PLACES` says where the figure stands in each picture.

## Turning

`spinner` in `public/doll.js` turns the two nearest pictures in space with the help of their depth and blends them, with WebGL. Without WebGL it shows the nearest picture.

## Dressing

`stack` and `paint` in `public/doll.js` color the layers and lay them over each other.

- `SHAPES` in `public/doll.js` gives the shape and the color of each design of the wardrobe.
- `CUT` in `public/people.js` does the same for the characters' own clothes.
- `public/boxes.js` says where each layer stands.

In the dressing room (`public/app/dress.js`), `tryOn` lays the new outfit over the character while a piece is still being carried, `pieceAt` finds the garment under a finger, and `mark` draws the edge around it.

Outfits put together by the visitor are kept as the choice `look.<name>.<weather>`, as `kind:design|kind:design`. Empty means the original one.

The characters' clothes hang in the wardrobe too, as `public/clothes/<name><weather><kind>.webp`.

## The wardrobe

Each of 15 kinds of garment has 5 designs per wardrobe: women's, men's and children's. Modest clothes add tunics and headscarves. The programs in `drawings/` make their pictures: each garment is a set of shapes with a fabric, folds and seams, lit by one lamp.

## Tests

`test/people.mjs` checks that every thing of every plan is either worn or listed, that every picture is there, and that nobody ends up without a top or trousers whatever is changed.

## Earlier sets

`characters/saved` keeps earlier characters. The app does not use them.
