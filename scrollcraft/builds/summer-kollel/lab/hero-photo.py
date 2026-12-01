"""Header photo: Yosef's shot of a shiur around the table under the RCK sign
(2000x923). Desktop: the whole frame (no upscaling past the source). Phones: a
tall 5:6 crop centred on Rabbi Stohl.
Run on src/hero-photo-clean.jpg: the phone photo denoised, lightened and cooled to daylight first with
  ffmpeg -i src/hero-photo.jpg -vf "nlmeans=s=4:p=7:r=15,colortemperature=temperature=7600:mix=0.6,eq=gamma=1.3:brightness=0.03:contrast=1.02,unsharp=5:5:0.45" -q:v 1 src/hero-photo-clean.jpg"""
import sys
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = im.size
dw = min(2400, w)
d = im.resize((dw, round(dw * h / w)), Image.LANCZOS)
d.save(f"{out}/hero.jpg", quality=86, optimize=True, progressive=True)
cw = round(h * 5 / 6); cx = max(0, min(w - cw, round(w * 0.47) - cw // 2))
m = im.crop((cx, 0, cx + cw, h)).resize((round(cw), h), Image.LANCZOS)
m.save(f"{out}/hero-m.jpg", quality=84, optimize=True, progressive=True)
print(d.size, m.size)
