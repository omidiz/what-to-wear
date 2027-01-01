# Makes the small face pictures for the page where you pick a character: public/faces/<who>.webp, 208 x 208.
# Run it after adding a character or changing a front page picture: python3 tools/faces.py [who ...]
# Then raise the number after the address in public/app/welcome.js, because browsers keep these pictures for 30 days.
import pathlib
import sys

import numpy as np
from PIL import Image

public = pathlib.Path(__file__).resolve().parent.parent / "public"
people = sys.argv[1:] or sorted(p.name.rsplit("-", 1)[0] for p in (public / "people").glob("*-cool.webp"))
for who in people:
    picture = Image.open(public / "people" / f"{who}-cool.webp").convert("RGBA")
    solid = np.array(picture.getchannel("A"), float)
    rows = np.where((solid > 60).any(1))[0]
    top, tall = rows[0], rows[-1] - rows[0]
    head = solid[top + int(tall * 0.06) : top + int(tall * 0.2)].sum(0)
    middle = (head * np.arange(len(head))).sum() / head.sum()
    side = tall * 0.3
    x, y = middle - side / 2, top - side * 0.07
    face = picture.crop((int(x), int(y), int(x + side), int(y + side))).resize((208, 208), Image.LANCZOS)
    face.save(public / "faces" / f"{who}.webp", quality=82, method=6)
print(len(people), "faces")
