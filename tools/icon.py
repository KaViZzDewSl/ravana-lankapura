# python tools/icon.py: the app icon, cut from the home painting
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance, ImageOps
im = Image.open('dist/p/v0.webp').convert('RGB').crop((0, 5, 1280, 715)); W, H = im.size
def sq(cx, top, s, size):  # a square whose top may be above the painting: the sky is carried on upwards
    pad = max(0, -top); a = Image.new('RGB', (W, H + pad)); a.paste(im, (0, pad))
    clean = im.copy(); clean.paste(im.crop((1010, 0, 1110, 90)), (905, 0)); clean.paste(im.crop((1010, 0, 1050, 90)), (1000, 0))  # the tip of the crown must not be mirrored
    if pad: a.paste(ImageOps.flip(clean.crop((0, 0, W, pad))).filter(ImageFilter.GaussianBlur(9)), (0, 0)); m = Image.new('L', (W, 14)); [m.putpixel((x, y), int(255 * (1 - y / 13))) for y in range(14) for x in range(cx - s // 2 - 5, cx + s // 2 + 5) if 0 <= x < W]; a.paste(a.crop((0, pad - 14, W, pad)).transpose(1), (0, pad), m)
    c = a.crop((cx - s // 2, top + pad, cx - s // 2 + s, top + pad + s)).resize((size, size), 1).filter(ImageFilter.UnsharpMask(2.2, 90, 2)); c = ImageEnhance.Color(c).enhance(1.12); c = ImageEnhance.Contrast(c).enhance(1.05)
    v = Image.new('L', (size, size), 0); d = ImageDraw.Draw(v); d.ellipse((-size * .12, -size * .16, size * 1.12, size * 1.08), fill=255); v = v.filter(ImageFilter.GaussianBlur(size * .13)); return Image.composite(c, ImageEnhance.Brightness(c).enhance(.38), v)
a, b = sq(938, -22, 400, 1024), sq(940, -72, 520, 1024)
for n, s in ((512, 512), (192, 192), (180, 180), (48, 48)): a.resize((s, s), 1).save(f'dist/p/icon-{n}.png', optimize=True)
b.resize((512, 512), 1).save('dist/p/icon-mask.png', optimize=True)
def shape(i, r):
    s = i.size[0] * 2; m = Image.new('L', (s, s), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, s - 1, s - 1), int(s * r), fill=255); return m.resize(i.size, 1)
import sys
if len(sys.argv) > 1:
    o = Image.new('RGB', (1000, 420), '#20242c'); x = 20
    for p, r, s in (('512', .225, 380), ('mask', .5, 280), ('192', .225, 120), ('mask', .5, 96), ('48', .1, 48)): i = Image.open(f'dist/p/icon-{p}.png').resize((s, s), 1); o.paste(i, (x, 20), shape(i, r)); x += s + 14
    o.save(sys.argv[1])
