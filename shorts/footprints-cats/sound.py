# Procedural meme soundtrack for the cube-cat "Следы" remake (10 s): bouncy bed + meme SFX on every action.
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 10.0
N = int(SR * DUR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2))
sfx = np.zeros((N, 2))

S = [0, 1.1, 2.2, 3.4, 4.5, 5.6, 6.7, 7.8, 8.9, 10]
FREEZES = [(3.85, 4.5), (8.2, 8.9), (9.45, 10.0)]


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def put(buf, t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    buf[i:i + len(sig), 0] += sig * np.sqrt(0.5 * (1 - pan))
    buf[i:i + len(sig), 1] += sig * np.sqrt(0.5 * (1 + pan))


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def osc(freq_curve, wave='sine'):
    ph = 2 * np.pi * np.cumsum(freq_curve) / SR
    if wave == 'sine':
        return np.sin(ph)
    if wave == 'tri':
        return 2 / np.pi * np.arcsin(np.sin(ph))
    if wave == 'saw':
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if wave == 'square':
        return np.sign(np.sin(ph))


def tone(f, dur, wave='tri', a=0.003, r=0.15):
    n = int(dur * SR)
    return osc(np.full(n, f), wave) * env(n, a, r)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


# ---------- meme SFX ----------
def whoosh(d=0.35, up=True):
    x, n = noise(d), int(d * SR)
    out = np.zeros(n)
    for k in range(8):
        lo = 300 + (k if up else 7 - k) * 450
        seg = slice(int(k * n / 8), int((k + 1) * n / 8))
        out[seg] = filt(x, 'band', [lo, lo * 2.2])[seg]
    return out * np.sin(np.pi * np.arange(n) / n) ** 1.5


def boom(d=1.2):  # vine-style boom: pitched-down sine + body + noise click
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 90 * np.exp(-t * 2.2) + 38
    x = osc(f, 'sine') * np.exp(-t * 3.2) + 0.5 * np.tanh(3 * osc(f * 2, 'sine')) * np.exp(-t * 6)
    x += filt(noise(d), 'low', 900) * np.exp(-t * 30) * 0.6
    return np.tanh(x * 1.6)


def meow(d=0.55, f0=520, angry=False):  # m-e-o-w: pitch rise/fall through moving vowel formants
    n = int(d * SR)
    u = np.arange(n) / n
    f = f0 * (0.8 + 0.55 * np.sin(np.pi * u ** 0.8)) * (1 + 0.015 * np.sin(2 * np.pi * 6 * u * d))
    src = osc(f, 'saw') + (0.3 * noise(d) if angry else 0)
    out = np.zeros(n)
    F1 = np.interp(u, [0, 0.25, 0.6, 1], [300, 800, 700, 350])
    F2 = np.interp(u, [0, 0.25, 0.6, 1], [1200, 1900, 1100, 800])
    for k in range(10):
        seg = slice(int(k * n / 10), int((k + 1) * n / 10))
        m = (k + 0.5) / 10
        f1, f2 = np.interp(m, u, F1), np.interp(m, u, F2)
        y = filt(src, 'band', [f1 * 0.7, f1 * 1.3]) + 0.6 * filt(src, 'band', [f2 * 0.8, f2 * 1.2])
        out[seg] = y[seg]
    e = np.minimum(1, u / 0.12) * np.minimum(1, (1 - u) / 0.3)
    return out * e * (1.5 if angry else 1)


def boing(d=0.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 220 + 160 * np.exp(-t * 6) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 3)
    return osc(f, 'sine') * env(n, 0.002, 0.18)


def pop():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return osc(1200 * np.exp(-t * 25) + 300, 'sine') * env(n, 0.001, 0.03)


def splash():
    d = 0.7
    t = np.arange(int(d * SR)) / SR
    x = filt(noise(d), 'band', [400, 4000]) * np.exp(-t * 6)
    for b in range(8):  # bubbles
        tb = rng.uniform(0.05, 0.5)
        put_local = int(tb * SR)
        bub = tone(rng.uniform(600, 1400), 0.06, 'sine', 0.001, 0.02)
        x[put_local:put_local + len(bub)] += bub * 0.6
    return x


def stretch(d=1.0):  # slide whistle up/down wobble
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 500 + 250 * np.sin(2 * np.pi * 2.2 * t)
    return osc(f, 'sine') * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.1)


def fall_whistle(d=0.8):
    n = int(d * SR)
    t = np.arange(n) / SR
    return osc(1800 - 1500 * t / d, 'sine') * np.minimum(1, t / 0.05) * 0.8


def rise_whistle(d=0.7):
    n = int(d * SR)
    t = np.arange(n) / SR
    return osc(400 + 1600 * (t / d) ** 1.5, 'sine') * np.minimum(1, (d - t) / 0.1)


def scratch():
    d = 0.35
    t = np.arange(int(d * SR)) / SR
    return filt(noise(d), 'band', [600, 3500]) * np.abs(np.sin(2 * np.pi * (16 - 30 * t) * t)) * env(len(t), 0.002, 0.14)


def dramatic():  # dun-dun-DUNNN
    out = np.zeros(int(1.0 * SR))
    for i, (m, dd) in enumerate([(40, 0.15), (39, 0.15), (35, 0.6)]):
        x = sum(filt(tone(note(mm), dd + 0.25, 'saw', 0.005, dd), 'low', 1200) for mm in [m, m + 3, m + 7, m + 12]) / 3
        st = int(i * 0.18 * SR)
        out[st:st + len(x)] += x[: len(out) - st]
    return out




def crunch(g=1.0):
    n = int(0.11 * SR)
    x = filt(noise(0.11), 'band', [700, 5000]) * env(n, 0.003, 0.03)
    return x * (1 + (rng.random(n) > 0.92) * 2) * g


def sad_trombone():  # wah wah wah waaah
    out = np.zeros(int(1.3 * SR))
    for i, (m, d) in enumerate([(58, 0.25), (57, 0.25), (56, 0.25), (55, 0.55)]):
        n = int(d * SR)
        t = np.arange(n) / SR
        f = note(m) * (1 + (0.02 * np.sin(2 * np.pi * 6 * t) if i == 3 else 0))
        x = filt(osc(np.full(n, 1.0) * f, 'saw'), 'band', [300, 1500]) * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.06)
        st = int(i * 0.27 * SR)
        out[st:st + n] += x[: len(out) - st]
    return out


# ---------- music bed: bouncy loop 150 bpm; sad minor in scene 3; silent on freezes ----------
step = 60 / 150 / 2
i = 0
while i * step < DUR:
    tt = i * step
    sad = S[2] <= tt < S[3]
    frozen = any(a <= tt < b for a, b in FREEZES)
    if not frozen:
        bass = [45, 45, 52, 52, 48, 48, 52, 52] if sad else [48, 48, 55, 55, 53, 53, 55, 55]
        mel = [69, 0, 72, 0, 76, 0, 72, 0] if sad else [72, 0, 76, 79, 77, 0, 74, 76, 72, 0, 79, 0, 77, 76, 74, 0]
        put(mus, tt, tone(note(bass[i % 8]) / 2, 0.2, 'square', 0.002, 0.08), 0.1)
        if mel[i % len(mel)]:
            put(mus, tt, tone(note(mel[i % len(mel)]), 0.22, 'tri', 0.002, 0.07), 0.09, 0.2)
        if i % 2 == 0 and not sad:
            put(mus, tt, filt(noise(0.04), 'high', 6000) * env(int(0.04 * SR), 0.001, 0.01), 0.12)
    i += 1
for a, b in FREEZES:
    mus[int(a * SR):int(b * SR)] *= 0

# wind under the snowy scenes
w = filt(noise(DUR), 'band', [250, 1400])
tw = np.arange(N) / SR
lvl = np.interp(tw, [0, 1.1, 1.15, 2.2, 3.4, 3.85, 3.9, 4.5, 6.7, 7.8, 10], [0.03, 0.03, 0.12, 0.1, 0.08, 0.06, 0, 0.04, 0.04, 0, 0])
sfx[:, 0] += w * lvl
sfx[:, 1] += np.roll(w, 700) * lvl

# ---------- SFX timeline ----------
put(sfx, 0.0, boom(), 0.9)                               # 1 hook snap zoom
put(sfx, 0.1, meow(0.6, 620), 0.7, -0.2)
put(sfx, S[1] - 0.15, whoosh(), 0.45)                    # 2 blizzard walk
for k in range(5):
    put(sfx, S[1] + 0.05 + k * 0.24, crunch(), 0.35, (-0.3, 0.3)[k % 2])
put(sfx, S[2] - 0.1, whoosh(0.25), 0.35)                 # 3 sad close-up
for t0 in [0.15, 0.4, 0.65]:
    put(sfx, S[2] + t0 + 0.13, pop(), 0.4)               # snow cubes plop on head
    put(sfx, S[2] + t0 + 0.13, crunch(0.8), 0.3)
put(sfx, S[2] + 0.05, sad_trombone(), 0.35)
put(sfx, S[3], whoosh(0.25), 0.4)                        # 4 sees prints
put(sfx, S[3] + 0.25, boom(0.6), 0.6)
put(sfx, FREEZES[0][0], scratch(), 0.7)                  #   ??? freeze
put(sfx, FREEZES[0][0] + 0.04, pop(), 0.5)
put(sfx, S[4], boing(), 0.6)                             # 5 joy jumps
put(sfx, S[4] + 0.38, boing(0.4), 0.45)
put(sfx, S[4] + 0.1, meow(0.45, 760), 0.6, 0.3)
put(sfx, S[4] + 0.2, tone(note(88), 0.4, 'tri', 0.001, 0.2) + tone(note(95), 0.4, 'tri', 0.001, 0.2), 0.2)
put(sfx, S[5] - 0.1, whoosh(0.3), 0.5)                   # 6 running
k = 0
while S[5] + 0.03 + k * 0.13 < S[6]:
    put(sfx, S[5] + 0.03 + k * 0.13, crunch(), 0.28, (-0.2, 0.2)[k % 2])
    k += 1
put(sfx, S[6], scratch(), 0.6)                           # 7 paw lands in print
put(sfx, S[6] + 0.05, fall_whistle(0.4), 0.25)
put(sfx, S[6] + 0.45, boom(0.7), 0.8)
put(sfx, S[6] + 0.45, crunch(1.5), 0.5)
put(sfx, S[6] + 0.52, tone(1760, 0.5, 'sine', 0.001, 0.2) + tone(2637, 0.5, 'sine', 0.001, 0.15), 0.2)
put(sfx, S[7], boom(0.5), 0.7)                           # 8 snap zoom -> NOOO
put(sfx, S[7] + 0.05, meow(0.35, 880), 0.55)
put(sfx, FREEZES[1][0], dramatic(), 0.6)
put(sfx, FREEZES[1][0] + 0.36, boom(0.5), 0.6)
put(sfx, S[8], whoosh(0.3, up=False), 0.45)              # 9 aerial: circle + snowman waves
put(sfx, S[8] + 0.15, fall_whistle(0.25), 0.3)           # jaw drop
put(sfx, S[8] + 0.35, tone(note(84), 0.12, 'square', 0.001, 0.05) * 0.5, 0.25)
put(sfx, FREEZES[2][0], scratch(), 0.6)                  #   final ??? freeze
put(sfx, FREEZES[2][0] + 0.02, boom(0.55), 0.9)
put(sfx, FREEZES[2][0] + 0.05, meow(0.5, 500), 0.6)

mix = mus * 0.7 + sfx
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
fade = np.ones(N)
fade[-int(0.04 * SR):] = np.linspace(1, 0, int(0.04 * SR))
mix *= fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.89
wavfile.write('footprints_cats_audio.wav', SR, (mix * 32767).astype(np.int16))
print('done footprints_cats_audio.wav')
