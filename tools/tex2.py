# The most seen surfaces of the realistic look, built from height: paving, soil, bark, rock. python tools/tex2.py [names]
import sys, os
S = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex.py'), encoding='utf8').read().split('def rock():')[0]
exec(S)
from concurrent.futures import ProcessPoolExecutor
from numpy.fft import fft2, ifft2, fftfreq
N = 1024
def blur(h, s):
    k = fftfreq(h.shape[0]) * h.shape[0]; X, Y = np.meshgrid(k, k); return ifft2(fft2(h) * np.exp(-2 * (np.pi * s / h.shape[0]) ** 2 * (X * X + Y * Y))).real
def cav(h, s, k): return np.clip(1 - np.clip(blur(h, s) - h, 0, None) * k, 0, 1)          # dark where it lies deeper than what is round it
def at(a, y, x):
    y0, x0 = np.floor(y).astype(int), np.floor(x).astype(int); fy, fx = y - y0, x - x0; g = lambda j, i: a[(y0 + j) % N, (x0 + i) % N]; return (g(0, 0) * (1 - fx) + g(0, 1) * fx) * (1 - fy) + (g(1, 0) * (1 - fx) + g(1, 1) * fx) * fy
def warp(a, f, seed, b=3.4):
    y, x = np.mgrid[0:N, 0:N].astype(float); return at(a, y + fbm(N, b, seed) * f, x + fbm(N, b, seed + 1) * f)
def out(name, col, h, st, q=86):
    a = np.clip(col, 0, 1) * 255; Image.fromarray(a.astype(np.uint8)).save('dist/t/real/' + name + '.webp', quality=q, method=5)
    a = np.clip(nrm(h, st), 0, 1) * 255; Image.fromarray(a.astype(np.uint8)).save('dist/t/real/' + name + '-n.webp', quality=84, method=5)
def pebbles(cells, seed, keep, size, rough=5):
    """stones of all sizes and shapes: height 0..1 and a number for each"""
    r = np.random.default_rng(seed); g = r.random((cells, cells, 2)); rad = (r.random((cells, cells)) ** 2.2 * .75 + .25) * size; rad[r.random((cells, cells)) > keep] = 0; asp = .65 + r.random((cells, cells)) * .7; ang = r.random((cells, cells)) * 3.14; idn = r.random((cells, cells))
    wx, wy = fbm(N, 3.4, seed + 5, 6) * rough / N * cells, fbm(N, 3.4, seed + 6, 6) * rough / N * cells; y, x = np.mgrid[0:N, 0:N] / N * cells; x = x + wx; y = y + wy; cx, cy = np.floor(x).astype(int), np.floor(y).astype(int); H = np.zeros((N, N)); I = np.zeros((N, N))
    for j in (-1, 0, 1):
        for i in (-1, 0, 1):
            a, b = (cx + i) % cells, (cy + j) % cells; R = rad[b, a]; dx, dy = x - (cx + i + g[b, a, 0]), y - (cy + j + g[b, a, 1]); c, s = np.cos(ang[b, a]), np.sin(ang[b, a]); u, v = (dx * c + dy * s) * asp[b, a], (-dx * s + dy * c) / asp[b, a]
            with np.errstate(all='ignore'): d = np.where(R > 0, np.sqrt(u * u + v * v) / np.maximum(R, 1e-6), 9)
            h = np.sqrt(np.clip(1 - d ** 2.6, 0, 1)) * np.clip(R / size, 0, 1) ** .6; m = h > H; H = np.where(m, h, H); I = np.where(m, idn[b, a], I)
    return H, I
def stone():
    R, C = 4, 3; y, x = np.mgrid[0:N, 0:N]; w1, w2 = fbm(N, 2.6, 1, 3) * 1.6, fbm(N, 2.6, 2, 3) * 1.6; yy = (y + w1) / N * R; r = np.floor(yy).astype(int) % R; xx = (x + w2) / N * C + (r % 2) * .5; c = np.floor(xx).astype(int) % C; fy, fx = yy - np.floor(yy), xx - np.floor(xx)
    e = np.minimum(np.minimum(fx, 1 - fx) * N / C, np.minimum(fy, 1 - fy) * N / R); chip = np.clip(fbm(N, 1.7, 3, 5) - .5, 0, None) * 7; ed = e - 2.5 - chip; m = sm(0, 5, ed); rnd = 1 - np.exp(-np.clip(ed, 0, None) / 9)
    g = np.random.default_rng(8); T = g.random((R, C, 5)); t = T[r, c]; lo, mi, hi = n01(fbm(N, 2.6, 4)), n01(fbm(N, 1.9, 5, 5)), n01(fbm(N, 1.0, 6, 30, 210))
    pits = sm(.80, .97, n01(fbm(N, 1.1, 7, 26, 120))) * sm(.35, .7, n01(fbm(N, 2.4, 9))); d1, d2, _ = worley(N, 5, 11); cr = 1 - sm(.0, .020, warp(d2 - d1, 16, 12)); cr *= sm(.45, .6, n01(fbm(N, 2.6, 13))) * (T[r, c, 3] > .42); tilt = (fx - .5) * (t[..., 0] - .5) * .5 + (fy - .5) * (t[..., 1] - .5) * .5
    h = m * (.62 + rnd * .20 + tilt * .30 + mi * .085 + lo * .06 + hi * .022 - pits * .07) - cr * .10 * m + (1 - m) * (.28 + mi * .12)
    col = mix([.52, .435, .335], [.735, .645, .515], t[..., 2] * .62 + lo * .38); col = mix(col, [.60, .44, .31], sm(.62, 1, t[..., 4]) * .55); col = mix(col, [.47, .46, .42], sm(.75, 1, 1 - t[..., 4]) * .5)
    col = mix(col, [.80, .72, .59], sm(.55, .95, mi) * .30); col = mix(col, [.37, .31, .25], sm(.58, .95, n01(fbm(N, 2.3, 15))) * .42); col *= (.93 + .13 * hi)[..., None]; col *= (1 - pits * .32 - cr * .55)[..., None]
    worn = sm(3, 26, ed); col = mix(col * 1.10, col, worn); soil = mix([.34, .27, .19], [.47, .38, .26], mi); moss = sm(.60, .85, n01(fbm(N, 2.1, 16))); soil = mix(soil, [.20, .235, .085], moss * .75); col = mix(soil, col, m); col = mix(col, [.31, .33, .15], moss * (1 - sm(4, 26, ed)) * .55 * m)
    col *= (.66 + .34 * cav(h, 7, 5.0))[..., None]; out('stone', col, h, 13)
def dirt():
    lo, mi, hi = n01(fbm(N, 3.2, 21)), n01(fbm(N, 2.7, 22, 6)), n01(fbm(N, 1.6, 23, 40, 230)); clod = n01(np.abs(fbm(N, 3.2, 24, 9))); P, I = pebbles(13, 25, .42, .27); Q, J = pebbles(34, 26, .52, .36, 3); Z, K = pebbles(80, 27, .55, .42, 2); d1, d2, _ = worley(N, 9, 28); dry = sm(.50, .72, n01(fbm(N, 2.6, 29))); cr = (1 - sm(0, .045, warp(d2 - d1, 20, 30))) * dry
    tread = sm(.45, .75, lo); soil = lo * .16 + mi * .16 + clod * .10 * (1 - tread * .7) + hi * .035 - cr * .13; pm = np.maximum(np.maximum(P * .34, Q * .20), Z * .085); on = sm(.02, .07, pm - .05 * mi); h = soil + pm * on
    col = mix([.395, .270, .165], [.66, .505, .340], lo * .55 + mi * .45); col = mix(col, [.60, .37, .215], sm(.5, .95, n01(fbm(N, 2.4, 31))) * .55); col = mix(col, [.74, .62, .45], dry * .38); col *= (.88 + .24 * hi)[..., None]; col *= (1 - cr * .52)[..., None]
    who = np.where(P * .34 >= np.maximum(Q * .20, Z * .085), I, np.where(Q * .20 >= Z * .085, J, K)); pc = mix([.40, .345, .285], [.72, .655, .55], who); pc = mix(pc, [.56, .37, .26], sm(.62, .78, (who * 7.3) % 1) * .7); pc *= (.86 + .24 * n01(fbm(N, 1.3, 33, 20)))[..., None]; pc = mix(pc, col, .28); col = mix(col, pc, on)
    s = np.zeros((N, N)); g = random.Random(5); im = Image.new('L', (N * 2, N * 2)); d = ImageDraw.Draw(im)                                                      # dry straw and bits of leaf
    for _ in range(230):
        X, Y, A, L = g.random() * N * 2, g.random() * N * 2, g.random() * 6.28, 14 + g.random() * 44; b = A + g.uniform(-.5, .5)
        for ox in (-2 * N, 0, 2 * N):
            for oy in (-2 * N, 0, 2 * N): d.line([(X + ox, Y + oy), (X + ox + math.cos(A) * L, Y + oy + math.sin(A) * L), (X + ox + math.cos(A) * L + math.cos(b) * L, Y + oy + math.sin(A) * L + math.sin(b) * L)], fill=int(120 + g.random() * 130), width=3)
    s = np.asarray(im.resize((N, N), Image.LANCZOS)) / 255.; col = mix(col, [.70, .57, .34], np.clip(s * .8, 0, .7)); h = h + s * .03
    col *= (.46 + .54 * cav(h, 6, 6.5))[..., None]; out('dirt', col, h, 15)
def bark():
    a = np.abs(fbm(N, 3.6, 41, 6, 60, 1, 4.6)); b = np.abs(fbm(N, 3.2, 42, 14, 120, 1, 3.4)); plate = 1 - np.exp(-warp(a, 10, 43) * 2.7); sub = 1 - np.exp(-b * 2.4); xc = np.abs(fbm(N, 3.4, 45, 7, 60, 3.2, 1)); cross = np.exp(-xc * 14) * sm(.45, .85, plate); fine = n01(fbm(N, 1.9, 46, 20, 260, 1, 4)); lo = n01(fbm(N, 3, 47))
    h = plate * .62 + sub * .20 + fine * .06 - cross * .14 + lo * .06; ridge = sm(.30, .92, plate)
    col = mix([.155, .110, .078], [.52, .415, .305], ridge * .72 + fine * .28); col = mix(col, [.60, .52, .42], sm(.62, .95, sub * ridge) * .45); col = mix(col, [.44, .29, .19], sm(.55, .95, n01(fbm(N, 2.2, 48, 1, None, 1, 2.5))) * .45); li = sm(.70, .90, n01(fbm(N, 1.9, 49, 3))) * ridge; col = mix(col, [.56, .59, .47], li * .50); mo = sm(.72, .95, n01(fbm(N, 2.2, 50))); col = mix(col, [.25, .29, .10], mo * .45)
    col *= (1 - cross * .45)[..., None]; col *= (.48 + .52 * cav(h, 8, 3.6))[..., None]; out('bark', col, h, 15)
def rock():
    lo, mi, hi = n01(fbm(N, 3.2, 61)), n01(fbm(N, 2.6, 62, 5)), n01(fbm(N, 1.6, 63, 40, 230)); st = n01(fbm(N, 2.9, 64, 2, None, .8, 3.4)); L = (warp(np.mgrid[0:N, 0:N][0] / N, 46, 65) * 9 + lo * 1.2) % 1; ledge = np.minimum(L * 1.12, 1) * sm(1, .90, L); d1, d2, idn = worley(N, 6, 66); f = warp(d2 - d1, 34, 67); cr = 1 - sm(0, .045, f); e1, e2, _ = worley(N, 15, 68); c2 = (1 - sm(0, .05, warp(e2 - e1, 18, 69))) * sm(.45, .7, n01(fbm(N, 2.4, 70))); face = blur(warp(idn, 34, 67), 2)
    h = lo * .30 + mi * .16 + ledge * .16 + face * .13 + hi * .028 - cr * .17 - c2 * .07; col = mix([.375, .305, .245], [.665, .565, .455], mi * .5 + face * .28 + lo * .22); col = mix(col, [.60, .405, .265], sm(.5, .95, st) * .5); col = mix(col, [.40, .385, .37], sm(.62, .95, n01(fbm(N, 2.3, 71))) * .5); col *= (.88 + .24 * hi)[..., None]; li = sm(.80, .92, n01(fbm(N, 1.6, 72, 8))); col = mix(col, [.70, .69, .58], li * .42); col = mix(col, [.72, .50, .22], sm(.90, .97, n01(fbm(N, 1.7, 73, 9))) * .45)
    col *= (1 - cr * .45 - c2 * .28)[..., None]; col *= (.52 + .48 * cav(h, 8, 5))[..., None]; out('rock', col, h, 17)
def job(n): globals()[n](); return n
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as p:
        for n in p.map(job, sys.argv[1:] or ['stone', 'dirt', 'bark', 'rock']): print('done', n)
