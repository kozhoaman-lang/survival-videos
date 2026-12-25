"""Original score + sound effects, synthesised from scratch (nothing to claim). python3 audio.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; HOOK, LEAD, STEP, NM, END, REV = 1.0, 2.35, 3.63, 14, 5.4, .95   # same clock as video.py; STEP = 8 beats at 132 BPM
HT = [.9, 1, 1.3, 1.6, 1.9, 2.1, 2.3, 2.5, 2.8, 3, 4.2, 5, 8, 12]
DUR = LEAD + NM * STEP + END; B = STEP / 8; rng = np.random.default_rng(3); T = int(DUR * SR)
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
def bell(m, d=.34):
    """phonk cowbell lead"""
    t = tt(d); f = hz(m)
    x = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.481 * t))
    return np.tanh(1.5 * filt(x, [f * .9, f * 5], 'band')) * np.exp(-9 * t) * np.minimum(1, t / .002)
kk, hh, cl = kick(), hat(), clap()
# --- music: D minor, one bar pair per monster
MEL = [[74, 77, 81, 77, 80, 77, 74, 73], [74, 77, 82, 81, 77, 74, 70, 69], [72, 75, 79, 75, 78, 75, 72, 69], [73, 76, 81, 79, 76, 73, 70, 69]]
ROOT = [38, 34, 36, 33]
for b in range(NM + 1):
    t0 = LEAD + b * STEP; q = b % 4; lvl = min(1, b / 5); last = b == NM
    for i, m in enumerate(MEL[q]):
        put(mus, box(m), t0 + i * B, .2); put(wet, box(m), t0 + i * B, .2)
        if i % 2 and b > 2: put(mus, box(m + 12, .9), t0 + (i + .5) * B, .075)
    if b > 1 and not last:                      # cowbell riff joins on the third monster
        for st, k in ((0, 0), (.75, 0), (1.5, 2), (2.5, 0), (3.25, 3), (4, 0), (4.75, 0), (5.5, 2), (6.5, 4), (7.25, 2)):
            put(mus, bell(MEL[q][k] - 12), t0 + st * B, .10 + .05 * lvl)
    for ch in (0, 3, 7): put(wet, box(ROOT[q] + 24 + ch, 3.6), t0, .10)
    if last: put(mus, bass(38, 3.4), t0, .55); break
    pat = [(0, 1.4), (1.5, .5), (3, .9), (4, 1.4), (5.5, .5), (6.5, 1.2)] if b > 1 else [(0, 3.5), (4, 3.5)]
    for s, d in pat: put(mus, bass(ROOT[q] + (12 if s in (3, 6.5) and b > 5 else 0), d * B), t0 + s * B, .34 + .14 * lvl)
    if b > 0:
        for s in (0, 1.5, 4, 5.5) if b > 3 else (0, 4): put(mus, kk, t0 + s * B, .62)
        for s in (2, 6): put(mus, cl, t0 + s * B, .22 + .1 * lvl)
        for s in range(16): put(mus, hh, t0 + s * B / 2, (.05 if s % 2 else .09) * (.5 + .5 * lvl))
# --- hook: hit, drone, then a long whoosh back to the human
put(fx, boom(.9), .02, 1.); put(fx, boom(.3), .09, .4)
t = tt(LEAD); put(mus, (np.sin(2 * np.pi * 36.7 * t) + .5 * np.sin(2 * np.pi * 38.9 * t)) * np.minimum(1, t * 6) * np.minimum(1, (LEAD - t) * 8), 0, .28)
for i, m in enumerate((86, 85, 81, 80)): put(wet, box(m), .15 + i * B / 2, .3)
put(fx, whoosh(.95), HOOK - .1, .75); put(fx, boom(.35), HOOK + .57, .8)
# --- each monster: whoosh on the move, heavy hit when the number and the card land
for i, h in enumerate(HT):
    t0 = LEAD + i * STEP; s = float(np.clip(np.log(h / .9) / np.log(12 / .9), 0, 1))
    put(fx, whoosh(.8), t0 - .05, .46 + .12 * s); put(fx, boom(s), t0 + REV, .8 + .3 * s)
    u = tt(.05); put(fx, np.sin(2 * np.pi * 620 * u) * np.exp(-90 * u), t0 + .42, .22)
    u = tt(.12); put(fx, filt(rng.standard_normal(len(u)), 2500, 'high') * np.exp(-45 * u), t0 + REV, .25)
e = LEAD + NM * STEP; put(fx, whoosh(1.4), e, .55); put(fx, boom(.5), e + 1.2, .7); put(fx, box(86) + box(93), e + 2.0, .3)
n = int(1.8 * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.4); ir = filt(ir, [300, 5500], 'band'); ir /= np.sqrt((ir ** 2).sum())
rvb = fftconvolve(wet + .18 * fx, ir)[:T]
env = np.convolve(np.abs(fx), np.ones(4800) / 4800, 'same'); duck = 1 / (1 + 2.2 * env)
L = np.roll(rvb, int(.011 * SR)); mix = np.stack([mus * duck + fx + .55 * rvb, mus * duck + fx + .55 * L], 1)
mix = np.tanh(mix * 1.05); f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
wavfile.write(sys.argv[1], SR, (mix / np.abs(mix).max() * .93 * 32767).astype(np.int16)); print('audio', round(DUR, 2), 's')
