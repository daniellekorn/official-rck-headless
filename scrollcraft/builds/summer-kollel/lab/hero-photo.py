"""Header photo: "Full Beis Medrish.jpg", edited by Yosef to take the bag and
cups off the table (src/hero-edited.jpg, 2000x960). Desktop: the whole frame
(no upscaling past the source). Phones: a tall 5:6 crop from the far right
(the standing bachurim and the right-hand table), so the bald man in the
middle sits at the edge, behind the text (Yosef, 2026-12-02). Saved as
hero-m2.jpg so phones don't keep the cached old crop."""
import sys
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = im.size
dw = min(2400, w)
d = im.resize((dw, round(dw * h / w)), Image.LANCZOS)
d.save(f"{out}/hero.jpg", quality=84, optimize=True, progressive=True)
cw = round(h * 5 / 6); cx = w - cw
m = im.crop((cx, 0, cx + cw, h))
m = m.resize((min(1000, m.width), round(min(1000, m.width) * 6 / 5)), Image.LANCZOS)
m.save(f"{out}/hero-m2.jpg", quality=82, optimize=True, progressive=True)
print(d.size, m.size)
