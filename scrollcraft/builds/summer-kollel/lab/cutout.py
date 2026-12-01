"""Cut Rabbi Stohl out of the flyer's blue background (flyer-2x crop).

Background = bluish/slate pixels reachable from the top, left or right edge
(not the bottom, so the blue tie inside the suit is kept). Small leftover
specks are dropped, the edge is softened by a pixel, and the result is cropped
to head and shoulders above the flyer's caption text.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").crop((0, 0, 1012, 800))
a = np.asarray(im).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]

# Sky blue, its lighter dots, and the slate frame line all lean blue/green over red.
cand = ((b - r) > 22) & ((g - r) > 8)
bg = np.zeros_like(cand)
bg[0, :] = cand[0, :]
bg[:, 0] = cand[:, 0]
bg[:, -1] = cand[:, -1]
while True:
    grown = bg.copy()
    grown[1:, :] |= bg[:-1, :]
    grown[:-1, :] |= bg[1:, :]
    grown[:, 1:] |= bg[:, :-1]
    grown[:, :-1] |= bg[:, 1:]
    grown &= cand
    if (grown == bg).all():
        break
    bg = grown

fg = ~bg
# Drop specks: a pixel stays only if most of its 9x9 neighbourhood is foreground.
f = fg.astype(np.uint8) * 255
f = np.asarray(Image.fromarray(f).filter(ImageFilter.MedianFilter(9)))
alpha = Image.fromarray(f).filter(ImageFilter.GaussianBlur(1.1))

rgba = im.convert("RGBA")
rgba.putalpha(alpha)
box = rgba.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
rgba = rgba.crop(box)
rgba.thumbnail((760, 760))
rgba.save(out, optimize=True)
print(rgba.size)
