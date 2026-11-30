# Score + SFX + mix for "El pollo que vivió sin cabeza". Music and SFX are set to 50 % (-6 dB) of the voice's gated RMS,
# SFX peaks capped at 0.7 x the voice peak; only a linear master gain + a peak limiter on the whole mix.
import subprocess, sys
import numpy as np
from dsp import SR, ns, tt, rng, lp, hp, bp, place, pan, fades, integrated, colored, smooth_noise
import instruments
from instruments import brass, glock, snare, pluck, cymbal, timpani, triangle, pad, m2f, brush

VOICE = sys.argv[1] if len(sys.argv) > 1 else "../voice.mp3"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(float)
DUR = len(voice) / SR
N = len(voice)
R = rng(7)

# ---------------- music: a light country march in F, 116 bpm ----------------
BPM = 116; B = 60 / BPM
STOP, HIT, END = 28.0, 29.49, DUR
mus = np.zeros((2, N))
_pan = pan
def pan(x, p=0.0):
    x = np.asarray(x)
    return x if x.ndim == 2 else _pan(x, p)
F = 53  # F3 (tuba roots an octave down)
chords = [(F, [65, 69, 72]), (F, [65, 69, 72]), (F - 5, [60, 64, 67]), (F, [65, 69, 72]),
          (F + 5, [70, 74, 77]), (F, [65, 69, 72]), (F - 5, [60, 64, 67]), (F, [65, 69, 72])]
tune = [(72, 1), (74, .5), (72, .5), (69, 1), (65, 1), (67, 1), (69, .5), (67, .5), (64, 2),
        (65, 1), (69, 1), (72, 1.5), (74, .5), (72, 1), (70, 1), (69, 2), (77, 1), (76, .5), (74, .5), (72, 1), (69, 1),
        (70, 1), (69, .5), (67, .5), (65, 2), (69, 1), (67, 1), (64, 1), (60, 1), (65, 3), (0, 1)]
def bars(t0, t1):
    k, t = 0, t0
    while t < t1:
        yield k, t
        k += 1; t += 4 * B
for k, t in bars(0.0, STOP):
    root, tri = chords[k % 8]
    for beat in range(4):
        tb = t + beat * B
        if tb >= STOP: break
        if beat % 2 == 0: place(mus, pan(brass(m2f(root - 12 + (7 if beat == 2 else 0)), B * 0.8, 0.55, R, "tuba"), -0.1), tb, 0.9)
        else:
            for n in tri: place(mus, pan(pluck(m2f(n), 0.32, R, 0.6, 0.65), 0.25), tb, 0.55)
            place(mus, pan(snare(0.35, R, 0.25), 0.1), tb, 0.45)
        place(mus, pan(brush(0.25, R), -0.2), tb + B / 2, 0.35)
# melody on glockenspiel from bar 2, twice through
tm = 4 * B
for rep in range(3):
    for n, d in tune:
        if tm >= STOP - 0.2: break
        if n: place(mus, pan(glock(m2f(n + 12), 0.45, R, 1.2), 0.3), tm, 0.5)
        tm += d * B
# stop for the twist line: a low held drone, then the button + resume at HIT
dr = pad([m2f(41), m2f(48)], HIT - STOP + 0.2, 0.45, R, 0.25, 0.4, 600)
place(mus, pan(dr, 0), STOP, 0.8)
place(mus, pan(timpani(m2f(41), 0.9, R), 0), HIT, 1.2)
place(mus, pan(cymbal(0.55, R, 2.0), 0.2), HIT, 0.6)
for k, t in bars(HIT + 0.05, END - 0.6):
    root, tri = chords[(k + 4) % 8]
    for beat in range(4):
        tb = t + beat * B
        if tb >= END - 0.6: break
        if beat % 2 == 0: place(mus, pan(brass(m2f(root - 12), B * 0.8, 0.6, R, "tuba"), -0.1), tb, 0.9)
        else:
            for n in tri: place(mus, pan(pluck(m2f(n), 0.36, R, 0.6, 0.65), 0.25), tb, 0.55)


tl = HIT + 0.05
for n, d in [(72, .5), (74, .5), (77, 1), (81, 1.5)]:
    if tl < END - 0.3: place(mus, pan(glock(m2f(n + 12), 0.55, R, 1.4), 0.3), tl, 0.55)
    tl += d * B
# final button: tuba + glock chord on the last beat
place(mus, pan(brass(m2f(41), 0.5, 0.7, R, "tuba"), 0), END - 0.55, 1.0)
for n in (77, 81, 84): place(mus, pan(glock(m2f(n), 0.5, R, 1.0), 0.2), END - 0.55, 0.45)
mus *= np.clip((DUR - np.arange(N) / SR) / 0.08, 0, 1)

# ---------------- SFX ----------------
sfx = np.zeros((2, N))
def whoosh(dur=0.55, up=True):
    n = ns(dur); t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    nz = colored(n, R, -1.0)
    lo = bp(nz, 350, 1400) if up else bp(nz, 250, 900)
    hi = bp(nz, 1400, 5000)
    return fades((lo * 0.8 + hi * 0.35 * env) * env, 0.005, 0.05)
def tick(vel=0.6, f=2600):
    n = ns(0.05); t = np.arange(n) / SR
    return fades(bp(R.standard_normal(n), f * 0.6, f * 1.6) * np.exp(-t / 0.006) * vel, 0.0003, 0.01)
def thump(vel=0.8):
    n = ns(0.35); t = np.arange(n) / SR
    return fades(np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09) * vel, 0.001, 0.05)
def boing(vel=0.6):
    n = ns(0.5); t = np.arange(n) / SR
    f = 180 + 160 * np.exp(-t / 0.12) + 25 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.2)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * vel, 0.002, 0.05)
for t0 in (5.47, 8.62, 15.5, 27.95): place(sfx, pan(whoosh(), 0), t0, 0.9)
place(sfx, pan(thump(0.9), 0), 12.06, 1.0); place(sfx, pan(boing(0.6), 0.1), 12.08, 0.7)
for i in range(14): place(sfx, pan(tick(0.35, 2200), -0.2 + 0.05 * (i % 3)), 12.25 + i * 0.227, 0.6)   # little steps
pe = 15.65 + (np.pi / 2) / 7.5
while pe < 18.0:
    place(sfx, pan(tick(0.8, 3200), -0.25), pe, 0.9); place(sfx, pan(tick(0.4, 1800), -0.25), pe + 0.04, 0.6); pe += 2 * np.pi / 7.5
# axe on the shoulder: a soft wooden knock as he sets off
place(sfx, pan(thump(0.4), 0.2), 7.55, 0.5)
# dusk crickets under the explanation
n = ns(746 / 30 - 537 / 30); t = np.arange(n) / SR
cr = bp(R.standard_normal(n), 4200, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.6 * t) > 0.6)
place(sfx, pan(fades(cr * 0.25, 0.5, 0.6), 0.4), 537 / 30, 1.0)
# fair crowd murmur
n = ns(DUR - 24.75); t = np.arange(n) / SR
mur = bp(colored(n, R, -0.5), 250, 1800) * (0.6 + 0.4 * smooth_noise(n, R, 3.0))
place(sfx, pan(fades(mur * 0.4, 0.6, 0.3), -0.3), 24.75, 1.0)
# cha-ching on "pagando"
place(sfx, pan(triangle(0.6, R, 1.0, 2637), 0.3), HIT + 0.02, 0.7)
for k, f in enumerate((2093, 2637)): place(sfx, pan(glock(f, 0.7, R, 1.0), 0.3), HIT + 0.1 + k * 0.09, 0.8)

# ---------------- levels ----------------
def gated_rms(x):
    m = np.abs(x).max(0) if x.ndim == 2 else np.abs(x)
    w = ns(0.05); k = len(m) // w
    blk = np.sqrt(np.mean((x if x.ndim == 1 else x.mean(0))[: k * w].reshape(k, w) ** 2, 1))
    thr = 10 ** (-40 / 20) * blk.max()
    return np.sqrt(np.mean(blk[blk > thr] ** 2))
vr, vpk = gated_rms(voice), np.abs(voice).max()
MUSIC_DB = -13  # música: un poco más baja que -10 (preferencia de la usuaria)
mus *= 10 ** (MUSIC_DB / 20) * vr / gated_rms(mus)
sfx *= 0.5 * vr / gated_rms(sfx)
if np.abs(sfx).max() > 0.7 * vpk: sfx *= 0.7 * vpk / np.abs(sfx).max()
db = lambda a, b: 20 * np.log10(a / b)
print(f"music vs voice (gated RMS): {db(gated_rms(mus), vr):+.1f} dB | sfx: {db(gated_rms(sfx), vr):+.1f} dB | sfx peak / voice peak {np.abs(sfx).max() / vpk:.2f}")
mix = np.stack([voice, voice]) + mus + sfx
L = integrated(mix)[0] if isinstance(integrated(mix), tuple) else integrated(mix)
mix *= 10 ** ((-14.0 - L) / 20)
# look-ahead peak limiter at -1 dBFS
ceil = 10 ** (-1 / 20); pk = np.abs(mix).max(0); look = ns(0.003)
need = np.minimum(1, ceil / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d
g = minimum_filter1d(need, 2 * look + 1)
a = np.exp(-1 / (0.08 * SR)); out = np.empty_like(g); cur = 1.0
for i in range(len(g)):
    cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * a
    out[i] = cur
mix *= out
L2 = integrated(mix); L2 = L2[0] if isinstance(L2, tuple) else L2
print(f"master: {L2:.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.2f} dBFS, {DUR:.2f} s")
import wave
pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
with wave.open("mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
