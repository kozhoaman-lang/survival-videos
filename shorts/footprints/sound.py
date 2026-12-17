# Procedural soundtrack for "Следы" (10 s): mood music per scene + SFX on actions. -> footprints_audio.wav
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 10.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2))
sfx = np.zeros((N, 2))

S = [0, 2.0, 4.3, 6.5, 8.3, 9.0, 10]
FREEZE = 9.25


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


def filt(x, kind, f):
    return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)


def note(f):  # midi -> Hz
    return 440 * 2 ** ((f - 69) / 12)


def tone(freq, dur, wave='sine', a=0.005, r=0.3):
    t = np.arange(int(dur * SR)) / SR
    ph = 2 * np.pi * freq * t
    if wave == 'sine':
        x = np.sin(ph)
    elif wave == 'tri':
        x = 2 / np.pi * np.arcsin(np.sin(ph))
    elif wave == 'saw':
        x = 2 * (t * freq % 1) - 1
    elif wave == 'bell':
        x = np.sin(ph) + 0.4 * np.sin(ph * 2.76) * np.exp(-t * 6) + 0.2 * np.sin(ph * 5.4) * np.exp(-t * 10)
    return x * env(len(t), a, r)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


# ---------------- MUSIC (quiet bed, changes with mood) ----------------
# 1) hook: low tense drone A minor
t = np.arange(int(2.0 * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t) + 0.25 * np.sin(2 * np.pi * 110 * t * 1.003))
drone *= np.minimum(1, t / 0.3) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t))
put(mus, 0, drone, 0.22)

# 2) lost: plucked minor ostinato, 120 bpm eighths
seq = [57, 60, 64, 60, 57, 60, 65, 60, 57, 60, 64, 60, 56, 59, 64, 59]
for i, m in enumerate(seq):
    tt = S[1] + i * 0.144
    if tt < S[2]:
        put(mus, tt, tone(note(m), 0.4, 'tri', 0.003, 0.18), 0.16, -0.3 if i % 2 else 0.3)
put(mus, S[1], filt(tone(note(33), 2.3, 'saw', 0.05, 2.0), 'low', 400), 0.18)

# 3) discovery: tension -> bright major at the "!" moment
put(mus, S[2], filt(tone(note(45), 0.6, 'saw', 0.02, 0.5), 'low', 500), 0.15)
for i, m in enumerate([72, 76, 79, 84, 79, 84, 88, 91]):
    put(mus, S[2] + 0.9 + i * 0.15, tone(note(m), 0.6, 'bell', 0.002, 0.35), 0.11, (i % 3 - 1) * 0.4)
for m in [48, 55, 64]:
    put(mus, S[2] + 0.9, tone(note(m), 1.3, 'tri', 0.05, 0.9), 0.07)

# 4) running: bouncy major, 150 bpm, bass + pluck; cut dead at the hard cut
step = 60 / 150 / 2
bass = [36, 36, 43, 43, 41, 41, 43, 43]
mel = [72, 76, 79, 76, 77, 81, 79, 76, 72, 76, 79, 84]
i = 0
while S[3] + i * step < S[4] - 0.02:
    tt = S[3] + i * step
    put(mus, tt, tone(note(bass[i % 8]), 0.2, 'tri', 0.003, 0.1), 0.2)
    put(mus, tt, tone(note(mel[i % 12]), 0.25, 'tri', 0.002, 0.08), 0.1, 0.25)
    i += 1

# 5) match: high tremolo suspense
t5 = np.arange(int(0.7 * SR)) / SR
trem = np.sin(2 * np.pi * (880 + 300 * t5) * t5) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t5)) * np.minimum(1, t5 / 0.1)
put(mus, S[4], trem, 0.06)

# 6) twist stinger: DUN (9.0) ... DUNNN (freeze)
def brass(root, dur, r):
    x = sum(filt(tone(note(m), dur, 'saw', 0.01, r), 'low', 1400) for m in [root, root + 3, root + 7, root + 12])
    return x / 3


put(mus, S[5], brass(38, 0.3, 0.15), 0.35)
put(mus, FREEZE, brass(37, 0.78, 0.6), 0.45)

# ---------------- SFX ----------------
# wind, louder in the blizzard
w = filt(noise(DUR), 'band', [250, 1400])
tw = np.arange(N) / SR
lvl = np.interp(tw, [0, 2, 2.05, 4.3, 6.5, 8.3, 8.35, 9.0, 10], [0.02, 0.03, 0.09, 0.08, 0.05, 0.05, 0.02, 0.0, 0.0])
lvl *= 1 + 0.5 * np.sin(2 * np.pi * 0.7 * tw)
sfx[:, 0] += w * lvl
sfx[:, 1] += np.roll(w, 900) * lvl


def crunch(g=1.0):
    x = filt(noise(0.12), 'band', [700, 5000]) * env(int(0.12 * SR), 0.004, 0.035)
    x *= 1 + (rng.random(len(x)) > 0.92) * 2  # crackle
    return x * g


def heartbeat():
    return filt(tone(55, 0.25, 'sine', 0.003, 0.08) + 0.3 * noise(0.25) * env(int(0.25 * SR), 0.002, 0.02), 'low', 150)


def whoosh(d=0.35):
    x = noise(d)
    tt = np.arange(len(x)) / SR
    out = np.zeros_like(x)
    for k in range(6):  # sweep a band upward
        seg = slice(int(k * len(x) / 6), int((k + 1) * len(x) / 6))
        out[seg] = filt(x, 'band', [300 + k * 500, 900 + k * 900])[seg]
    return out * np.sin(np.pi * tt / d)


# 1) hook heartbeat
for b in [0.15, 0.4, 1.05, 1.3]:
    put(sfx, b, heartbeat(), 0.9)
# 2) footsteps (walk 1.1 Hz -> step every 0.4545 s)
for k in range(6):
    put(sfx, S[1] + 0.05 + k / 2.2, crunch(), 0.32, (-0.3, 0.3)[k % 2])
# 3) last steps, "!" pop, jump landing
for k in range(2):
    put(sfx, S[2] + 0.07 + k * 0.22, crunch(), 0.3)
put(sfx, S[2] + 0.55, tone(900, 0.15, 'sine', 0.001, 0.04) * np.linspace(1, 0, int(0.15 * SR)), 0.35)
put(sfx, S[2] + 0.55, tone(1400, 0.1, 'sine', 0.001, 0.03), 0.2)
for j in [0.9 + 1 / 2.4, 0.9 + 2 / 2.4]:
    put(sfx, S[2] + j, crunch(1.3), 0.4)
# 4) running steps (2.6 Hz -> step every 0.192 s)
k = 0
while S[3] + 0.04 + k / 5.2 < S[4]:
    put(sfx, S[3] + 0.04 + k / 5.2, crunch(), 0.26, (-0.2, 0.2)[k % 2])
    k += 1
# whooshes on cuts
for c in [S[1], S[2], S[3]]:
    put(sfx, c - 0.12, whoosh(), 0.25)
# record scratch at the hard cut
ts = np.arange(int(0.3 * SR)) / SR
scratch = filt(noise(0.3), 'band', [600, 3000]) * np.abs(np.sin(2 * np.pi * (14 - 30 * ts) * ts)) * env(len(ts), 0.002, 0.12)
put(sfx, S[4], scratch, 0.55)
# 5) boot lands: thud + crunch, then match ding
put(sfx, S[4] + 0.42, filt(tone(70, 0.3, 'sine', 0.002, 0.08), 'low', 200), 0.9)
put(sfx, S[4] + 0.42, crunch(1.5), 0.5)
put(sfx, S[4] + 0.5, tone(1760, 0.6, 'bell', 0.001, 0.3), 0.18)
# 6) shock hit + freeze: camera "shk" + boom
put(sfx, S[5], filt(noise(0.2), 'high', 2000) * env(int(0.2 * SR), 0.001, 0.05), 0.3)
put(sfx, FREEZE, filt(noise(0.25), 'high', 3000) * env(int(0.25 * SR), 0.001, 0.06), 0.5)
put(sfx, FREEZE, tone(45, 0.75, 'sine', 0.003, 0.35), 0.8)

# ---------------- mix ----------------
mix = mus * 0.8 + sfx
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
fade = np.ones(N)
fade[-int(0.05 * SR):] = np.linspace(1, 0, int(0.05 * SR))
mix *= fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.89
wavfile.write('footprints_audio.wav', SR, (mix * 32767).astype(np.int16))
print('done footprints_audio.wav', mix.shape)
