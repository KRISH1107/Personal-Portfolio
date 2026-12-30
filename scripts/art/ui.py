"""Stage 3: 9-slice panel frames, favicon and social card.

Usage: python3 scripts/art/ui.py
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
import io

A = "public/art/"
N, CUT = 24, 4


def frame(name, light, dark, fill, inner=None, outline=(0, 6, 28)):
    a = np.zeros((N, N, 4), np.uint8)
    for y in range(N):
        for x in range(N):
            cx, cy = min(x, N - 1 - x), min(y, N - 1 - y)
            d = min(cx, cy, cx + cy - CUT)
            top_left = y < N / 2
            if d < 0:
                continue
            if d == 0:
                c = outline
            elif d <= 2:
                c = light if top_left else dark
            elif d <= 3 and inner:
                c = inner
            else:
                c = fill
            a[y, x] = (*c, 255)
    Image.fromarray(a).resize((N * 4, N * 4), 0).save(f"{A}{name}.png", optimize=True)


NAVY = (0, 17, 62)
frame("frame-hud", (150, 170, 226), (104, 128, 200), NAVY)
frame("frame-card", (92, 128, 226), (66, 98, 200), NAVY)
frame("frame-card-hot", (255, 226, 140), (232, 176, 84), (4, 28, 92))
frame("frame-btn", (240, 246, 255), (222, 232, 255), (0, 20, 78), inner=(32, 96, 226))
frame("frame-btn-hot", (255, 236, 170), (255, 214, 120), (10, 52, 150), inner=(64, 146, 255))


# ---- 24x24 item sprites for project and hobby panels
INK = (6, 10, 34)


def sprite(name, paint):
    im = Image.new("RGBA", (24, 24))
    paint(ImageDraw.Draw(im))
    im.resize((96, 96), 0).save(f"{A}item-{name}.png", optimize=True)


def ball(d):
    d.ellipse((1, 1, 18, 18), fill=(226, 116, 44), outline=INK)
    d.arc((3, 3, 14, 14), 180, 270, fill=(255, 176, 96))
    d.line((9, 2, 9, 17), fill=INK)
    d.line((2, 9, 17, 9), fill=INK)
    d.arc((-6, 2, 5, 17), 290, 70, fill=INK)
    d.arc((13, 2, 25, 17), 110, 250, fill=INK)
    for x, h, c in ((13, 4, (70, 146, 240)), (16, 7, (92, 176, 255)), (19, 11, (150, 214, 255))):
        d.rectangle((x - 1, 21 - h, x + 3, 23), fill=INK)
        d.rectangle((x, 22 - h, x + 2, 22), fill=c)


def receipt(d):
    d.rectangle((4, 1, 18, 21), fill=INK)
    d.rectangle((5, 2, 17, 20), fill=(250, 240, 214))
    for x in range(5, 18, 4):
        d.polygon([(x, 21), (x + 1, 22), (x + 2, 21)], fill=(250, 240, 214))
    for y, w in ((5, 8), (8, 6), (15, 7)):
        d.line((7, y, 7 + w - 2, y), fill=(120, 116, 150))
        d.line((15, y, 16, y), fill=(196, 92, 80))
    for x in range(5, 18, 3):
        d.point([(x, 11), (x + 1, 11)], fill=(66, 104, 214))
    d.ellipse((13, 13, 22, 22), fill=(248, 200, 84), outline=INK)
    d.line((17, 15, 17, 20), fill=(176, 116, 30))
    d.line((18, 15, 18, 20), fill=(255, 236, 160))


def pose(d):
    d.rectangle((1, 1, 22, 22), fill=INK)
    d.rectangle((2, 2, 21, 21), fill=(14, 40, 112))
    for a in ((3, 3, 6, 3), (3, 3, 3, 6), (17, 3, 20, 3), (20, 3, 20, 6), (3, 20, 6, 20), (3, 17, 3, 20),
              (17, 20, 20, 20), (20, 17, 20, 20)):
        d.line(a, fill=(110, 190, 255))
    d.ellipse((14, 2, 18, 6), fill=(236, 126, 52))
    d.ellipse((8, 6, 12, 10), fill=(246, 190, 152))
    w = (240, 244, 255)
    d.line((10, 10, 10, 15), fill=w, width=2)
    d.line((10, 11, 14, 10), fill=w)
    d.line((14, 10, 15, 7), fill=w)
    d.line((10, 15, 7, 19), fill=w)
    d.line((10, 15, 13, 19), fill=w)
    d.point([(10, 11), (14, 10), (15, 7), (10, 15), (7, 19), (13, 19)], fill=(96, 240, 150))


def window(d):
    d.rectangle((1, 2, 22, 21), fill=INK)
    d.rectangle((2, 3, 21, 5), fill=(92, 128, 226))
    d.point([(3, 4), (5, 4), (7, 4)], fill=(255, 240, 200))
    d.rectangle((2, 6, 21, 20), fill=(70, 58, 150))
    d.rectangle((2, 12, 21, 15), fill=(236, 142, 112))
    d.ellipse((15, 10, 19, 14), fill=(255, 232, 170))
    d.rectangle((2, 16, 21, 20), fill=(28, 92, 74))
    d.rectangle((8, 9, 12, 18), fill=(196, 160, 152))
    d.line((8, 7, 8, 18), fill=(230, 200, 180))
    d.line((12, 7, 12, 18), fill=(150, 116, 130))
    d.rectangle((10, 11, 10, 13), fill=INK)
    d.rectangle((10, 16, 10, 18), fill=(255, 200, 96))


def globe(d):
    d.ellipse((2, 1, 20, 19), fill=(44, 116, 222), outline=INK)
    d.polygon([(5, 5), (10, 4), (11, 8), (8, 11), (5, 9)], fill=(92, 180, 104))
    d.polygon([(12, 9), (17, 8), (18, 12), (14, 16), (12, 13)], fill=(92, 180, 104))
    d.arc((4, 3, 14, 13), 180, 260, fill=(170, 220, 255))
    d.arc((1, 0, 22, 21), 20, 160, fill=(240, 194, 92))
    d.line((8, 22, 14, 22), fill=(240, 194, 92))


def trophy(d):
    g, h, s = (244, 190, 72), (255, 236, 160), (190, 120, 40)
    d.arc((1, 3, 9, 11), 60, 300, fill=s)
    d.arc((14, 3, 22, 11), 240, 120, fill=s)
    d.polygon([(6, 1), (17, 1), (16, 10), (13, 13), (10, 13), (7, 10)], fill=g, outline=INK)
    d.line((8, 3, 9, 9), fill=h)
    d.rectangle((11, 13, 12, 17), fill=s)
    d.rectangle((7, 18, 16, 21), fill=(66, 98, 200), outline=INK)


for n, f in {"nba-predict": ball, "receipt-splitter": receipt, "basketball-form-analyzer": pose,
             "portfolio": window, "travel": globe, "sports": trophy}.items():
    sprite(n, f)


def layer(n):
    return Image.open(f"{A}{n}.webp").convert("RGBA")


def font(path, size):
    f = TTFont(path)
    f.flavor = None
    b = io.BytesIO()
    f.save(b)
    b.seek(0)
    return ImageFont.truetype(b, size)


im = Image.new("RGBA", (1672, 940))
im.alpha_composite(layer("sky"))
im.alpha_composite(layer("clouds").crop((0, 0, 1672, 244)))
im.alpha_composite(layer("campus@2x"))
im.alpha_composite(layer("lights-1"))
im.alpha_composite(layer("banner").crop((0, 0, 82, 136)), (322, 588))
im.alpha_composite(layer("krish-back").crop((0, 0, 192, 360)).resize((96, 180), 0), (788, 568))
im.convert("RGB").save("design/scene-preview.png", optimize=True)
og = im.crop((36, 60, 1236, 690))
d = ImageDraw.Draw(og)
d.fontmode = "1"
for off, col in ((4, (0, 8, 36)), (0, (255, 246, 223))):
    d.text((64 + off, 236 + off), "Krish Patel", font=font("app/fonts/quad-slab.woff2", 88), fill=col)
    d.text((66 + off, 340 + off), "CS + Statistics at Duke University", font=font("app/fonts/quad-slab-text.woff2", 32), fill=col)
og.convert("RGB").quantize(200, dither=0).save("app/opengraph-image.png", optimize=True)

face = layer("avatar").crop((0, 0, 148, 172)).resize((37, 43), 0)
ic = Image.new("RGBA", (40, 40), (*NAVY, 255))
ic.alpha_composite(face.crop((0, 0, 37, 38)), (2, 2))
ic.resize((160, 160), 0).save("app/icon.png", optimize=True)
ic.resize((48, 48), Image.Resampling.LANCZOS).save("app/favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)])
print("sky top", layer("sky").getpixel((5, 0)), layer("sky").getpixel((5, 60)))
