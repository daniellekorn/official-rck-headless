"""Header photo: "Full Beis Medrish.jpg" (16320x7532). Desktop: the whole
frame at 2400 wide. Phones: a tall 5:6 crop from the middle-right tables."""
import sys
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = im.size
d = im.resize((2400, round(2400 * h / w)), Image.LANCZOS)
d.save(f"{out}/hero.jpg", quality=84, optimize=True, progressive=True)
cw = round(h * 5 / 6); cx = round(w * 0.56) - cw // 2
m = im.crop((cx, 0, cx + cw, h)).resize((1000, 1200), Image.LANCZOS)
m.save(f"{out}/hero-m.jpg", quality=82, optimize=True, progressive=True)
print(d.size, m.size)
