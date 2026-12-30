"""Stage 2: clean plate -> layered sprites used by the site (public/art).

Usage: python3 scripts/art/layers.py <work-dir>
"""
import sys
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter

WORK, OUT = sys.argv[1], "public/art"
W, H = 836, 470
g = np.asarray(Image.open(f"{WORK}/grid.png").convert("RGB"))
plate = np.asarray(Image.open(f"{WORK}/plate.png").convert("RGB")).copy()
yy, xx = np.mgrid[0:H, 0:W]


def save(arr, name, scales=(2,), colors=None):
    im = Image.fromarray(arr.astype(np.uint8))
    if colors:
        a = np.asarray(im)
        rgb = Image.fromarray(a[..., :3]).quantize(colors, kmeans=4, dither=0).convert("RGB")
        im = Image.fromarray(np.dstack([np.asarray(rgb), a[..., 3]]) if a.shape[2] == 4 else np.asarray(rgb))
    for s in scales:
        big = im.resize((im.width * s, im.height * s), Image.Resampling.NEAREST)
        big.save(f"{OUT}/{name}{'' if len(scales) == 1 else f'@{s}x'}.webp", lossless=True, quality=100, method=6)


# ---------------------------------------------------------------- land mask
SPANS = [(63, 66, 468, 469), (67, 68, 467, 470), (69, 71, 466, 470), (72, 75, 466, 471),
         (76, 77, 465, 472), (78, 83, 465, 472), (84, 89, 464, 472),
         (84, 85, 479, 480), (86, 87, 478, 480), (88, 89, 477, 481),
         (63, 63, 491, 491), (64, 68, 490, 492), (69, 70, 489, 492), (71, 73, 489, 493),
         (74, 76, 488, 493), (77, 78, 488, 494), (79, 86, 487, 494), (87, 89, 487, 494),
         (90, 118, 464, 495),
         (92, 94, 781, 781), (95, 95, 779, 781), (96, 96, 778, 782), (97, 98, 777, 784),
         (99, 99, 776, 786), (100, 118, 772, 786), (110, 118, 159, 171)]
land = yy >= 116
for x in range(W):
    y = 116
    while y > 92 and not (plate[y - 1, x, 0] > 112 and plate[y - 1, x, 0] > plate[y - 1, x, 2] * 0.72):
        y -= 1
    if 562 < x < 606:  # sun disc and its glow on the ridge
        y = 109
    land[max(y, 101):, x] = True
for a, b, l, r in SPANS:
    land[a:b + 1, l:r + 1] = True

# ---------------------------------------------------------------- sky + clouds
sky = plate[:122].astype(int).copy()
lm = land[:122]
halo = cv2.dilate(lm.astype(np.uint8), np.ones((3, 5), np.uint8)) > 0
halo &= (yy[:122] < 100)
bad = lm | halo
for y in range(122):
    ok = np.flatnonzero(~bad[y])
    if len(ok) < W * 0.35:
        sky[y] = sky[y - 1]
        continue
    for x in np.flatnonzero(bad[y]):
        d = 28 if y < 100 else 0
        c = ok[np.abs(ok - (x - d if x < 480 or 600 < x < 781 else x + d)).argmin()]
        sky[y, x] = sky[y, c]
sun = ((xx[:122] - 583) / 30.0) ** 2 + ((yy[:122] - 104) / 17.0) ** 2 < 1
base = np.zeros_like(sky)
for y in range(122):
    row = np.concatenate([sky[y, 200::-1], sky[y], sky[y, :-201:-1]])
    m = np.stack([median_filter(row[:, c], 181) for c in range(3)], 1)[201:201 + W]
    base[y] = (m // 5) * 5
for y in range(0, 122, 4):  # flat colour bands
    base[y:y + 4] = np.median(base[y:y + 4], 0)
diff = np.abs(sky - base).sum(-1)
cloud = (diff > 40) & ~sun & ~bad
cloud[108:] = False
cloud = cv2.morphologyEx(cloud.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((1, 3), np.uint8)) > 0
n, lab, st, _ = cv2.connectedComponentsWithStats(cloud.astype(np.uint8), connectivity=4)
edge = np.zeros(n, bool)
edge[np.unique(np.concatenate([lab[:, 0], lab[:, -1]]))] = True
cloud &= (st[lab, cv2.CC_STAT_AREA] >= 6) & (st[lab, cv2.CC_STAT_HEIGHT] > 1) & ~(edge & (st[:, cv2.CC_STAT_HEIGHT] > 6))[lab]
base[:12] = np.median(base[:12], axis=1)[:, None]  # flat top so tall screens can extend it
# the sun sits in front of the drifting clouds, so bake its disc into the campus layer
disc = sun & (sky[..., 0] > 236) & (sky[..., 1] > 190)
land[:122] |= disc
save(base, "sky", (2,), 96)
cl = np.dstack([sky, cloud * 255])
cl[~cloud] = 0
save(np.concatenate([cl, cl[:, ::-1]], 1), "clouds", (2,), 96)

# ---------------------------------------------------------------- campus
campus = np.dstack([plate, land * 255])
campus[~land] = 0
save(campus, "campus", (2, 4), 255)

# ---------------------------------------------------------------- window lights
p = plate.astype(int)
warm = (p[..., 0] > 205) & (p[..., 1] > 140) & (p[..., 0] - p[..., 2] > 62) & (yy > 118) & (yy < 352)
n, lab, st, _ = cv2.connectedComponentsWithStats(warm.astype(np.uint8), connectivity=8)
rng = np.random.default_rng(3)
grp = rng.integers(0, 3, n)
for k in range(3):
    m = warm & (grp[lab] == k)
    ring = (cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0) & ~m
    L = np.zeros((H, W, 4))
    L[ring] = (255, 176, 84, 60)
    L[m] = (255, 236, 168, 235)
    save(L, f"lights-{k + 1}")

# ---------------------------------------------------------------- banner cloth: 8-frame wave
src = np.asarray(Image.open(f"{WORK}/cloth.png").convert("RGB")).astype(float)
ch, cw = src.shape[:2]
mask = np.zeros((ch, cw), np.uint8)
cv2.fillPoly(mask, [np.array([[1, 1], [34, 9], [34, 59], [22, 57], [1, 54]])], 1)
F = 8
sheet = np.zeros((ch + 6, (cw + 4) * F, 4))
for f in range(F):
    ph = 2 * np.pi * f / F
    for x in range(cw):
        for y in range(ch):
            # cloth hangs from the slanted rod: free towards the bottom
            k = (y / ch) ** 1.3
            dx = round(2.0 * k * np.sin(ph - y / 13.0))
            dy = round(1.3 * k * np.sin(ph - x / 7.0 + 1))
            sx, sy = x - dx, y - dy
            if 0 <= sx < cw and 0 <= sy < ch and mask[sy, sx]:
                shade = 1 + 0.20 * k * np.sin(ph - x / 5.0 - y / 16.0)
                sheet[y + 2, f * (cw + 4) + x + 2] = (*np.clip(src[sy, sx] * shade, 0, 255), 255)
save(sheet, "banner")

# ---------------------------------------------------------------- hero character: 3-frame breathing idle
c = np.asarray(Image.open(f"{WORK}/char.png")).copy()
h, w = c.shape[:2]


def breathe(a, cut):
    b = a.copy()
    b[1:cut + 1] = a[:cut]
    b[0] = 0
    return b


inhale = c
mid = breathe(c, 34)      # head settles first
low = breathe(c, 60)      # then shoulders
save(np.concatenate([inhale, mid, low], 1), "krish-back", (4,))


# ---------------------------------------------------------------- UI illustrations
def cut(box, tol=26):
    a = g[box[1]:box[3], box[0]:box[2]].copy()
    ref = np.array([0, 17, 62])
    near = (np.abs(a.astype(int) - ref).sum(-1) < tol).astype(np.uint8)
    n, lab = cv2.connectedComponents(near, connectivity=4)
    edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    edge.discard(0)
    return np.dstack([a, np.where(np.isin(lab, list(edge)), 0, 255)])


for name, box in {"icon-skills": (434, 390, 488, 438), "icon-about": (624, 394, 660, 431)}.items():
    save(cut(box), name, (4,))
chapel = np.dstack([g[377:438, 50:110], np.full((61, 60), 255)])
light = chapel[..., 0] > 88
chapel[:8][~light[:8]] = 0
chapel[8:11][~light[8:11]] = (*g[389, 52], 255)
save(chapel, "icon-projects", (4,))

books = cut((243, 389, 299, 439))
r, b = books[..., 0].astype(int), books[..., 2].astype(int)
by, bx = np.mgrid[0:50, 0:56]
books[(by < 32) & (r < 24) & (b - books[..., 1] > 26) & (bx + by < 34)] = 0
save(books, "icon-experience", (4,))

face = cut((35, 50, 72, 93))
shut = face.copy()
for l, r_ in ((11, 17), (22, 28)):
    shut[22:27, l:r_] = (246, 190, 152, 255)
    shut[25, l:r_] = (52, 22, 24, 255)
save(np.concatenate([face, shut], 1), "avatar", (4,))
