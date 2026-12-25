"""Original score + sound effects, synthesised from scratch (nothing to claim). python3 audio.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; HOOK, STEP, NM, END, REV = 1.9, 3.72, 14, 4.6, 1.15
HT = [.9, 1, 1.3, 1.6, 1.9, 2.1, 2.3, 2.5, 2.8, 3, 4.2, 5, 8, 12]
DUR = HOOK + NM * STEP + END; B = STEP / 8; rng = np.random.default_rng(3); T = int(DUR * SR)
mus, fx, wet = np.zeros(T), np.zeros(T), np.zeros(T)
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def put(buf, x, t, g=1.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), T - i)
    if n > 0: buf[i:i + n] += x[:n] * g
def tt(d): return np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def box(m, d=1.6):
    t = tt(d); f = hz(m) * (1 + .0025 * np.sin(2 * np.pi * 4.3 * t))
    p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) * np.exp(-3.2 * t) + .45 * np.sin(3.01 * p) * np.exp(-7 * t) + .2 * np.sin(6.2 * p) * np.exp(-14 * t)) * np.minimum(1, t / .002)
def bass(m, d):
    t = tt(d); f = hz(m) * (1 + .5 * np.exp(-40 * t)); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(2.6 * x) * np.exp(-1.6 * t) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03)
def kick(): t = tt(.32); return np.sin(2 * np.pi * np.cumsum(48 + 130 * np.exp(-38 * t)) / SR) * np.exp(-11 * t)
def hat(d=.05): t = tt(d); return filt(rng.standard_normal(len(t)), 7500, 'high') * np.exp(-70 * t)
def clap(): t = tt(.22); return filt(rng.standard_normal(len(t)), [900, 4200], 'band') * (np.exp(-22 * t) + .7 * np.exp(-90 * np.abs(t - .018)))
def boom(s):
    t = tt(1.1 + s * .9); f = 34 + (95 - 30 * s) * np.exp(-(16 - 6 * s) * t)
    x = np.tanh((1.6 + 1.6 * s) * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-(4.4 - 2.2 * s) * t)
    n = filt(rng.standard_normal(len(t)), 900, 'low') * np.exp(-14 * t) * 1.6
    return x + n
def whoosh(d=.75):
    t = tt(d); n = rng.standard_normal(len(t)); u = t / d; out = np.zeros(len(t))
    for f, c in ((500, .25), (1100, .45), (2300, .6), (1200, .8)): out += filt(n, [f * .7, f * 1.4], 'band') * np.exp(-((u - c) / .16) ** 2)
    return out
def growl(s):
    """bigger monster -> lower, longer voice"""
    d = .75 + .9 * s; t = tt(d); f0 = 125 - 82 * s; f = f0 * (1 + .25 * np.sin(np.pi * t / d) + .05 * np.sin(2 * np.pi * 6 * t))
    p = np.cumsum(f) / SR; saw = 2 * (p % 1) - 1; am = .55 + .45 * np.sin(2 * np.pi * (24 + 6 * np.sin(5 * t)) * t)
    x = (saw + .7 * rng.standard_normal(len(t))) * am; y = sum(filt(x, [a * (1 - .4 * s), b * (1 - .4 * s)], 'band') for a, b in ((250, 520), (800, 1250), (1900, 2700)))
    return np.tanh(1.8 * y) * np.sin(np.pi * np.minimum(1, t / d)) ** .6
kk, hh, cl = kick(), hat(), clap()
# --- music: D minor, one bar pair per monster
MEL = [[74, 77, 81, 77, 80, 77, 74, 73], [74, 77, 82, 81, 77, 74, 70, 69], [72, 75, 79, 75, 78, 75, 72, 69], [73, 76, 81, 79, 76, 73, 70, 69]]
ROOT = [38, 34, 36, 33]
for b in range(NM + 1):
    t0 = HOOK + b * STEP; q = b % 4; lvl = min(1, b / 5); last = b == NM
    for i, m in enumerate(MEL[q]):
        put(mus, box(m), t0 + i * B, .2); put(wet, box(m), t0 + i * B, .2)
        if i % 2 and b > 2: put(mus, box(m + 12, .9), t0 + (i + .5) * B, .075)
    for ch in (0, 3, 7): put(wet, box(ROOT[q] + 24 + ch, 3.6), t0, .10)
    if last: put(mus, bass(38, 3.4), t0, .55); break
    pat = [(0, 1.4), (1.5, .5), (3, .9), (4, 1.4), (5.5, .5), (6.5, 1.2)] if b > 1 else [(0, 3.5), (4, 3.5)]
    for s, d in pat: put(mus, bass(ROOT[q] + (12 if s in (3, 6.5) and b > 5 else 0), d * B), t0 + s * B, .34 + .14 * lvl)
    if b > 0:
        for s in (0, 1.5, 4, 5.5) if b > 3 else (0, 4): put(mus, kk, t0 + s * B, .62)
        for s in (2, 6): put(mus, cl, t0 + s * B, .22 + .1 * lvl)
        for s in range(16): put(mus, hh, t0 + s * B / 2, (.05 if s % 2 else .09) * (.5 + .5 * lvl))
# --- hook: hit, drone, riser
put(fx, boom(.8), .02, .9); put(fx, growl(.7), .12, .5); put(fx, boom(.4), .27, .5)
t = tt(HOOK); r = filt(rng.standard_normal(len(t)), [600, 5000], 'band') * (t / HOOK) ** 3; put(fx, r, 0, .45)
put(mus, (np.sin(2 * np.pi * 36.7 * t) + .5 * np.sin(2 * np.pi * 38.9 * t)) * np.minimum(1, t * 4) * np.minimum(1, (HOOK - t) * 8), 0, .3)
for i, m in enumerate((86, 85, 81, 80)): put(wet, box(m), .3 + i * .36, .3)
# --- one set of effects per monster
for i, h in enumerate(HT):
    t0 = HOOK + i * STEP; s = float(np.clip(np.log(h / .9) / np.log(12 / .9), 0, 1))
    put(fx, whoosh(), t0 - .08, .34 + .12 * s); put(fx, boom(s), t0 + REV, .62 + .38 * s); put(fx, growl(s), t0 + REV + .06, .30 + .26 * s)
    for j in range(7): u = tt(.03); put(fx, np.sin(2 * np.pi * (900 + 110 * j) * u) * np.exp(-150 * u), t0 + REV + .03 + .055 * j, .10)
    if i:
        for j in (.22, .46, .7): u = tt(.09); put(fx, filt(rng.standard_normal(len(u)), 420, 'low') * np.exp(-50 * u), t0 + j, .5)
e = HOOK + NM * STEP; put(fx, whoosh(1.3), e, .4); put(fx, boom(.6), e + .27, .7); put(fx, box(86) + box(93), e + .62, .22)
n = int(1.8 * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.4); ir = filt(ir, [300, 5500], 'band'); ir /= np.sqrt((ir ** 2).sum())
rvb = fftconvolve(wet + .18 * fx, ir)[:T]
env = np.convolve(np.abs(fx), np.ones(4800) / 4800, 'same'); duck = 1 / (1 + 2.2 * env)
L = np.roll(rvb, int(.011 * SR)); mix = np.stack([mus * duck + fx + .55 * rvb, mus * duck + fx + .55 * L], 1)
mix = np.tanh(mix * 1.05); f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
wavfile.write(sys.argv[1], SR, (mix / np.abs(mix).max() * .93 * 32767).astype(np.int16)); print('audio', round(DUR, 2), 's')
