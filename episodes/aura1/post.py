# Retouche image par image (méthode aura) : agrandi 1080x1920, étalonnage chaud, halo, vignette,
# 3 images encre noir/blanc juste avant le coup, flash + secousse sur le coup.
import sys, os, math
from PIL import Image, ImageFilter, ImageOps, ImageChops, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(D, 'frames'); OUT = os.path.join(D, 'post'); os.makedirs(OUT, exist_ok=True)
FPS = 30; HIT = 7.9; FH = int(round(HIT * FPS)) + 1
W, H = 1080, 1920
vig = Image.radial_gradient('L').resize((W, H)); vig = ImageOps.invert(vig).point(lambda v: int(140 + 115 * (v / 255) ** 0.7))
def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.12); im = ImageEnhance.Color(im).enhance(1.12)
    r, g, b = im.split(); r = r.point(lambda v: min(255, int(v * 1.04))); b = b.point(lambda v: int(v * 0.94)); im = Image.merge('RGB', (r, g, b))
    small = im.resize((W // 6, H // 6)); br = small.point(lambda v: max(0, v - 170) * 3).filter(ImageFilter.GaussianBlur(6)).resize((W, H))
    im = ImageChops.screen(im, ImageEnhance.Brightness(br).enhance(0.55))
    return Image.composite(im, Image.new('RGB', (W, H), (12, 6, 4)), vig)
def ink(im, k):
    gimg = ImageOps.grayscale(im)
    if k == 0: x = gimg.point(lambda v: 255 if v > 120 else 0)
    elif k == 1: x = ImageOps.invert(gimg.point(lambda v: 255 if v > 150 else 0))
    else: x = ImageOps.invert(gimg.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 18 else 0))
    return x.convert('RGB')
fr = sorted(os.listdir(SRC))
for n in fr:
    f = int(n[2:6]); p = os.path.join(OUT, n)
    if os.path.exists(p): continue
    im = Image.open(os.path.join(SRC, n)).convert('RGB').resize((W, H), Image.LANCZOS)
    im = grade(im)
    if FH - 3 <= f < FH: im = ink(im, f - (FH - 3))
    u = f - FH
    if 0 <= u < 6:
        im = ImageEnhance.Brightness(im).enhance(1 + 1.6 * math.exp(-u * 0.9))
        dx, dy = (int(26 * math.sin(u * 2.7) * math.exp(-u * 0.4)), int(20 * math.cos(u * 3.1) * math.exp(-u * 0.4)))
        im = ImageChops.offset(im.resize((int(W * 1.04), int(H * 1.04))), dx, dy).crop((int(W * 0.02), int(H * 0.02), int(W * 0.02) + W, int(H * 0.02) + H))
    im.save(p, quality=94)
print('post', len(os.listdir(OUT)))
