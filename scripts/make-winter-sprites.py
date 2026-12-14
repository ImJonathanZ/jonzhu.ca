#!/usr/bin/env python3
"""Make the winter versions of the scenery (src/town/sprites/*-winter.png).

The buildings are redrawn art; this covers the ground and the small things.
Snow is settled onto each sprite in code, so it keeps its size and lines up pixel for
pixel with the original. Run it again after changing a source sprite:
  python scripts/make-winter-sprites.py  (needs Pillow)
"""
from pathlib import Path
import colorsys
import random
from PIL import Image

SPRITES = Path(__file__).resolve().parent.parent / "src" / "town" / "sprites"
SNOW = [(148, 170, 208), (184, 204, 232), (218, 230, 246), (244, 248, 255)]


def lum(r, g, b):
    return 0.3 * r + 0.59 * g + 0.11 * b


def load(name):
    return Image.open(SPRITES / f"{name}.png").convert("RGBA")


def save(img, name):
    img.save(SPRITES / f"{name}-winter.png", optimize=True)
    print(f"{name}-winter.png")


def cap(img, depth, seed=1):
    """Snow lying on every edge that faces the sky."""
    rnd = random.Random(seed)
    src = img.load()
    out = img.copy()
    px = out.load()
    w, h = img.size
    for x in range(w):
        d = depth
        for y in range(h):
            if src[x, y][3] < 128 or (y and src[x, y - 1][3] >= 128):
                continue
            d = max(2, min(depth + 2, d + rnd.choice((-1, 0, 0, 1))))
            for k in range(d):
                if y + k < h and src[x, y + k][3] >= 128:
                    px[x, y + k] = (*SNOW[3 if k < d - 2 else 2 if k < d - 1 else 0], 255)
    return out


def foliage(img, amount):
    """The lit tops of the leaves (or blossom) turn to snow; the rest goes cold and dull."""
    out = img.copy()
    px = out.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if not a:
                continue
            hue, li, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            trunk = 0.04 < hue < 0.12 and y > h * 0.55
            if trunk or lum(r, g, b) < 28:
                continue
            bright = lum(r, g, b) * (1.25 - y / h * 0.6)
            if bright > amount:
                px[x, y] = (*SNOW[3 if bright > amount + 45 else 2 if bright > amount + 20 else 1], a)
            else:
                px[x, y] = (int(r * 0.45 + 40), int(g * 0.45 + 55), int(b * 0.45 + 80), a)
    return out


def ice(img):
    """Water freezes over: blues become pale ice with a few streaks."""
    out = img.copy()
    px = out.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and b > r + 25 and b >= g - 10:
                streak = (x + y * 2) % 23 < 2 and (x // 9 + y // 7) % 3 == 0
                l = lum(r, g, b)
                px[x, y] = (*(SNOW[3] if streak else (138, 184, 214) if l < 90 else (166, 207, 232) if l < 150 else (204, 232, 246)), a)
            elif a and g > r + 20 and g > b + 20:
                px[x, y] = (*SNOW[1 if lum(r, g, b) < 100 else 2], a)
    return out


def lights(img):
    """Christmas lights wound round a pine."""
    out = img.copy()
    px = out.load()
    colours = [(255, 72, 64), (255, 206, 70), (72, 220, 110), (86, 156, 255)]
    w, h = img.size
    n = 0
    for row in range(int(h * 0.22), int(h * 0.8), 12):
        for x in range(4, w - 4, 9):
            y = row + int((x - w / 2) * 0.22)
            if 0 <= y < h - 2 and all(px[x + i, y + j][3] for i in (0, 1) for j in (0, 1)):
                c = colours[n % 4]
                n += 1
                for i in (0, 1):
                    for j in (0, 1):
                        px[x + i, y + j] = (*c, 255)
    return out


def ground():
    grass = load("grass")
    px = grass.load()
    for y in range(grass.height):
        for x in range(grass.width):
            l = lum(*px[x, y][:3])
            # keep the tufts as small blue dents in the snow
            px[x, y] = (*((196, 211, 234) if l < 34 else (214, 226, 243) if l < 44 else (228, 237, 250) if l < 58 else (242, 247, 255)), 255)
    save(grass, "grass")
    path = load("path")
    px = path.load()
    for y in range(path.height):
        for x in range(path.width):
            r, g, b, a = px[x, y]
            l = lum(r, g, b)
            px[x, y] = (int(l * 0.55 + 104), int(l * 0.6 + 108), int(l * 0.66 + 122), a)
    save(path, "path")


if __name__ == "__main__":
    ground()
    for i, (name, amount) in enumerate([("tree", 62), ("pine", 70), ("cherry", 150), ("maple", 105)]):
        img = cap(foliage(load(name), amount), 3, i)
        save(lights(img) if name == "pine" else img, name)
    for name in ["pond", "fountain"]:
        save(cap(ice(load(name)), 3), name)
    for name in ["class", "hotdog", "picnic", "dog", "bike", "sign", "lamp", "bench", "bleacher", "cart", "chair", "barrel", "banner", "score"]:
        save(cap(load(name), 3 if name in ("lamp", "sign", "bike") else 5, len(name)), name)
