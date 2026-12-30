"""Stage 1: concept art -> clean 836x470 pixel grid with every UI element painted out.

The concept is downsampled onto a true pixel grid (one art pixel = 2x2 concept
pixels) and the areas hidden behind UI are rebuilt with exemplar-based fill,
i.e. new pixels are only ever borrowed from the same art. Nothing of the
concept's interface survives: nav, HUD, copy and cards are real DOM.

Usage: python3 scripts/art/plate.py <work-dir>
"""
import sys
import cv2
import numpy as np
from PIL import Image

W, H = 836, 470
OUT = sys.argv[1]


def to_grid(img):
    """2x2 medoid: always an existing colour, so no blurry in-betweens."""
    a = np.asarray(img.convert("RGB")).astype(int)[: H * 2, : W * 2]
    b = a.reshape(H, 2, W, 2, 3).transpose(0, 2, 1, 3, 4).reshape(H, W, 4, 3)
    d = np.abs(b[:, :, :, None] - b[:, :, None]).sum(-1).sum(-1)
    return np.take_along_axis(b, d.argmin(-1)[:, :, None, None], 2)[:, :, 0].astype(np.uint8)


def exemplar_fill(img, hole, allowed, box, r=5, search=None):
    """Greedy exemplar inpainting. `hole` is filled from patches fully inside
    `allowed`; `search(y, x)` optionally limits the source rows/cols."""
    x0, y0, x1, y1 = box
    im = img.astype(np.float32)
    hole = hole.copy()
    conf = (~hole).astype(np.float32)
    n = 2 * r + 1
    ok = cv2.erode((allowed & ~hole).astype(np.uint8), np.ones((n, n), np.uint8),
                   borderType=cv2.BORDER_CONSTANT, borderValue=0).astype(bool)
    k3 = np.ones((3, 3), np.uint8)
    while hole[y0:y1, x0:x1].any():
        edge = hole & (cv2.dilate((~hole).astype(np.uint8), k3) > 0)
        edge[:y0] = edge[y1:] = False
        edge[:, :x0] = edge[:, x1:] = False
        c = cv2.boxFilter(conf, -1, (n, n), normalize=True, borderType=cv2.BORDER_CONSTANT)
        g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
        gr = np.abs(cv2.Sobel(g, -1, 1, 0)) + np.abs(cv2.Sobel(g, -1, 0, 1))
        gr[cv2.dilate(hole.astype(np.uint8), k3) > 0] = 0
        p = c * (8 + cv2.boxFilter(gr, -1, (n, n)))
        p[~edge] = -1
        y, x = np.unravel_index(p.argmax(), p.shape)
        cy, cx = min(max(y, r), H - r - 1), min(max(x, r), W - r - 1)
        s = np.s_[cy - r:cy + r + 1, cx - r:cx + r + 1]
        known = ~hole[s]
        sx0, sy0, sx1, sy1 = search(cy, cx) if search else (0, 0, W, H)
        sx0, sy0, sx1, sy1 = max(sx0, 0), max(sy0, 0), min(sx1, W), min(sy1, H)
        area = im[sy0:sy1, sx0:sx1]
        m = np.repeat(known[:, :, None], 3, 2).astype(np.float32)
        cost = cv2.matchTemplate(area, im[s], cv2.TM_SQDIFF, mask=m)
        good = ok[sy0 + r:sy1 - r, sx0 + r:sx1 - r]
        cost[~good] = np.inf
        by, bx = np.unravel_index(cost.argmin(), cost.shape)
        assert np.isfinite(cost[by, bx]), (cy, cx)
        src = im[sy0 + by:sy0 + by + n, sx0 + bx:sx0 + bx + n]
        h = hole[s]
        im[s][h] = src[h]
        conf[s][h] = c[y, x] * 0.98
        hole[s] = False
    return im.astype(np.uint8)


# Character silhouette, as inclusive spans per row (grid coordinates).
CHAR = {288: (416, 421), 289: (409, 425), 290: (410, 428), 291: (410, 429), 292: (410, 430),
        293: (409, 430), 294: (402, 432), 295: (402, 433), 296: (404, 432), 297: (404, 432),
        298: (404, 431), 299: (404, 431), 300: (403, 433), 305: (402, 435), 308: (403, 433),
        309: (403, 433), 310: (403, 432), 311: (403, 432), 312: (403, 432), 313: (404, 432),
        314: (406, 431), 315: (406, 430), 316: (408, 429), 317: (409, 428), 318: (409, 427),
        319: (408, 427), 320: (408, 428), 321: (406, 429), 322: (404, 430), 323: (403, 430),
        324: (403, 431), 334: (397, 435), 350: (401, 434), 351: (403, 433), 364: (405, 429)}
CHAR.update({y: (401, 435) for y in range(301, 305)})
CHAR.update({y: (402, 433) for y in (306, 307)})
CHAR.update({y: (402, 432) for y in (325, 326)})
CHAR.update({y: (401, 433) for y in range(327, 330)})
CHAR.update({y: (400, 434) for y in (330, 331)})
CHAR.update({y: (399, 435) for y in (332, 333)})
CHAR.update({y: (397, 437) for y in range(335, 350)})
CHAR.update({y: (406, 428) for y in range(352, 364)})
CHAR.update({y: (402, 431) for y in range(365, 370)})
CHAR.update({370: (406, 428)})


def main():
    g = to_grid(Image.open("design/concept.webp"))
    Image.fromarray(g).save(f"{OUT}/grid.png")
    out = g.copy()
    hole = np.zeros((H, W), bool)
    # --- sky: nav bar, both HUD panels, chapel and the far tower
    ui_top = hole.copy()
    ui_top[:35] = True
    ui_top[41:117, 19:208] = True
    ui_top[42:94, 664:824] = True
    # --- text + button
    text = hole.copy()
    t = g[150:240, 30:345].astype(int)
    bright = (t.min(-1) > 165) | ((t[..., 2] > 200) & (t[..., 0] < 110)) 
    text[150:240, 30:345] = bright
    text = cv2.dilate(text.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    text[244:280, 36:196] = True
    text[280:, :] = False
    # --- people and cloth
    char = hole.copy()
    for y, (a, b) in CHAR.items():
        char[y, a:b + 1] = True
    char_h = cv2.dilate(char.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    char_h[366:374, 398:436] = True
    cloth = hole.copy()
    cv = np.array([[163, 296], [199, 303], [199, 357], [163, 353]])
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [cv], 1)
    cloth = cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0
    cloth[:, :162] = False
    base = hole.copy()
    base[376:449, :] = True
    base[376:449, :26] = False
    base[376:449, 803:] = False
    everything = ui_top | text | char_h | cloth | base

    sky_ok = ~everything
    sky_ok[105:] = False
    sky_ok[60:, 458:502] = False
    sky_ok[80:, 566:600] = False
    sky_ok[90:, 768:790] = False
    # HUD: the sky part, matched from the same altitude so the colour bands line up
    for box, hol in (((664, 42, 824, 94), ui_top), ((19, 41, 208, 96), ui_top)):
        h = np.zeros((H, W), bool)
        h[box[1]:box[3], box[0]:box[2]] = True
        others = everything & ~h
        allow = sky_ok.copy()
        out2 = exemplar_fill(out, h, allow & ~others, box, 6,
                             lambda y, x: (0, y - 9, W, y + 10))
        out[h] = out2[h]
    # lower strip of the profile HUD: horizon + treeline
    h = np.zeros((H, W), bool)
    h[96:117, 19:208] = True
    allow = ~everything
    allow[:, 455:505] = False
    allow[:, 540:630] = False
    allow[:, 765:795] = False
    o = exemplar_fill(out, h, allow | ((np.arange(H)[:, None] < 96) & np.ones((H, W), bool)),
                      (19, 96, 208, 117), 4, lambda y, x: (0, y - 6, 456, y + 7))
    out[h] = o[h]
    # forest behind the headline
    allow = ~everything
    allow[:118] = False
    allow[290:] = False
    allow[:, 430:] = False
    allow[222:248, 360:385] = False  # lamp
    o = exemplar_fill(out, text, allow, (0, 118, 420, 290), 4, lambda y, x: (0, y - 45, 420, y + 46))
    out[text] = o[text]
    # banner, then character (lawn + parapet)
    allow = ~everything
    allow[355:] = False
    allow[:270] = False
    allow[:, 240:] = False
    o = exemplar_fill(out, cloth & (np.arange(H)[:, None] < 355), allow, (158, 290, 205, 355), 4,
                      lambda y, x: (0, 262, 240, 356))
    c = cloth & (np.arange(H)[:, None] < 355)
    out[c] = o[c]
    allow = ~everything
    o = exemplar_fill(out, char_h, allow, (392, 283, 442, 376), 4,
                      lambda y, x: (300, y - 12, 640, y + 13))
    out[char_h] = o[char_h]

    # --- terrace below the parapet (only ever seen around/behind the cards)
    rng = np.random.default_rng(7)
    face = np.zeros((44, W, 3))
    y = 0
    row = 0
    while y < 44:
        x = -rng.integers(0, 30)
        rh = 11
        while x < W:
            w = int(rng.integers(24, 46))
            col = np.array([50, 46, 98]) * (0.8 + 0.3 * rng.random()) * (1 - y / 95)
            a, b = max(x, 0), min(x + w, W)
            if b > a:
                face[y:y + rh, a:b] = col
                face[y:y + 1, a:b] = col * 1.25
                face[y + rh - 1:y + rh, a:b] = (14, 14, 48)
                face[y:y + rh, max(b - 1, 0):b] = (16, 16, 52)
                for _ in range(5):
                    px, py = rng.integers(a, b), y + rng.integers(2, rh - 2)
                    face[py:py + 1, px:px + rng.integers(2, 6)] = col * rng.choice([0.85, 1.14])
            x += w
        y += rh
        row += 1
    out[376:420] = face[:, :W].astype(np.uint8)
    path = cv2.resize(out[449:470], (W, 29), interpolation=cv2.INTER_NEAREST)
    out[420:449] = path
    out[420:423] = (out[420:423] * 0.45).astype(np.uint8)
    out[376:379] = (out[376:379] * 0.6).astype(np.uint8)
    out[376:449, :26], out[376:449, 803:] = g[376:449, :26], g[376:449, 803:]
    # overgrown sides
    side = np.zeros((H, W), bool)
    yy, xx = np.mgrid[0:H, 0:W]
    wob = (6 * np.sin(yy / 5.0) + 4 * np.sin(yy / 2.3 + 1)).astype(int)
    side[376:449] = ((xx < 62 + wob + (yy - 376) * 1.6) | (xx > 786 + wob - (yy - 376) * 2.0))[376:449]
    side[:, :26] = False
    side[:, 803:] = False
    allow = ~everything
    allow[:, 60:795] = False
    allow[448:, 0:200] = True
    allow[448:, 640:] = True
    allow[:330] = False
    o = exemplar_fill(out, side, allow, (0, 376, W, 449), 3, lambda y, x: (0, 330, W, H))
    out[side] = o[side]

    # sky above the frame's nav bar: continue the bands upward, reuse cloud shapes
    ref = out[35:69].astype(int)
    ref[20:, 458:502] = ref[20:, 508:552]  # chapel spires
    ref = ref[:, ::-1]
    ref = np.roll(ref, 250, 1)[::-1]
    med_src = np.median(out[35:69].reshape(34, -1, 3), axis=1)[::-1]
    top = np.array([33, 38, 112])
    low = np.median(out[35:38].reshape(-1, 3), 0)
    t = (np.arange(34) // 5 * 5 / 33.0)[:, None]
    grad = top * (1 - t) + low * t
    out[:34] = np.clip(grad[:, None] + (ref - med_src[:, None]) * 0.75, 0, 255).astype(np.uint8)
    out[34] = out[35]
    Image.fromarray(out).save(f"{OUT}/plate.png")
    a = np.zeros((H, W), np.uint8)
    for y, (l, r) in CHAR.items():
        a[y, l:r + 1] = 255
    a[350:352, 405] = 0
    a[350:352, 429:431] = 0
    a[356:364, 417] = 0
    Image.fromarray(np.dstack([g, a])).crop((394, 284, 442, 374)).save(f"{OUT}/char.png")
    Image.fromarray(g).crop((163, 296, 200, 358)).save(f"{OUT}/cloth.png")


main()
