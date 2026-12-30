"""Builds the site's three pixel fonts by rasterising OFL faces onto a pixel grid.

Sources (SIL OFL 1.1): Zilla Slab (Mozilla), Share Tech (Carrois).
Usage: python3 scripts/art/fonts.py <dir containing source .ttf files>
"""
import sys
import numpy as np
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image, ImageDraw, ImageFont

SRC = sys.argv[1]
PX = 64
CHARS = [chr(c) for c in range(32, 127)] + list("©·×éñü–—‘’“”•…")
CUSTOM = {
    "→": ["....#...", ".....#..", "########", ".....#..", "....#..."],
    "←": ["...#....", "..#.....", "########", "..#.....", "...#...."],
    "↑": ["..#..", ".###.", "#.#.#", "..#..", "..#..", "..#..", "..#.."],
    "↓": ["..#..", "..#..", "..#..", "..#..", "#.#.#", ".###.", "..#.."],
    "▲": ["...#...", "..###..", ".#####.", "#######"],
    "▼": ["#######", ".#####.", "..###..", "...#..."],
}


def build(src, ppem, family, out, weight=400, track=0, embolden=False, fix=None):
    f = ImageFont.truetype(f"{SRC}/{src}", ppem)
    base = 40
    glyphs, metrics, cmap = {}, {}, {}

    def add(name, bitmap, adv, top):
        pen = TTGlyphPen(None)
        h, w = bitmap.shape
        for y in range(h):
            x = 0
            while x < w:
                if bitmap[y, x]:
                    x2 = x
                    while x2 < w and bitmap[y, x2]:
                        x2 += 1
                    yt, yb = (top - y) * PX, (top - y - 1) * PX
                    a, b = (x - 10) * PX, (x2 - 10) * PX
                    pen.moveTo((a, yb)); pen.lineTo((a, yt)); pen.lineTo((b, yt)); pen.lineTo((b, yb))
                    pen.closePath()
                    x = x2
                else:
                    x += 1
        glyphs[name] = pen.glyph()
        metrics[name] = (int(adv) * PX, 0)

    add(".notdef", np.ones((8, 14), bool) & (np.arange(14) >= 11), 6, 8)
    for ch in CHARS:
        im = Image.new("L", (ppem * 2 + 20, 80))
        d = ImageDraw.Draw(im)
        d.fontmode = "1"
        d.text((10, base), ch, font=f, fill=255, anchor="ls")
        a = np.asarray(im) > 0
        adv = max(1, round(f.getlength(ch))) + track
        if fix and ch in fix:
            rows = fix[ch]
            a = np.zeros_like(a)
            for i, r in enumerate(rows):
                for j, c in enumerate(r):
                    a[base - len(rows) + i, 11 + j] = c == "#"
            adv = len(rows[0]) + 2
        elif embolden and ch != " ":
            a = a | np.roll(a, 1, 1)
            adv += 1
        n = f"u{ord(ch):04X}"
        add(n, a, adv, base)
        cmap[ord(ch)] = n
    mid = round(ppem * 0.33)
    for ch, rows in CUSTOM.items():
        a = np.zeros((len(rows), 40), bool)
        for i, r in enumerate(rows):
            for j, c in enumerate(r):
                a[i, 11 + j] = c == "#"
        n = f"u{ord(ch):04X}"
        add(n, a, len(rows[0]) + 2, mid + (len(rows) + 1) // 2)
        cmap[ord(ch)] = n
    fb = FontBuilder(ppem * PX, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    gl = fb.font["glyf"]
    fb.setupHorizontalMetrics({k: (v[0], getattr(gl[k], "xMin", 0) or 0) for k, v in metrics.items()})
    asc, desc = round(ppem * 0.95) * PX, round(ppem * 0.25) * PX
    fb.setupHorizontalHeader(ascent=asc, descent=-desc)
    fb.setupNameTable({"familyName": family, "styleName": "Bold" if weight > 500 else "Regular",
                       "licenseDescription": "SIL Open Font License 1.1. Pixel derivative of an OFL typeface."})
    fb.setupOS2(sTypoAscender=asc, sTypoDescender=-desc, usWinAscent=asc, usWinDescent=desc, usWeightClass=weight)
    fb.setupPost()
    fb.font.flavor = "woff2"
    fb.save(out)


# Glyphs the rasteriser clogs at this size, redrawn by hand.
REGULAR = {
    "D": ["####..", "#...#.", *["#....#"] * 6, "#...#.", "####.."],
    "M": ["#.....#", "##...##", "##...##", "#.#.#.#", "#.#.#.#", "#..#..#", "#..#..#", *["#.....#"] * 3],
    "N": ["#....#", "##...#", "##...#", "#.#..#", "#.#..#", "#..#.#", "#..#.#", "#...##", "#...##", "#....#"],
    "W": [*["#.....#"] * 4, *["#..#..#"] * 3, "#.#.#.#", ".#...#.", ".#...#."],
    "m": ["######.", *["#..#..#"] * 6],
    "w": ["#.....#", "#.....#", "#..#..#", "#..#..#", "#.#.#.#", ".#...#.", ".#...#."],
}
BOLD = {
    "D": ["#####..", "##..##.", *["##...##"] * 6, "##..##.", "#####.."],
    "M": ["##.....##", "###...###", "####.####", "##.###.##", "##..#..##", *["##.....##"] * 5],
    "N": ["##...##", "###..##", "###..##", "####.##", "####.##", "##.####", "##.####", "##..###", "##..###", "##...##"],
    "W": [*["##.....##"] * 5, "##..#..##", "##.###.##", "####.####", "###...###", ".#.....#."],
    "m": ["#########.", *["##..##..##"] * 6],
    "w": ["##.....##", "##.....##", "##..#..##", "##.###.##", "####.####", ".##...##.", ".##...##."],
}
APOS = {"’": [".##", "###", "###", ".##", "##.", *["..."] * 10]}
build("zilla-slab-700.ttf", 22, "Quad Slab", "app/fonts/quad-slab.woff2", 700, track=1, fix=APOS)
build("zilla-slab-600.ttf", 19, "Quad Slab Text", "app/fonts/quad-slab-text.woff2", 600, track=1)
build("share-tech-400.ttf", 14, "Quad UI", "app/fonts/quad-ui.woff2", 400, fix=REGULAR)
build("share-tech-400.ttf", 14, "Quad UI", "app/fonts/quad-ui-bold.woff2", 700, embolden=True, fix=BOLD)
