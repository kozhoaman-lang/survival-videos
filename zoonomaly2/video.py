"""Zoonomaly size comparison, part 2 (1080x1920, 30 fps).
stills: python3 video.py OUTDIR t1 t2 ...   |   segment: python3 video.py part K N out.mp4"""
import math, sys, subprocess, os, random
import skia, monsters as mm

W, H, FPS = 1080, 1920, 30
HOOK, STEP, END = 1.9, 3.72, 4.6
A, HU = mm.A, mm.HUMAN
N = len(A)
DUR = HOOK + N * STEP + END
GY, REV = 1413, 1.15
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


SPR = [a.sprite(1300) for a in A]
HSPR = HU.sprite(900)

# line-up layout in metres
x = 0
for a in A:
    a.u = a.h / a.h_u
    a.wm = a.w_u * a.u
    x += 1.7 + 0.12 * a.wm
    a.hx = x                                    # where YOU stand next to it
    x += 0.75 + 0.05 * a.wm
    a.left = x
    x += a.wm
    a.right = x
    a.cam = (a.hx - 0.35 + a.right) / 2
    a.span = a.right - a.hx + 1.0
    a.z = min(685 / a.h, 985 / a.span, 560)
    a.org = a.left - a.x0 * a.u


def cards():
    zoom = {'MONSTER VULTURE': 3.6, 'GIANT FISH': 2.5, 'SLIME': 3.2, 'MONSTER RHINO': 3.2}
    shift = {'GIANT FISH': 6, 'MONSTER RHINO': 14, 'MONSTER HIPPO': 14, 'MONSTER PIG': 8, 'MONSTER VULTURE': 6, 'MONSTER HORSE': 5, 'MONSTER DEER': 5}
    out, w, h = [], 520, 292
    for a in A:
        big, k, ox, oy = a.sprite(1500, True)
        s = skia.Surface(w, h)
        c = s.getCanvas()
        ex = sum(e[0] for e in a.eyes) / 2
        ey = a.eyes[0][1]
        R = abs(a.eyes[1][0] - a.eyes[0][0]) * .36
        c.drawRect(skia.Rect(w, h), skia.Paint(Shader=rad((w * .5, h * .45), 330, [C(44, 52, 78), C(6, 7, 14)])))
        z, dx = zoom.get(a.name, 4.1), shift.get(a.name, 0)
        c.save()
        c.translate(w / 2, h * .42)
        c.scale(z / k, z / k)
        c.translate(-(ox + (ex + dx) * k), -(big.height() - oy - (ey - 3) * k))
        c.drawImage(big, 0, 0, SAMP)
        for e in a.eyes:
            px, py, r = ox + e[0] * k, big.height() - oy - e[1] * k, R * k
            c.drawCircle(px, py, r * 1.18, fill(C(8, 6, 8, 210), MaskFilter=blur(r * .22)))
            for q in (-.5, .1, .55):
                c.drawLine(px + q * r, py + r * .7, px + q * r * 1.2, py + r * (1.75 - abs(q)),
                           fill(C(8, 6, 8, 190), StrokeWidth=r * .2, StrokeCap=skia.Paint.kRound_Cap))
            c.drawCircle(px, py, r, fill(C(4, 3, 5)))
            c.drawCircle(px + r * .1, py - r * .1, r * .13, fill(WHT))
        c.restore()
        c.drawRect(skia.Rect(w, h), skia.Paint(Shader=rad((w * .5, h * .45), 340, [C(0, 0, 0, 0), C(0, 0, 0, 40), C(0, 0, 0, 215)], [0, .55, 1])))
        out.append(s.makeImageSnapshot())
    return out


def clouds():
    w, r = 2600, random.Random(5)
    s = skia.Surface(w, GY)
    c = s.getCanvas()
    c.drawRect(skia.Rect(w, GY), skia.Paint(Shader=lin((0, 0), (0, GY), [C(118, 118, 122), C(160, 160, 163), C(196, 196, 198)])))
    for _ in range(46):
        v, y, X, rw = r.choice([88, 104, 205, 220]), r.uniform(-40, GY * .86), r.uniform(0, w), r.uniform(160, 420)
        p = fill(C(v, v, v + 3, r.randint(40, 95)), MaskFilter=blur(26))
        for ox in (-w, 0, w):
            for q in range(3):
                c.drawOval(box(X + ox - rw / 2 + q * 60, y + q * 22, rw, rw * .26), p)
    return s.makeImageSnapshot()


def hookbg():
    s = skia.Surface(W, H)
    c = s.getCanvas()
    full = skia.Rect(W, H)
    c.drawRect(full, skia.Paint(Shader=lin((0, 0), (0, H), [C(20, 26, 44), C(14, 14, 22), C(5, 5, 8)])))
    for i in range(13):                         # cage bars in the dark
        xx = -40 + i * 96
        c.drawRect(box(xx, 0, 30, 1640), skia.Paint(Shader=lin((xx, 0), (xx + 30, 0), [C(12, 13, 18), C(74, 80, 96), C(12, 13, 18)]), MaskFilter=blur(5)))
    for y in (420, 1500):
        c.drawRect(box(0, y, W, 34), fill(C(50, 54, 66), MaskFilter=blur(6)))
    c.drawRect(full, skia.Paint(Shader=rad((540, 980), 760, [C(190, 18, 14, 225), C(110, 8, 8, 120), C(0, 0, 0, 0)])))
    c.drawRect(full, skia.Paint(Shader=rad((540, 960), 1150, [C(0, 0, 0, 0), C(0, 0, 0, 60), C(0, 0, 0, 235)], [0, .5, 1])))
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


def monster(c, i, X, z, t, paint=None, gy=GY, shadow=True):
    a, im = A[i], SPR[i]
    k, ph, sh, dy = a.u * z / a.k, i * 1.3, a.wm * z, 0
    br, sk = 1 + .011 * math.sin(t * 2.5 + ph), .012 * math.sin(t * 1.3 + ph)
    if a.name == 'GIANT FISH':
        dy, sk = -(.22 + .12 * math.sin(t * 1.7)) * z, sk * 2
    if shadow:
        c.drawOval(box(X + a.x0 * a.u * z - sh * .06, gy - 14 - sh * .012, sh * 1.12, 28 + sh * .03), fill(C(18, 18, 20, 165)))
    c.save()
    c.translate(X, gy + dy)
    c.skew(sk, 0)
    c.scale(k * (2 - br), k * br)
    c.translate(-a.ox, -(im.height() - a.oy))
    c.drawImage(im, 0, 0, SAMP, paint)
    if (t * .41 + i * .37) % 1 < .965:          # otherwise it blinks
        for ex, ey in a.eyes:
            px, py = a.ox + ex * a.k, im.height() - a.oy - ey * a.k
            r = a.er * a.k * (.82 + .06 * math.sin(t * 7 + i))
            if z * a.h > 200: r = max(r, 7 / k)
            c.drawCircle(px, py, r * 2.5, fill(C(255, 20, 20, 60)))
            c.drawCircle(px, py, r * 1.7, fill(C(225, 20, 20, 130)))
            c.drawCircle(px, py, r, fill(C(255, 48, 40)))
            c.drawCircle(px, py, r * .42, fill(C(255, 235, 225)))
    c.restore()


def human(c, X, z, t, walk):
    k = 1.8 / HU.h_u * z / HU.k
    hop = -abs(math.sin(t * 13)) * .07 * z * walk
    c.drawOval(box(X - .42 * z, GY - 7, .84 * z, 15), fill(C(18, 18, 20, 150)))
    c.save()
    c.translate(X, GY + hop)
    c.rotate(math.sin(t * 13) * 4 * walk)
    c.scale(k, k)
    c.translate(-HU.ox, -(HSPR.height() - HU.oy))
    c.drawImage(HSPR, 0, 0, SAMP, skia.Paint(ColorFilter=skia.ColorFilters.Blend(C(245, 246, 250), skia.BlendMode.kSrcIn)))
    c.restore()
    if z * 1.8 > 60:
        text(c, 'YOU', X, GY + hop - 1.8 * z - 30, max(26, min(44, z * .16)))


def camera(t):
    """-> index, local time, camera x, zoom, human x, walk amount"""
    t = max(t, HOOK)
    i = int((t - HOOK) / STEP + 1e-6)
    if i >= N:
        a, l = A[-1], t - HOOK - N * STEP
        u = ease(l / 2.2)
        return N, l, a.cam + (a.right - 18.5 - a.cam) * u, a.z * 1.025 * (27 / a.z / 1.025) ** u, a.hx, 0
    a, l = A[i], t - HOOK - i * STEP
    if i == 0:
        return i, l, a.cam, a.z * (1 + .025 * l / STEP), a.hx, 0
    p, u = A[i - 1], ease(l / .85)
    z = p.z * 1.025 * (a.z / p.z / 1.025) ** u * (1 + .025 * max(0, l - .85) / (STEP - .85))
    return i, l, p.cam + (a.cam - p.cam) * u, z, p.hx + (a.hx - p.hx) * u, 1 - abs(2 * clamp(l / .85) - 1)


def world(c, t, cx, z, hx, walk):
    def sx(wx): return W / 2 + (wx - cx) * z
    off = (cx * 34 + t * 9) % 2600
    c.drawImage(SKY, -off, 0)
    c.drawImage(SKY, 2600 - off, 0)
    base, o = divmod(cx * 90, 128)
    for j in range(-1, 10):
        hh = 62 + 34 * (((j + int(base)) * 7919) % 5) / 4
        c.drawRect(box(j * 128 - o + 40, GY - hh, 14, hh), fill(C(120, 120, 123)))
    c.drawRect(box(0, GY, W, H - GY), skia.Paint(Shader=lin((0, GY), (0, H), [C(50, 50, 53), C(26, 26, 28), C(12, 12, 13)])))
    g = fill(C(150, 150, 154, 90), StrokeWidth=1.6)
    for y in (GY + 48, GY + 150, GY + 312):
        c.drawLine(0, y, W, y, g)
    go = (cx * 110) % 150
    for j in range(-9, 18):
        X = j * 150 - go
        c.drawLine(X, GY, 540 + (X - 540) * 2.5, H, g)
    c.drawLine(0, GY, W, GY, fill(C(95, 95, 98), StrokeWidth=2))
    for i, a in enumerate(A):
        if sx(a.right) > -80 and sx(a.left) < W + 80:
            monster(c, i, sx(a.org), z, t)
    human(c, sx(hx), z, t, walk)
    return sx


def hook(c, t):
    z, sh, i = 1 + .09 * t / HOOK, 9 * math.exp(-t * 7), 11
    a = A[i]
    zz = 1010 / a.h
    X = 535 - (a.x0 + a.x1) / 2 * a.u * zz
    c.save()
    c.translate(540 + sh * math.sin(t * 90), 960)
    c.scale(z, z)
    c.translate(-540, -960)
    c.drawImage(HBG, 0, 0)
    c.drawOval(box(270, 1608, 540, 50), fill(C(0, 0, 0, 190)))
    for sg, al in ((12, 200), (4, 255)):
        monster(c, i, X, zz, t, skia.Paint(ImageFilter=skia.ImageFilters.DropShadowOnly(0, 0, sg, sg, C(255, 42, 26, al))), 1630, False)
    monster(c, i, X, zz, t, None, 1630, False)
    c.restore()
    s = .86 + .14 * back(t / .25 + .35)
    text(c, 'ZOONOMALY', 540, 235, 176, RED, 1, 26, s)
    text(c, 'SIZE COMPARISON', 540, 372, 98, WHT, 1, 18, s)
    if t > .25: text(c, 'PART 2', 540, 500, 92, YEL, 1, 18, back((t - .25) / .3))
    if t > HOOK - .1: c.drawRect(skia.Rect(W, H), fill(C(255, 255, 255, int(200 * (t - HOOK + .1) / .1))))


def frame(c, t):
    if t < HOOK: return hook(c, t)
    i, l, cx, z, hx, walk = camera(t)
    sh = (13 if A[i].h > 4 else 6) * math.exp(-(l - REV) * 9) if i < N and l > REV else 0
    c.save()
    c.translate(sh * math.sin(t * 97), sh * math.cos(t * 83))
    sx = world(c, t, cx, z, hx, walk)
    for j, a in enumerate(A[:i]):               # small tags over the ones already passed
        if i < N and z * a.h > 90:
            text(c, a.name, sx((a.left + a.right) / 2), max(560, GY - a.h * z - 34), max(20, min(38, a.wm * z * .13)), WHT, 1 if j < i - 1 else l / .4)
    c.restore()
    if t < HOOK + .18: c.drawRect(skia.Rect(W, H), fill(C(255, 255, 255, int(200 * (1 - (t - HOOK) / .18)))))
    if i < N: labels(c, i, l)
    else: ending(c, l)


def labels(c, i, l):
    a = A[i]
    rv = clamp((l - REV) / .22)
    out = clamp((STEP - l) / .16)
    top = (clamp(l / .3) if i else 1) * (1 - rv)
    if top > 0:
        text(c, 'ZOONOMALY', 540, 160, 66, WHT, top)
        text(c, 'SIZE COMPARISON · PART 2', 540, 232, 46, YEL, top)
    if rv > 0:                                  # coloured close-up card
        w, h, k, al = 520, 292, back((l - REV) / .28) * (.6 + .4 * out), int(255 * out)
        c.save()
        c.translate(540, 262)
        c.scale(k, k)
        c.drawRect(box(-w / 2 - 15, -h / 2 - 15, w + 30, h + 30), fill(C(70, 70, 74, al)))
        c.drawRect(box(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16), fill(C(255, 255, 255, al)))
        c.drawImage(CARDS[i], -w / 2, -h / 2, SAMP, skia.Paint(Alphaf=out))
        text(c, a.src, 0, h / 2 - 24, 27, YEL, out)
        c.restore()
    if l > .25:                                 # name block sits above the head, below the card
        ny, fs = max(500, GY - max(a.h, 2.12 if i < 2 else 0) * a.z * 1.03 - 205), 98 if len(a.name) < 13 else 84
        text(c, a.name, 540, ny, fs, WHT, clamp((l - .25) / .25) * out, None, .7 + .3 * back((l - .25) / .3))
        if l < REV:
            text(c, '???? M', 540, ny + 92, 66, YEL, clamp((l - .25) / .25))
        else:
            cu = ease((l - REV) / .45)
            v = a.h * cu
            m = f'{a.h:g}' if cu >= 1 else f'{v:.1f}'
            text(c, f'{m} M · {round(v * 3.281)} FT', 540, ny + 94, 72, YEL, out, None, 1 + .22 * math.exp(-(l - REV) * 9))
            text(c, f'= {a.h / 1.8:.1f} × YOU', 540, ny + 165, 46, WHT, out)
    c.drawRoundRect(box(460, 1520, 160, 66), 33, 33, fill(C(105, 105, 110, 215)))
    text(c, f'{i + 1}/{N}', 540, 1553, 42, WHT, 1, 0)


def ending(c, l):
    if l > .25:
        k = back((l - .25) / .35) * (1 + .02 * math.sin(l * 7))
        c.save()
        c.translate(540, 330)
        c.scale(k, k)
        c.drawRoundRect(box(-400, -72, 800, 144), 34, 34, fill(RED))
        text(c, 'SUBSCRIBE FOR MORE', 0, 0, 88, WHT, 1, 0)
        c.restore()
    if l > .6: text(c, 'WHO IS YOUR FAVORITE?', 540, 490, 88, WHT, (l - .6) / .2, None, .7 + .3 * back((l - .6) / .3))
    if l > .8: text(c, 'COMMENT BELOW', 540, 596, 56, YEL, (l - .8) / .2)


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
