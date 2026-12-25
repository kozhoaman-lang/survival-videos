"""Zoonomaly size comparison, part 2 (1080x1920, 30 fps).
stills: python3 video.py OUTDIR t1 t2 ...   |   segment: python3 video.py part K N out.mp4"""
import math, sys, subprocess, os, random, json
import skia, monsters as mm

W, H, FPS = 1080, 1920, 30
HOOK, LEAD, STEP, END = 1.0, 2.35, 3.63, 5.4      # hook, sweep back to the human, one monster, outro
A, HU = mm.A, mm.HUMAN
N = len(A)
DUR = LEAD + N * STEP + END
GY, REV, MOVE, TALL = 1421, .95, .8, 772
TF = skia.Typeface.MakeFromFile(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts/Anton.ttf'))
C = skia.Color
YEL, WHT, RED = C(255, 209, 60), C(255, 255, 255), C(232, 32, 32)
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear)


def clamp(x): return max(0, min(1, x))
def ease(t): x = clamp(t); return x * x * x * (x * (6 * x - 15) + 10)
def back(t): t = clamp(t) - 1; return 1 + 2.4 * t ** 3 + 1.4 * t ** 2
def fill(col, **k): return skia.Paint(AntiAlias=True, Color=col, **k)
def blur(r): return skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, r)
def lin(a, b, cols): return skia.GradientShader.MakeLinear([a, b], cols)
def rad(p, r, cols, pos=None): return skia.GradientShader.MakeRadial(p, r, cols, pos) if pos else skia.GradientShader.MakeRadial(p, r, cols)
def box(x, y, w, h): return skia.Rect.MakeXYWH(x, y, w, h)


P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'photos/')
META = json.load(open(P + 'meta.json'))
SPR = [skia.Image.open(P + a.name + '_sil.png') for a in A]
HSPR = HU.sprite(900)

# line-up in metres: the human, then every monster standing close to the previous one
HX, x = 0, .5
for a, im in zip(A, SPR):
    a.pad = META[a.name]['pad']
    a.ppm = (im.height() - 2 * a.pad) / a.h
    a.wm = (im.width() - 2 * a.pad) / a.ppm
    x += .13 * a.h
    a.left, a.right = x, x + a.wm
    a.cam = x + a.wm / 2
    a.z = min(TALL / a.h, 930 / a.wm)
    x += a.wm


def cards():
    out, w, h = [], 520, 292
    for a in A:
        s = skia.Surface(w * 2, h * 2)
        c = s.getCanvas()
        c.clear(C(17, 17, 19))
        full = skia.Rect(w * 2, h * 2)
        if os.path.exists(P + a.name + '.png'): c.drawImageRect(skia.Image.open(P + a.name + '.png'), full, SAMP)
        else:
            im = skia.Image.open(P + a.name + '_cut.png')
            k = max(h * 1.88 / im.height(), min(w * 1.0 / im.width(), h * 3.3 / im.height()))
            y = h - im.height() * k / 2 if im.height() * k < h * 2 else 14
            c.drawImageRect(im, box(w - im.width() * k / 2, y, im.width() * k, im.height() * k), SAMP)
        out.append(s.makeImageSnapshot())
    return out


def clouds():
    w, r = 2600, random.Random(5)
    s = skia.Surface(w, GY)
    c = s.getCanvas()
    c.drawRect(skia.Rect(w, GY), skia.Paint(Shader=lin((0, 0), (0, GY), [C(118, 118, 122), C(160, 160, 163), C(196, 196, 198)])))
    for q in range(40):
        v, y, X, rw = (134 if q % 3 == 0 else 218), r.uniform(-60, GY * .82), r.uniform(0, w), r.uniform(230, 560)
        p = fill(C(v, v, v + 2, r.randint(70, 130)), MaskFilter=blur(11))
        for ox in (-w, 0, w):
            c.drawOval(box(X + ox - rw / 2, y, rw, rw * r.choice([.26, .32])), p)
    return s.makeImageSnapshot()


def hookbg():
    s = skia.Surface(W, H)
    c = s.getCanvas()
    full = skia.Rect(W, H)
    im = skia.Image.open(P + 'HOOK.png')
    c.save(); c.translate(540, 960); c.rotate(-14)
    c.drawImageRect(im, skia.Rect.MakeXYWH(0, 0, im.width() * .42, im.height()), box(-900, -1250, 1800, 2500), SAMP, skia.Paint(ImageFilter=skia.ImageFilters.Blur(16, 16)), skia.Canvas.kFast_SrcRectConstraint)
    c.restore()
    c.drawRect(full, fill(C(0, 0, 0, 30)))
    c.drawRect(full, skia.Paint(Shader=rad((540, 980), 760, [C(200, 22, 16, 190), C(120, 10, 8, 90), C(0, 0, 0, 0)])))
    c.drawRect(full, skia.Paint(Shader=rad((540, 960), 1150, [C(0, 0, 0, 0), C(0, 0, 0, 20), C(0, 0, 0, 190)], [0, .5, 1])))
    return s.makeImageSnapshot()


CARDS, SKY, HBG = cards(), clouds(), hookbg()


def text(c, s, x, y, size, col=WHT, alpha=1., stroke=None, scale=1.):
    f = skia.Font(TF, size)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    w, st, al = f.measureText(s), size * .17 if stroke is None else stroke, int(255 * clamp(alpha))
    b = skia.TextBlob(s, f)
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    if st:
        c.drawTextBlob(b, -w / 2, size * .38, fill(C(0, 0, 0, al), Style=skia.Paint.kStroke_Style, StrokeWidth=st, StrokeJoin=skia.Paint.kRound_Join))
    c.drawTextBlob(b, -w / 2, size * .38, fill(skia.ColorSetA(col, al)))
    c.restore()


def monster(c, i, X, z, paint=None, gy=GY, shadow=True, eyes=1.):
    """X = screen x of the left edge"""
    a, im, k = A[i], SPR[i], z / A[i].ppm
    w, hp = a.wm * z, a.h * z
    if shadow: c.drawOval(box(X - w * .07, gy - 12 - w * .016, w * 1.14, 24 + w * .032), fill(C(20, 20, 22, 170)))
    c.save()
    c.translate(X - a.pad * k, gy + 6 - hp - a.pad * k)
    c.scale(k, k)
    c.drawImage(im, 0, 0, SAMP, paint or skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(43, 43, 45), skia.BlendMode.kSrcIn)))
    c.restore()
    if eyes <= 0: return
    r = min(META[a.name]['er'] * k * .62, max(3, .0165 * max(hp, w * .8))) * eyes
    for ex, ey in META[a.name]['eyes']:
        px, py = X + (ex - a.pad) * k, gy + 6 - hp + (ey - a.pad) * k
        c.drawCircle(px, py, r * 2.15, fill(C(225, 20, 20, 75)))
        c.drawCircle(px, py, r * 1.45, fill(C(225, 22, 22, 130)))
        c.drawCircle(px, py, r, fill(C(246, 36, 32)))
        c.drawCircle(px, py, r * .45, fill(C(255, 226, 214)))


def camera(t):
    """-> index (-1 = human), local time, camera x, zoom"""
    L, zh = A[-1], TALL / 1.8
    if t < LEAD:                                # dissolve lands on the giant, then rushes back to the human
        u = ease((t - HOOK + .1) / .85)
        return -1, t - HOOK, L.cam + (HX - L.cam) * u, L.z * (zh / L.z) ** u
    i = int((t - LEAD) / STEP + 1e-6)
    if i >= N:
        l = t - LEAD - N * STEP
        u = ease(l / 1.5)
        z1 = L.z * .6
        return N, l, L.cam - 95 / z1 * u, L.z * 1.045 * (z1 / L.z / 1.045) ** u * (1 - .012 * clamp((l - 1.5) / 4))
    a, l = A[i], t - LEAD - i * STEP
    px, pz = (A[i - 1].cam, A[i - 1].z * 1.045) if i else (HX, zh)
    u = ease(l / MOVE)
    return i, l, px + (a.cam - px) * u, pz * (a.z / pz) ** u * (1 + .045 * clamp((l - MOVE) / (STEP - MOVE)))


def world(c, t, cx, z):
    def sx(wx): return W / 2 + (wx - cx) * z
    par = math.log(1 + max(0, cx + 2)) * 520    # parallax that does not explode at small scales
    off = par * .35 % 2600
    c.drawImage(SKY, -off, 0)
    c.drawImage(SKY, 2600 - off, 0)
    base, o = divmod(par, 150)
    for j in range(-1, 9):
        hh = 88 if (j + int(base)) % 2 else 106
        c.drawRect(box(j * 150 - o + 40, GY - hh, 17, hh), fill(C(134, 134, 137)))
    c.drawRect(box(0, GY, W, H - GY), skia.Paint(Shader=lin((0, GY), (0, H), [C(52, 52, 55), C(30, 30, 32), C(14, 14, 15)])))
    g = fill(C(170, 170, 174, 80), StrokeWidth=1.8)
    for y in (GY + 48, GY + 150, GY + 310): c.drawLine(0, y, W, y, g)
    go = par % 150
    for j in range(-12, 22):
        X = j * 150 - go + 90
        c.drawLine(X, GY, 540 + (X - 540) * 2.6, H, g)
    k = 1.8 / HU.h_u * z / HU.k
    if -300 < sx(HX) < W + 300:
        c.drawOval(box(sx(HX) - .5 * z, GY - 16, z, 34), fill(C(20, 20, 22, 170)))
        c.save(); c.translate(sx(HX), GY + 6); c.scale(k, k); c.translate(-HU.ox, -(HSPR.height() - HU.oy))
        c.drawImage(HSPR, 0, 0, SAMP, skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(43, 43, 45), skia.BlendMode.kSrcIn)))
        c.restore()
    for i, a in enumerate(A):
        if sx(a.right) > -80 and sx(a.left) < W + 80: monster(c, i, sx(a.left), z)
    return sx


def hook(c, t):
    u, i, sh = t / HOOK, HERO, 16 * math.exp(-t * 7)
    a = A[i]
    zz = 1050 / a.h
    c.save()
    k = 1 + .16 * math.exp(-t * 9) + .05 * u
    c.translate(540 + sh * math.sin(t * 95), 960 + sh * .6 * math.cos(t * 80)); c.scale(k, k); c.translate(-540, -960)
    c.drawImage(HBG, 0, 0)
    c.drawOval(box(235, 1615, 610, 50), fill(C(0, 0, 0, 170)))
    X, blk = 540 - a.wm * zz / 2, skia.ColorFilters.Blend(C(10, 9, 10), skia.BlendMode.kSrcIn)
    for sg, al in ((16, 210), (5, 255)):
        q = sg / (zz / a.ppm)
        monster(c, i, X, zz, skia.Paint(ImageFilter=skia.ImageFilters.DropShadowOnly(0, 0, q, q, C(255, 58, 38, al))), 1636, False, 0)
    monster(c, i, X, zz, skia.Paint(ColorFilter=blk), 1636, False)
    c.restore()
    s = 1 + .22 * math.exp(-t * 10)
    text(c, 'ZOONOMALY', 540, 235, 160, RED, 1, 24, s)
    text(c, 'SIZE COMPARISON', 540, 364, 92, WHT, 1, 16, s)
    k = back((t - .08) / .22) if t > .08 else 0
    if k:
        c.save(); c.translate(540, 480); c.scale(k, k)
        c.drawRoundRect(box(-150, -44, 300, 88), 44, 44, fill(C(0, 0, 0)))
        c.drawRoundRect(box(-143, -37, 286, 74), 37, 37, fill(YEL))
        text(c, 'PART 2', 0, 0, 58, C(18, 18, 20), 1, 0)
        c.restore()


HERO = [a.name for a in A].index('BIG SMILE CAT')


def frame(c, t):
    if t < HOOK - .1: return hook(c, t)
    i, l, cx, z = camera(t)
    # camera punch on every reveal
    k = 7 * math.exp(-(l - REV) * 11) * (1 + A[i].h / 8) if 0 <= i < N and l > REV else 0
    c.save()
    c.translate(k * math.sin(t * 97), k * math.cos(t * 83))
    if k: c.translate(540, GY); c.scale(1 + k * .0022, 1 + k * .0022); c.translate(-540, -GY)
    sx = world(c, t, cx, z)
    for j, a in enumerate(A[:max(i, 0)]):       # small name over the ones already shown
        al = clamp((l - .3) / .2) if j == i - 1 else 1
        if a.h * z > 150 and -200 < sx(a.cam) < W + 200:
            text(c, a.name, sx(a.cam), GY - a.h * z - 42, 42, WHT, al)
    c.restore()
    if i < 0:
        header(c, clamp((t - HOOK) / .3), None)
        if l > .55:
            s = .4 + .6 * back((l - .55) / .25)
            al = 1
            text(c, 'HUMAN', sx(HX), 434, 90, WHT, al, None, s)
            text(c, '1.8 M · 6 FT', sx(HX), 519, 70, YEL, al, None, s)
            text(c, '= YOU', sx(HX), 585, 46, WHT, al, None, s)
    elif i < N: labels(c, i, l, sx, z)
    else: ending(c, l, sx, z)
    if t < HOOK + .25:                          # dissolve out of the hook
        c.saveLayerAlpha(None, int(255 * clamp((HOOK + .25 - t) / .35)))
        hook(c, t)
        c.restore()


def header(c, al, i):
    if al <= 0: return
    text(c, 'ZOONOMALY', 540, 163, 64, WHT, al)
    text(c, 'PART 2 · SIZE COMPARISON', 540, 232, 45, YEL, al)
    if i is not None:
        c.drawRoundRect(box(460, 289, 160, 64), 32, 32, fill(C(92, 92, 95, int(235 * al))))
        text(c, f'{i + 1}/{N}', 540, 321, 42, WHT, al, 0)


def labels(c, i, l, sx, z):
    a = A[i]
    on = clamp((l - REV) / .12)
    off = clamp((l - (STEP - .3)) / .22)        # the card shrinks away just before the camera leaves
    header(c, max(1 - on, off), i)
    if l > REV and off < 1:
        w, h, k, al = 520, 292, (.55 + .45 * back((l - REV) / .3)) * (1 - .6 * off), int(255 * (1 - off) * on)
        c.save(); c.translate(540, 203); c.scale(k, k)
        c.drawRect(box(-w / 2 - 17, -h / 2 - 17, w + 34, h + 34), fill(C(66, 66, 69, al)))
        c.drawRect(box(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18), fill(C(255, 255, 255, al)))
        c.drawImageRect(CARDS[i], box(-w / 2, -h / 2, w, h), SAMP, skia.Paint(Alphaf=al / 255))
        c.restore()
    if i and l < .22:                            # previous label leaves with its monster
        p = A[i - 1]
        block(c, p, sx(p.cam), min(1, z / p.z), 1 - l / .22, p.h, True)
    elif not i and l < .15:
        text(c, 'HUMAN', sx(HX), 434, 90, WHT, 1 - l / .15)
        text(c, '1.8 M · 6 FT', sx(HX), 519, 70, YEL, 1 - l / .15)
    if l > .4:
        s = .3 + .7 * back((l - .4) / .3)
        v = None if l < REV else a.h * ease((l - REV) / .3)
        block(c, a, sx(a.cam), s, 1, v, l > REV, 1 + .25 * math.exp(-(l - REV) * 10) if l > REV else 1)


def block(c, a, x, s, al, v, full, pop=1.):
    x = max(300, min(W - 300, x)) if al == 1 and s > .95 else x
    y = GY - a.h * a.z * 1.02 - 208             # sits right above the head
    fs = 90 if len(a.name) < 15 else 80
    text(c, a.name, x, y, fs, WHT, al, None, s)
    if v is None: return text(c, '???? M', x, y + 85 * s, 70, YEL, al, None, s)
    m = f'{v:g}' if v == a.h else f'{v:.1f}'
    text(c, f'{m} M · {round(v * 3.281)} FT', x, y + 85, 70, YEL, al, None, s * pop)
    if full: text(c, f'= {a.h / 1.8:.1f} × YOU', x, y + 151, 46, WHT, al, None, s)


def ending(c, l, sx, z):
    header(c, 1, None)
    if l < .3: block(c, A[-1], sx(A[-1].cam), 1, 1 - l / .3, A[-1].h, True)
    if l > 1.2:
        s = .5 + .5 * back((l - 1.2) / .25)
        text(c, 'WHO IS YOUR', 540, 590, 92, WHT, (l - 1.2) / .12, None, s)
        text(c, 'FAVORITE?', 540, 695, 92, WHT, (l - 1.2) / .12, None, s)
    if l > 2.0:
        k = back((l - 2.0) / .3) * (1 + .018 * math.sin((l - 2) * 7))
        c.save(); c.translate(540, 440); c.scale(k, k)
        c.drawRoundRect(box(-335, -52, 670, 104), 52, 52, fill(RED))
        text(c, 'SUBSCRIBE FOR MORE', 0, 0, 66, WHT, 1, 0)
        c.restore()


def main():
    s = skia.Surface(W, H)
    c = s.getCanvas()
    if sys.argv[1] == 'part':
        k, n = int(sys.argv[2]), int(sys.argv[3])
        tot = round(DUR * FPS)
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', sys.argv[4]], stdin=subprocess.PIPE)
        for f in range(tot * k // n, tot * (k + 1) // n):
            c.clear(0xff000000)
            frame(c, f / FPS)
            p.stdin.write(s.toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        p.stdin.close()
        sys.exit(p.wait())
    for t in map(float, sys.argv[2:]):
        c.clear(0xff000000)
        frame(c, t)
        s.makeImageSnapshot().save(f'{sys.argv[1]}/f_{t:06.2f}.png')


if __name__ == '__main__':
    main()
