"""Build public/fonts/pixelify-sans-clear.woff2, the title font.

Pixelify Sans (SIL OFL 1.1) is a lovely pixel face, but at title sizes its
2 and Z have a closed lower left stroke and its z has a hairline diagonal,
so all three read as 8. This keeps every other glyph and redraws those three
on the font's own pixel grid with a clear stepped diagonal.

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
}


def main(src: str, out: str) -> None:
    font = TTFont(src)
    if "fvar" in font:
        font = instantiateVariableFont(font, {"wght": 700})
    glyph_set = font.getGlyphSet()
    for name, blocks in GLYPHS.items():
        pen = TTGlyphPen(glyph_set)
        for x0, y0, x1, y1 in blocks:  # clockwise outer contours
            pen.moveTo((x0, y0))
            pen.lineTo((x0, y1))
            pen.lineTo((x1, y1))
            pen.lineTo((x1, y0))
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
