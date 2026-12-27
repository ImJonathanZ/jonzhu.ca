"""
Gives the motorcycle's wheels a spin: rewrites src/town/sprites/moto-ride.png with 6 frames per row.

Run it after make-motorcycle-sprites.py (or on its own: it only reads frame 0 of each row, so it can
be run again and again). Needs Pillow.

  python3 scripts/animate-motorcycle-wheels.py [preview.png]

For the side rows the painted insides of both wheels are cleared and six spokes and a hub drawn in
their place, turned another 20 degrees each frame (clockwise when the bike faces right), so the wheels
roll as the bike moves. The tyre and rim stay as painted, and the top of each wheel is left alone
because the fairing covers it. The 1 px body bob is the same as before.
The front and back views (down, up) just get the bob.
"""
import math
import sys
from pathlib import Path
from PIL import Image

SPRITES = Path(__file__).resolve().parent.parent / "src/town/sprites"
CELL, FRAMES, SPOKES = 64, 6, 6
STEP = 20  # degrees a frame: 6 frames turn the wheel 120 degrees, exactly two spoke gaps, so the loop is seamless
ROW = {"d": 0, "l": 1, "r": 2, "u": 3}
WHEELS = [(11, 53), (54, 53)]  # centres, in cell pixels, of the rear and front wheel facing right
HUB, RIM_IN = 1.6, 6.8  # radius of the hub, and of the space inside the rim that the spokes cross
SPOKE = (172, 182, 190, 255)
FAIRING = 49  # rows above this are covered by the bike's body


def spun(cell, degrees):
    """The cell with both wheels redrawn `degrees` round: the painted insides are cleared and six spokes
    and a hub put in their place (the tyre and rim stay as painted)."""
    out = cell.copy()
    for cx, cy in WHEELS:
        for y in range(cy - 10, cy + 11):
            for x in range(cx - 10, cx + 11):
                if y >= FAIRING and math.hypot(x - cx, y - cy) <= RIM_IN:
                    out.putpixel((x, y), (0, 0, 0, 0))
        for k in range(SPOKES):
            a = math.radians(degrees + k * 360 / SPOKES)
            for i in range(int(HUB * 2), int(RIM_IN * 2) + 1):
                t = i / 2
                x, y = round(cx + t * math.cos(a)), round(cy + t * math.sin(a))
                if y >= FAIRING:
                    out.putpixel((x, y), SPOKE)
        for y in range(cy - 2, cy + 3):
            for x in range(cx - 2, cx + 3):
                if y >= FAIRING and math.hypot(x - cx, y - cy) <= HUB:
                    out.putpixel((x, y), (34, 36, 44, 255))
    return out


def bob(cell, dy):
    out = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    out.alpha_composite(cell, (0, dy))
    return out


def main(preview=None):
    path = SPRITES / "moto-ride.png"
    src = Image.open(path).convert("RGBA")
    out = Image.new("RGBA", (CELL * FRAMES, CELL * 4), (0, 0, 0, 0))
    for d, row in ROW.items():
        base = src.crop((0, row * CELL, CELL, (row + 1) * CELL))
        if d in "lr":
            right = base if d == "r" else base.transpose(Image.FLIP_LEFT_RIGHT)
        for c in range(FRAMES):
            if d in "lr":
                cell = spun(right, c * STEP)
                if d == "l":
                    cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
            else:
                cell = base
            out.alpha_composite(bob(cell, -1 if c % 2 else 0), (c * CELL, row * CELL))
    if preview:
        bg = Image.new("RGBA", out.size, (90, 160, 80, 255))
        bg.alpha_composite(out)
        bg.resize((out.width * 3, out.height * 3), Image.NEAREST).save(preview)
    out.quantize(128, method=Image.FASTOCTREE, dither=Image.NONE).save(path)
    print(f"wrote {path.name} with {FRAMES} frames per row")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
