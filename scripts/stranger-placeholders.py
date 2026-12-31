#!/usr/bin/env python3
"""Placeholder photos and grain textures for StrangerFilm.

    python3 scripts/stranger-placeholders.py

Photos: warm abstract stand-ins, labelled, in public/stranger/photos/.
Replace them with real photos of the same names (or point config.ts elsewhere).
Grain: 4 full-frame 1280x2100 noise JPGs in public/stranger/textures/.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent / "public" / "stranger"
FONT = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")

PHOTOS = {
    # neutral cream-to-ink tones that sit in the vintage palette
    "hero": ((1080, 1350), (0.82, 0.76, 0.68), (0.14, 0.11, 0.11), 1),
    "portrait": ((1080, 1440), (0.86, 0.80, 0.72), (0.16, 0.12, 0.12), 2),
    "candid": ((1080, 1080), (0.74, 0.66, 0.62), (0.12, 0.10, 0.10), 3),
    "additional": ((1080, 1350), (0.80, 0.70, 0.66), (0.15, 0.11, 0.11), 4),
    "walk": ((1080, 1340), (0.78, 0.72, 0.66), (0.13, 0.11, 0.10), 5),
    "mirror": ((1080, 1180), (0.84, 0.74, 0.70), (0.15, 0.12, 0.11), 6),
    "night": ((1080, 1240), (0.70, 0.60, 0.58), (0.10, 0.08, 0.08), 7),
}


def photo(name, size, light, dark, seed):
    w, h = size
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:h, 0:w] / max(w, h)
    cx, cy = 0.35 + 0.3 * rng.random(), 0.25 + 0.3 * rng.random()
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    k = np.clip(1 - d * 1.4, 0, 1) ** 1.5
    img = np.zeros((h, w, 3))
    for c in range(3):
        img[..., c] = dark[c] + (light[c] - dark[c]) * k
    im = Image.fromarray((img * 255).astype("uint8"))
    bokeh = Image.new("RGB", (w, h), (0, 0, 0))
    dr = ImageDraw.Draw(bokeh)
    for _ in range(26):
        r = int(20 + 70 * rng.random())
        px, py = rng.random() * w, rng.random() * h
        g = int(60 + 120 * rng.random())
        dr.ellipse([px - r, py - r, px + r, py + r], fill=(g, int(g * 0.92), int(g * 0.82)))
    bokeh = bokeh.filter(ImageFilter.GaussianBlur(18))
    im = Image.fromarray(np.clip(np.asarray(im, float) + np.asarray(bokeh, float) * 0.55, 0, 255).astype("uint8"))
    dr = ImageDraw.Draw(im)
    f1 = ImageFont.truetype(str(FONT), 46)
    f2 = ImageFont.truetype(str(FONT), 30)
    label = f"PHOTO · {name.upper()}"
    tw = dr.textlength(label, font=f1)
    dr.text(((w - tw) / 2, h / 2 - 40), label, font=f1, fill=(245, 236, 220))
    sub = f"replace public/stranger/photos/{name}.jpg"
    tw = dr.textlength(sub, font=f2)
    dr.text(((w - tw) / 2, h / 2 + 30), sub, font=f2, fill=(230, 215, 195))
    im.save(ROOT / "photos" / f"{name}.jpg", quality=90)


def grain(i):
    # Full-frame (plus margin for gate weave) so it never needs tiling; JPG keeps it ~1.2 MB.
    rng = np.random.default_rng(100 + i)
    n = rng.standard_normal((2100, 1280))
    n = (n + np.roll(n, 1, 0) * 0.5 + np.roll(n, 1, 1) * 0.5) / 2  # soften: film, not digital noise
    n = np.clip(128 + n * 52, 0, 255).astype("uint8")
    Image.fromarray(n, "L").save(ROOT / "textures" / f"grain-{i}.jpg", quality=82)


for name, (size, light, dark, seed) in PHOTOS.items():
    photo(name, size, light, dark, seed)
for i in range(4):
    grain(i)
print("done")
