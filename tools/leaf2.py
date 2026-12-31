# A spray of small leaves on thin twigs for the trees (first corner of the leaves picture). python tools/leaf2.py  (reads raw/leaves-before.webp, writes dist/t/real/leaves.webp)
import math, random, os, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT, S = 'raw/leaves-before.webp', 'dist/t/real/leaves.webp', 4
if not os.path.exists(SRC): Image.open(OUT).save(SRC, lossless=True)
im = Image.open(SRC).convert('RGBA'); n = 512 * S; r = random.Random(12); t = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(t); L = []
# fewer, bigger leaves in two rows along thin twigs, each with air round it: every leaf can be told from the next
def twig(x, y, a, l, w, k, z):
    m = max(4, int(l / 15)); px, py = x, y; sd = r.choice((-1, 1))
    for i in range(m):
        a += r.uniform(-.12, .12); qx, qy = px + math.cos(a) * l / m, py + math.sin(a) * l / m; d.line([px * S, py * S, qx * S, qy * S], fill=(82, 64, 42, 255), width=max(5, int(w * (1 - i / m * .6) * S))); px, py = qx, qy; sd = -sd
        if k and i > 0 and i % 2: twig(px, py, a + sd * r.uniform(.62, 1.0), l * r.uniform(.34, .50) * (1 - i / m * .45), w * .65, k - 1, z + r.uniform(-.25, .25))
        if i or not k: 
            for s in ((-1, 1) if r.random() < .55 else (sd,)): L.append((px, py, a + s * r.uniform(.62, 1.05), r.uniform(25, 36) * (1 - .22 * i / m), z + r.uniform(-.2, .2)))
    L.append((px, py, a, 31, z + .1))
for i in range(10): a = i / 10 * 6.283 + r.uniform(-.16, .16); q = r.uniform(4, 40); twig(256 + math.cos(a) * q, 256 + math.sin(a) * q, a, r.uniform(150, 196) - q * .6, 3.0, 1, r.random())
for i in range(9): a = i / 9 * 6.283 + r.uniform(-.3, .3); q = r.uniform(0, 26); twig(256 + math.cos(a + 2) * q, 256 + math.sin(a + 2) * q, a, r.uniform(62, 104), 2.2, 0, r.random())
L.sort(key=lambda q: q[4]); N = len(L)
for i, (x, y, a, l, z) in enumerate(L):
    k = i / N; w = l * r.uniform(.21, .27); c, s = math.cos(a), math.sin(a); lit = .26 + .74 * k ** 1.15 + r.uniform(-.08, .08); h = r.uniform(.205, .270) - (.055 if r.random() < .05 else 0); col = [int(255 * v) for v in colorsys.hsv_to_rgb(h, r.uniform(.58, .76), min(.60, .47 * lit + .05))]; hi = [min(255, int(v * 1.36 + 10)) for v in col]; ed = tuple(int(v * .50) for v in col)
    f = lambda u, v: ((x + (u * c - v * s)) * S, (y + (u * s + v * c)) * S); P = [(0, 0), (l * .12, w * .30), (l * .26, w * .80), (l * .46, w), (l * .66, w * .78), (l * .84, w * .36), (l, 0)]; B2 = -(w * .10)
    d.polygon([f(u, v) for u, v in P], fill=(*col, 255)); d.polygon([f(u, -v) for u, v in P], fill=(*hi, 255)); d.line([f(u, v) for u, v in P] + [f(u, -v) for u, v in P[::-1]], fill=(*ed, 255), width=int(S * .9)); d.line([f(0, 0), f(l * .94, 0)], fill=(*[int(v * .66) for v in col], 255), width=S)
    for u in (.28, .46, .64):
        for q in (-1, 1): d.line([f(l * u, 0), f(l * (u + .13), q * w * .62)], fill=(*[int(v * .82) for v in (col if q > 0 else hi)], 255), width=max(1, S // 2))
t = t.resize((512, 512), Image.LANCZOS); A = np.asarray(im).astype(float).copy(); A[:512, :512] = np.asarray(t)
f = A[512:, :512, :3]; g = f.mean(2, keepdims=True); A[512:, :512, :3] = np.clip(g + (f - g) * .86, 0, 255)           # flowers a little less neon
# under the clear parts lies the colour of the nearest leaves, so edges never go black
al = A[..., 3:] / 255.; col = A[..., :3] * al
for q in (0, 1):
    for p in (0, 1):
        ys, xs = slice(q * 512, q * 512 + 512), slice(p * 512, p * 512 + 512); a0, c0 = al[ys, xs, 0], col[ys, xs]; fill = np.zeros((512, 512, 3)); done = np.zeros((512, 512))
        for R in (2, 6, 18, 60):
            B = lambda m: np.asarray(Image.fromarray(m.astype(np.float32), 'F').filter(ImageFilter.BoxBlur(R))) if False else np.asarray(Image.fromarray(np.clip(m, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(R))).astype(float)
            w = B(a0 * 255) / 255; b = np.stack([B(c0[..., i]) for i in range(3)], -1); ok = (w > .03) & (done == 0); fill[ok] = b[ok] / w[ok][:, None]; done[ok] = 1
        fill[done == 0] = (c0.sum((0, 1)) / max(1, a0.sum())); m = a0 > .85; A[ys, xs, :3] = np.where(m[..., None], A[ys, xs, :3], fill)
Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA').save(OUT, quality=88, method=5, exact=True); print('leaves', N, os.path.getsize(OUT) >> 10, 'KB')
b = Image.new('RGBA', (1024, 1024), (120, 130, 150, 255)); b.alpha_composite(Image.open(OUT).convert('RGBA')); print('covered', round((np.asarray(t)[..., 3] > 128).mean(), 2)); b.convert('RGB').crop((0, 0, 512, 512)).save(os.environ['TEMP'] + '/rv/p/lv.jpg')
