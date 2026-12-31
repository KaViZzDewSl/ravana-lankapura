# Turns the photo textures into hand-painted ones (generalised Kuwahara filter, stronger colour). python tools/paint_tex.py name...
import sys, os, io, tarfile, numpy as np
from PIL import Image
from scipy.ndimage import convolve1d, gaussian_filter
from scipy.signal import fftconvolve
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); src = os.path.join(root, 'raw', 't0'); os.makedirs(src, exist_ok=True)
SEC = 8
def kuwahara(a, R):
    y, x = np.mgrid[-R:R+1, -R:R+1]; rr = np.hypot(x, y); g = np.exp(-(rr / (R * .55)) ** 2 / 2) * (rr <= R); an = np.arctan2(y, x)
    P = np.pad(a, ((R, R), (R, R), (0, 0)), mode='wrap'); lum = P @ np.array([.3, .59, .11]); num = 0; den = 0
    for i in range(SEC):
        d = np.abs((an - i * 2 * np.pi / SEC + np.pi) % (2 * np.pi) - np.pi); w = g * np.clip(1.25 - d / (np.pi / SEC), 0, 1) + 1e-6 * (rr < 1); w /= w.sum()
        f = lambda q: fftconvolve(q, w, mode='valid')
        m = np.stack([f(P[..., c]) for c in range(3)], -1); ml = f(lum); v = np.clip(f(lum * lum) - ml * ml, 0, None); k = 1 / (1 + (np.sqrt(v) * 255) ** 4); num = num + m * k[..., None]; den = den + k[..., None]
    return num / den
def go(n):
    f0 = os.path.join(src, n + '.webp'); dst = os.path.join(root, 'dist', 't', n + '.webp')
    if not os.path.exists(f0): open(f0, 'wb').write(open(dst, 'rb').read())
    im = Image.open(f0); al = im.getchannel('A') if im.mode == 'RGBA' else None; a = np.asarray(im.convert('RGB')).astype(np.float32) / 255; s = a.shape[0]; nm = n.endswith('-n'); skin = n.startswith('skin'); R = max(3, round(s * (.004 if skin else .010)))
    b = kuwahara(a, R)
    if not nm:
        if not skin: b = kuwahara(b, max(3, R // 2))
        m = b.mean((0, 1)); l = (b @ np.array([.3, .59, .11]))[..., None]; big = gaussian_filter(l[..., 0], s * .06, mode='wrap')[..., None]
        if not skin: b = b - (big - l.mean()) * .45                                  # no large blotches
        sat = 1.12 if skin else 1.42; l = (b @ np.array([.3, .59, .11]))[..., None]; b = l + (b - l) * sat; b = m.mean() + (b - m.mean()) * (.96 if skin else .92)
    out = Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8))
    if al is not None: out.putalpha(al)
    out.save(dst, quality=88 if not nm else 90, method=4); print(n, s, R, os.path.getsize(dst) // 1024, 'KB', flush=True)
for n in sys.argv[1:]: go(n)
