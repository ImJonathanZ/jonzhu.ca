"""
Turns a generated 4 x 4 walk sheet (rows: down, left, right, up; 4 frames each, on a flat
light background) into src/town/sprites/me.png: 4 columns x 4 rows of 48 x 60 cells.

Run: python3 scripts/make-walk-sheet.py path/to/walk.png
"""
import sys
from collections import deque
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "src/town/sprites/me.png"
CW, CH, TOP_H = 48, 60, 54
# Slimmer: the head keeps most of its width, the body is narrowed more (fractions of the original width).
HEAD_W, BODY_W, HEAD_FRAC = 0.94, 0.80, 0.42


def knock_out(cell, tol=34):
    """Flood fill the background from the cell's border, so greens inside the art survive."""
    a = cell.convert("RGBA")
    px = a.load()
    ref = px[2, 2][:3]
    seen = set()
    q = deque((x, y) for x in range(a.width) for y in (0, a.height - 1))
    q.extend((x, y) for y in range(a.height) for x in (0, a.width - 1))
    while q:
        x, y = q.popleft()
        if (x, y) in seen or not (0 <= x < a.width and 0 <= y < a.height):
            continue
        seen.add((x, y))
        r, g, b, _ = px[x, y]
        if abs(r - ref[0]) + abs(g - ref[1]) + abs(b - ref[2]) > tol * 2 and (x, y) not in {(x, y) for x in range(0)}:
            continue
        px[x, y] = (0, 0, 0, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return a


def slim(sp):
    """Narrow the figure: a head part and a body part, each squeezed sideways and re-centred."""
    cut = round(sp.height * HEAD_FRAC)
    head, body = sp.crop((0, 0, sp.width, cut)), sp.crop((0, cut, sp.width, sp.height))
    head = head.resize((round(head.width * HEAD_W), head.height), Image.BOX)
    body = body.resize((round(body.width * BODY_W), body.height), Image.BOX)
    out = Image.new("RGBA", (max(head.width, body.width), sp.height), (0, 0, 0, 0))
    out.alpha_composite(head, ((out.width - head.width) // 2, 0))
    out.alpha_composite(body, ((out.width - body.width) // 2, cut))
    return out


src = Image.open(sys.argv[1]).convert("RGB")
n = src.width // 4
cells = [[knock_out(src.crop((c * n, r * n, (c + 1) * n, (r + 1) * n))) for c in range(4)] for r in range(4)]
boxes = [[cl.getbbox() for cl in row] for row in cells]
tallest = max(b[3] - b[1] for row in boxes for b in row)
scale = TOP_H / tallest
sheet = Image.new("RGBA", (CW * 4, CH * 4), (0, 0, 0, 0))
for r in range(4):
    for c in range(4):
        x0, y0, x1, y1 = boxes[r][c]
        sp = cells[r][c].crop(boxes[r][c])
        sp = sp.resize((max(1, round(sp.width * scale)), max(1, round(sp.height * scale))), Image.BOX)
        sp = slim(sp)
        sheet.alpha_composite(sp, (c * CW + (CW - sp.width) // 2, r * CH + CH - 3 - sp.height))
sheet.quantize(128, method=Image.FASTOCTREE, dither=Image.NONE).save(OUT)
print("wrote", OUT, "scale", round(scale, 3))
