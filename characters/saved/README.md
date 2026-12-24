# Saved characters

Earlier sets, kept for later. The site does not use them.

| Folder | What it holds |
|---|---|
| `film-cast` | Six people in the manner of an animated film: Gus, Nora, Theo, Mina, Sam and Bea. `pictures` has them full length and close up, `preview` the page on which they turn |
| `realistic` | A woman, a man and a child with realistic faces, in the clothes of the Wear wardrobe |
| `toy` | The first, toy-like set |

Each `preview` is a page of its own. To open one:

```bash
npx serve characters/saved/film-cast/preview
```

`source` has the Python programs that made them. The film cast needs `bpy` (Blender), `numpy`, `scipy`, `scikit-image` and `pillow`:

```bash
cd characters/saved/film-cast/source
python cast.py dad full 900 1480 44 gus.png
```

The names in `cast.py` are `dad` (Gus), `woman` (Nora), `dude` (Theo), `rain` (Mina), `boy` (Sam) and `girl` (Bea). Instead of `full`, `near` draws the face and `spin` twelve pictures all the way round.
