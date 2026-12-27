"""
Builds the motorcycle sheets for src/town/rideables.ts from painted art.

  src/town/sprites/moto-ride.png    Jonathan riding. 4 rows (down, left, right, up) of 4 frames.
  src/town/sprites/moto-parked.png  The empty bike. 4 rows of 1 frame.

Input: two folders of side.png (facing right), front.png and back.png on a flat light
background, generated with Higgsfield: one with the rider, one with the empty bike.
Left is the side view mirrored. The 4 ride frames are a 1 px body bob.
Cells are 64 x 64 sheet pixels, drawn at half size in the town like me.png.

Run: python3 scripts/make-motorcycle-sprites.py ride-art-dir parked-art-dir
Then: python3 scripts/animate-motorcycle-wheels.py   (turns the 4 ride frames into 6 with spinning wheels)
"""
import sys
from pathlib import Path
from PIL import Image

SPRITES = Path(__file__).resolve().parent.parent / "src/town/sprites"
CELL, FRAMES = 64, 4
ROW = {"d": 0, "l": 1, "r": 2, "u": 3}
WIDTH = {"side": 62, "front": 30, "back": 32}


def cut(path, tol=26):
    """The picture with its flat background made transparent, cropped to what is left."""
    a = Image.open(path).convert("RGBA")
    px = a.load()
    g = px[20, 20]
    for y in range(a.height):
        for x in range(a.width):
            r, gg, b, _ = px[x, y]
            if abs(r - g[0]) < tol and abs(gg - g[1]) < tol and abs(b - g[2]) < tol:
                px[x, y] = (0, 0, 0, 0)
    return a.crop(a.getbbox())


def cell(img, kind, bob=0):
    w = WIDTH[kind]
    img = img.resize((w, round(w * img.height / img.width)), Image.BOX)
    out = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
    out.alpha_composite(img, ((CELL - w) // 2, CELL - img.height - 1 + bob))
    return out


def sheet(src, cols):
    art = {k: cut(Path(src) / f"{k}.png") for k in ("side", "front", "back")}
    out = Image.new("RGBA", (CELL * cols, CELL * 4), (0, 0, 0, 0))
    for c in range(cols):
        bob = -1 if c % 2 else 0
        side = cell(art["side"], "side", bob)
        out.alpha_composite(cell(art["front"], "front", bob), (c * CELL, ROW["d"] * CELL))
        out.alpha_composite(side.transpose(Image.FLIP_LEFT_RIGHT), (c * CELL, ROW["l"] * CELL))
        out.alpha_composite(side, (c * CELL, ROW["r"] * CELL))
        out.alpha_composite(cell(art["back"], "back", bob), (c * CELL, ROW["u"] * CELL))
    return out


if __name__ == "__main__":
    sheet(sys.argv[1], FRAMES).quantize(128, method=Image.FASTOCTREE, dither=Image.NONE).save(SPRITES / "moto-ride.png")
    sheet(sys.argv[2], 1).quantize(128, method=Image.FASTOCTREE, dither=Image.NONE).save(SPRITES / "moto-parked.png")
    print("wrote moto-ride.png and moto-parked.png")
