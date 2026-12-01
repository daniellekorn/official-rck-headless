"""Resize the chosen Summer Kollel photos for the web: <name>.jpg (1800w) and <name>-m.jpg (900w)."""
import os, sys
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
SRC = sys.argv[1]
OUT = sys.argv[2]
files = sorted(f for f in os.listdir(SRC) if f.lower().endswith(".jpg"))
# contact-sheet index -> web name
PICKS = {
    82: "laughing", 84: "laughing-2", 85: "basketball", 108: "train",
    126: "rav-visit", 61: "beis-medrash", 62: "beis-medrash-2",
    93: "kids-chavrusa", 95: "kids-sefer", 31: "community-chavrusa",
    66: "outdoor-meal", 25: "big-table", 47: "learning-close",
}
os.makedirs(OUT, exist_ok=True)
for idx, name in PICKS.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, files[idx]))).convert("RGB")
    for suffix, w in (("", 1800), ("-m", 900)):
        c = im.copy()
        c.thumbnail((w, w * 2))
        c.save(os.path.join(OUT, f"{name}{suffix}.jpg"), quality=80, optimize=True, progressive=True)
    print(idx, files[idx], "->", name, im.size)
