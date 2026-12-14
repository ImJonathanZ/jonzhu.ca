#!/usr/bin/env python3
"""Make the daytime versions of the town art (src/town/sprites/*-day.png).

The art is drawn at night, with lit windows and lanterns. This repaints only the
glass, so the day and night versions line up pixel for pixel. Run it again after
changing one of the source sprites:  python scripts/make-day-sprites.py  (needs Pillow)
"""
from pathlib import Path
from PIL import Image

SPRITES = Path(__file__).resolve().parent.parent / "src" / "town" / "sprites"

# Glass colours from dark to light: windows reflect the sky, lanterns are just unlit.
WINDOW = [(44, 62, 96), (66, 96, 138), (104, 146, 188), (168, 208, 236)]
LANTERN = [(58, 56, 66), (92, 94, 108), (136, 144, 158), (198, 208, 220)]

# Boxes as (left, top, right, bottom) in the sprite's own pixels, right and bottom excluded.
# Only the bright pixels inside a box change, so frames and glazing bars stay wooden.
WINDOWS = {
    "library": [(97, 49, 113, 63), (24, 104, 42, 121), (170, 104, 187, 121), (97, 124, 113, 140)],
    "workshop": [(103, 53, 125, 70), (187, 137, 205, 155)],
    "post": [(99, 75, 117, 89), (39, 109, 55, 123), (160, 109, 176, 123), (100, 150, 116, 165)],
    "music": [(94, 52, 115, 70)],
    "gym": [(177, 42, 205, 59)],
    "food": [(117, 38, 137, 53)],
}
LANTERNS = {
    "library": [(77, 128, 84, 137), (125, 128, 133, 137)],
    "workshop": [(9, 124, 18, 134), (173, 124, 182, 134), (211, 124, 220, 134), (34, 150, 41, 160), (95, 122, 104, 127)],
    "post": [(16, 139, 24, 149), (80, 153, 87, 161), (190, 139, 199, 149)],
    "music": [(18, 119, 25, 129), (182, 119, 190, 129)],
    "gym": [(13, 118, 26, 132), (132, 118, 145, 132), (238, 118, 251, 132), (357, 118, 369, 132),
            (77, 115, 92, 121), (184, 115, 199, 121), (297, 115, 312, 121)],
    "food": [(13, 120, 24, 133), (69, 120, 80, 133), (123, 120, 134, 133), (231, 120, 242, 133),
             (158, 127, 173, 134), (193, 127, 208, 134)],
    "lamp": [],  # filled in below: the whole street lamp
}
# The string of bulbs over the Music Hall stage, by the middle of each bulb.
BULBS = {"music": [(x, y) for x, y in zip((53, 62, 70, 79, 87, 96, 104, 113, 122, 130, 138, 146, 155),
                                         (113, 116, 118, 120, 121, 122, 122, 122, 121, 120, 118, 116, 113))]}

# Gold lattice over glass: only the yellow glass changes, so the fretwork stays.
LATTICE = {"food": [(29, 118, 66, 153)]}
# Red paper lanterns: the glowing middle turns back into red paper.
PAPER = {"food": [(x - 7, 93, x + 8, 108) for x in (37, 63, 93, 162, 192, 218)]}


def lit(r, g, b):
    """True for the warm, bright pixels that read as light."""
    return r >= 190 and r > b and g >= 90


def glass(ramp, r, g, b):
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    return ramp[0 if lum < 135 else 1 if lum < 165 else 2 if lum < 200 else 3]


def repaint(px, size, box, ramp):
    for y in range(box[1], min(box[3], size[1])):
        for x in range(box[0], min(box[2], size[0])):
            r, g, b, a = px[x, y]
            if a and lit(r, g, b):
                px[x, y] = (*glass(ramp, r, g, b), a)


def lattice(px, box):
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = px[x, y]
            if a and lit(r, g, b) and g >= 165:
                px[x, y] = (*glass(WINDOW, r, g, b), a)


def paper(px, box):
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = px[x, y]
            if a and r >= 190 and g >= 80 and b < 120:
                px[x, y] = (int(r * 0.74), int(g * 0.34), int(b * 0.7), a)


def bulb(px, cx, cy):
    """An unlit bulb: pale glass in the middle, and the orange halo around it dimmed."""
    for y in range(cy - 3, cy + 4):
        for x in range(cx - 3, cx + 4):
            r, g, b, a = px[x, y]
            if abs(x - cx) <= 1 and abs(y - cy) <= 1 and g >= 150:
                px[x, y] = (*((214, 220, 228) if y <= cy else (158, 168, 184)), a)
            elif r >= 170 and g >= 70:
                px[x, y] = (int(r * 0.72), int(g * 0.62), b, a)


for name, season in [(n, s) for n in sorted(set(WINDOWS) | set(LANTERNS)) for s in ("", "-winter")]:
    img = Image.open(SPRITES / f"{name}{season}.png").convert("RGBA")
    px = img.load()
    for box in WINDOWS.get(name, []):
        repaint(px, img.size, box, WINDOW)
    for box in LANTERNS.get(name, []) or ([(0, 0, *img.size)] if name == "lamp" else []):
        repaint(px, img.size, box, LANTERN)
    for box in LATTICE.get(name, []):
        lattice(px, box)
    for box in PAPER.get(name, []):
        paper(px, box)
    for centre in BULBS.get(name, []):
        bulb(px, *centre)
    img.save(SPRITES / f"{name}{season}-day.png", optimize=True)
    print(f"{name}{season}-day.png")
