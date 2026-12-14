"""Build public/fonts/pixelify-sans-clear.woff2, the title font.

Pixelify Sans (SIL OFL 1.1) is a lovely pixel face, but at title sizes its
2 and Z have a closed lower left stroke and its z has a hairline diagonal,
so all three read as 8. In e, s, B, G, S, 3, 5, 6, 8 and 9 the counters are one
pixel tall and fill in. This redraws those glyphs on the font's own pixel grid,
with a clear stepped diagonal and open counters, and keeps every other glyph.

Usage (needs: pip install fonttools brotli):
  curl -Lo pixelify.woff2 https://fonts.gstatic.com/s/pixelifysans/v3/CHylV-3HFUT7aC4iv1TxGDR9Jn0Eiw.woff2
  python scripts/build-title-font.py pixelify.woff2 public/fonts/pixelify-sans-clear.woff2

The input is the Latin subset of the variable font Google Fonts serves; the
output is a static Bold (wght 700) instance renamed to Pixelify Sans Clear.
"""
import sys

from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FAMILY = "Pixelify Sans Clear"

# Each glyph is a list of filled pixel blocks (x0, y0, x1, y1) in font units,
# using the same column and row edges as the original Bold glyphs.
TOP = (149, 528, 453, 638)
MID = (188, 264, 453, 374)
BOT = (149, -11, 453, 99)
L_UP = (61, 374, 188, 580)
R_UP = (415, 374, 542, 580)
L_LO = (61, 32, 188, 264)
R_LO = (415, 32, 542, 264)

GLYPHS = {
    "two": [
        (149, 501, 453, 638),  # top bar
        (61, 416, 188, 552),  # hook on the left
        (414, 331, 542, 552),  # right side of the bowl
        (276, 246, 453, 346),  # diagonal step
        (149, 125, 326, 246),  # diagonal step
        (61, -11, 542, 125),  # flat base, open above on the left
    ],
    "Z": [
        (61, 501, 542, 638),
        (365, 381, 542, 501),
        (237, 246, 414, 381),
        (61, 125, 276, 246),
        (61, -11, 542, 125),
    ],
    "z": [
        (61, 331, 542, 467),
        (276, 228, 453, 331),
        (149, 125, 326, 228),
        (61, -11, 542, 125),
    ],
    "three": [TOP, (188, 264, 542, 374), BOT, (415, 32, 542, 580),
              (61, 430, 188, 580), (61, 32, 188, 170)],
    "five": [(61, 528, 542, 638), (61, 264, 188, 528), (188, 264, 453, 374),
             (415, 32, 542, 374), BOT, (61, 32, 188, 170)],
    # 6 and 9 keep their far end open, so they cannot be mistaken for an 8
    "six": [(149, 528, 542, 638), (61, 32, 188, 580), MID,
            (415, 32, 542, 374), BOT],
    "nine": [TOP, (61, 264, 188, 580), MID, (415, 32, 542, 580),
             (61, -11, 453, 99)],
    "eight": [TOP, (149, 264, 453, 374), BOT, L_UP, R_UP, L_LO, R_LO],
    "B": [(61, -11, 188, 638), (188, 528, 453, 638), (415, 374, 542, 580),
          (188, 264, 453, 374), (415, 32, 542, 264), (188, -11, 453, 99)],
    # C and c have no hooks, so the gap on the right stays wide and they differ from O
    "C": [(149, 528, 542, 638), (61, 32, 188, 580), (149, -11, 542, 99)],
    "c": [(149, 371, 542, 467), (61, 36, 188, 418), (149, -11, 542, 83)],
    # H has a flat middle bar: the original's raised bump makes it look like a W
    "H": [(61, -11, 188, 638), (414, -11, 542, 638), (188, 264, 414, 374)],
    "G": [TOP, (61, 32, 188, 580), BOT, (415, 32, 542, 374),
          (290, 264, 542, 374), (415, 430, 542, 580)],
    "e": [(149, 371, 453, 467), (61, 36, 188, 418), (415, 179, 542, 418),
          (188, 179, 542, 275), (149, -11, 542, 83)],
    "s": [(149, 371, 542, 467), (61, 243, 188, 403), (149, 179, 453, 275),
          (415, 51, 542, 211), (61, -11, 453, 83)],
    "S": [TOP, (415, 430, 542, 580), (61, 374, 188, 580), MID,
          (415, 32, 542, 264), (61, 32, 188, 170), BOT],
}


def outlines(blocks):
    """Merge blocks into clockwise contours, so touching blocks leave no seam."""
    xs = sorted({x for b in blocks for x in (b[0], b[2])})
    ys = sorted({y for b in blocks for y in (b[1], b[3])})
    edges = set()
    for x0, x1 in zip(xs, xs[1:]):
        for y0, y1 in zip(ys, ys[1:]):
            if not any(a <= x0 and x1 <= c and b <= y0 and y1 <= d for a, b, c, d in blocks):
                continue
            corners = [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
            for start, end in zip(corners, corners[1:] + corners[:1]):
                if (end, start) in edges:  # shared by two filled cells
                    edges.remove((end, start))
                else:
                    edges.add((start, end))

    def turn(a, b, c):  # below zero is a right turn
        return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])

    while edges:
        first = min(edges)
        edges.remove(first)
        loop = list(first)
        while loop[-1] != loop[0]:
            step = min((e for e in edges if e[0] == loop[-1]),
                       key=lambda e: turn(loop[-2], e[0], e[1]))
            edges.remove(step)
            loop.append(step[1])
        loop.pop()
        yield [p for i, p in enumerate(loop)  # drop points on straight runs
               if turn(loop[i - 1], p, loop[(i + 1) % len(loop)])]


def main(src: str, out: str) -> None:
    font = TTFont(src)
    if "fvar" in font:
        font = instantiateVariableFont(font, {"wght": 700})
    glyph_set = font.getGlyphSet()
    for name, blocks in GLYPHS.items():
        pen = TTGlyphPen(glyph_set)
        for first, *rest in outlines(blocks):
            pen.moveTo(first)
            for point in rest:
                pen.lineTo(point)
            pen.closePath()
        glyph = pen.glyph()
        glyph.recalcBounds(font["glyf"])
        font["glyf"][name] = glyph
    for record in font["name"].names:
        if record.nameID in (1, 16, 21):
            record.string = FAMILY
        elif record.nameID == 4:
            record.string = f"{FAMILY} Bold"
        elif record.nameID == 6:
            record.string = "PixelifySansClear-Bold"
    font.flavor = "woff2"
    font.save(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
