# Score + SFX + mix for "La Guerra del Cerdo". Music at MUSIC_DB under the voice's gated RMS, SFX at -6 dB,
# SFX peaks capped at 0.7 x the voice peak; only a linear master gain + a peak limiter on the whole mix.
import subprocess, sys
import numpy as np
from dsp import SR, ns, rng, lp, bp, place, pan, fades, integrated, colored, smooth_noise
from instruments import brass, glock, snare, pluck, cymbal, timpani, pad, m2f, brush, fife, triangle

VOICE = sys.argv[1] if len(sys.argv) > 1 else "../voice.mp3"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(float)
DUR = 1125 / 30
voice = np.pad(voice, (0, max(0, ns(DUR) - len(voice))))[: ns(DUR)]
N = len(voice)
R = rng(11)
_pan = pan
def pan(x, p=0.0):
    x = np.asarray(x)
    return x if x.ndim == 2 else _pan(x, p)

# ---------------- music: a fife-and-drum march in G, 112 bpm ----------------
BPM = 112; B = 60 / BPM
STOP, HIT, END = 27.4, 32.34, 36.5   # silent on the admiral, back on "compartieron", sad tag on "fue el cerdo"
mus = np.zeros((2, N))
G = 55
chords = [(G, [67, 71, 74]), (G, [67, 71, 74]), (G + 7, [62, 66, 69]), (G, [67, 71, 74]),
          (G + 5, [60, 64, 67]), (G, [67, 71, 74]), (G + 7, [62, 66, 69]), (G, [67, 71, 74])]
tune = [(79, .5), (81, .5), (83, 1), (83, 1), (81, .5), (79, .5), (78, 1), (76, 1), (74, 2),
        (79, .5), (81, .5), (83, 1), (86, 1), (83, .5), (81, .5), (79, 1), (78, 1), (79, 2),
        (74, 1), (79, 1), (78, .5), (76, .5), (74, 1), (76, 1), (78, 1), (79, 2), (0, 1)]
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
        if beat % 2 == 0: place(mus, pan(brass(m2f(root - 12 + (7 if beat == 2 else 0)), B * 0.8, 0.55, R, "tuba"), -0.1), tb, 0.85)
        else:
            for n in tri: place(mus, pan(pluck(m2f(n), 0.3, R, 0.6, 0.6), 0.25), tb, 0.45)
        place(mus, pan(snare(0.45 if beat % 2 else 0.3, R, 0.25), 0.1), tb, 0.5)
        place(mus, pan(snare(0.2, R, 0.2), 0.1), tb + B / 2, 0.35)
tm = 4 * B
for rep in range(4):
    for n, d in tune:
        if tm >= STOP - 0.3: break
        if n: place(mus, pan(fife(m2f(n), d * B * 0.9, 0.55, R), 0.2), tm, 0.5)
        tm += d * B
dr = pad([m2f(43), m2f(50)], HIT - STOP + 0.2, 0.4, R, 0.4, 0.4, 600)
place(mus, pan(dr, 0), STOP, 0.6)
place(mus, pan(cymbal(0.4, R, 1.6), 0.2), HIT, 0.45)
for k, t in bars(HIT, END - 0.2):
    root, tri = chords[(k + 4) % 8]
    for beat in range(4):
        tb = t + beat * B
        if tb >= END - 0.2: break
        if beat % 2 == 0: place(mus, pan(brass(m2f(root - 12), B * 0.8, 0.5, R, "soft"), -0.1), tb, 0.8)
        else:
            for n in tri: place(mus, pan(pluck(m2f(n), 0.3, R, 0.6, 0.6), 0.25), tb, 0.45)
tl = HIT
for n, d in [(74, 1), (79, 1), (78, .5), (76, .5), (74, 1), (76, 1), (78, 1)]:
    if tl < END - 0.3: place(mus, pan(fife(m2f(n), d * B * 0.9, 0.45, R), 0.2), tl, 0.45)
    tl += d * B
# sad "wah wah wah waaah" on "fue el cerdo"
tw = 36.55
for n, d in [(62, 0.32), (61, 0.32), (60, 0.32), (59, 0.75)]:
    place(mus, pan(brass(m2f(n - 12), d, 0.7, R, "horn", fall=-60 if d > 0.5 else 0), 0), tw, 1.0); tw += d
mus *= np.clip((DUR - np.arange(N) / SR) / 0.08, 0, 1)

# ---------------- SFX ----------------
sfx = np.zeros((2, N))
def whoosh(dur=0.55):
    n = ns(dur); t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    nz = colored(n, R, -1.0)
    return fades((bp(nz, 350, 1400) * 0.8 + bp(nz, 1400, 5000) * 0.35 * env) * env, 0.005, 0.05)
def tick(vel=0.6, f=2600):
    n = ns(0.05); t = np.arange(n) / SR
    return fades(bp(R.standard_normal(n), f * 0.6, f * 1.6) * np.exp(-t / 0.006) * vel, 0.0003, 0.01)
def thump(vel=0.8, f0=70, tau=0.09):
    n = ns(0.5); t = np.arange(n) / SR
    return fades(np.sin(2 * np.pi * (f0 + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / tau) * vel, 0.001, 0.05)
def bang(vel=0.9):
    n = ns(0.5); t = np.arange(n) / SR
    nz = lp(R.standard_normal(n), 3000) * np.exp(-t / 0.05)
    return fades(nz * 0.7 * vel + thump(vel, 60, 0.12)[:n], 0.0005, 0.08)
def oink(vel=0.6, dur=0.22):
    n = ns(dur); t = np.arange(n) / SR
    f = 260 - 90 * t / dur
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.6 + 0.4 * R.standard_normal(n) * 0.3
    x = bp(x, 400, 1800) * np.sin(np.pi * t / dur) ** 0.6
    return fades(x * vel, 0.005, 0.03)
for t0 in (5.34, 13.39, 15.81, 17.99, 20.37, 27.5, 34.78): place(sfx, pan(whoosh(), 0), t0 - 0.25, 0.8)
for t0 in (0.6, 1.0, 1.4, 2.5, 2.9, 3.3): place(sfx, pan(tick(0.5, 1500), 0.1), t0, 0.6)   # munching
place(sfx, pan(oink(0.7), 0.15), 4.75, 0.9); place(sfx, pan(oink(0.5, 0.16), 0.15), 5.0, 0.7)
place(sfx, pan(oink(0.6, 0.3), 0.1), 11.95, 0.8)                                          # startled pig
place(sfx, pan(bang(1.0), 0), 12.16, 1.0)                                                  # "pum"
place(sfx, pan(thump(0.6), 0), 4.0, 0.6)
for i in range(7): place(sfx, pan(snare(0.3, R, 0.15), -0.2 + 0.4 * (i % 2)), 15.81 + i * 0.3, 0.5)  # marching boots
n = ns(27.5 - 15.6); t = np.arange(n) / SR                                                # sea and waves
sea = bp(colored(n, R, -1.0), 200, 2500) * (0.55 + 0.45 * smooth_noise(n, R, 0.35))
place(sfx, pan(fades(sea * 0.35, 0.6, 0.6), 0.2), 15.6, 1.0)
place(sfx, pan(timpani(m2f(31), 0.9, R, 1.6), 0), 24.21, 1.0); place(sfx, pan(bang(0.6), -0.3), 24.25, 0.6)   # cannon
place(sfx, pan(thump(0.9, 55, 0.14), 0), 31.45, 1.0)                                        # "No"
n = ns(DUR - 32.3); t = np.arange(n) / SR                                                   # dusk birds/crickets
cr = bp(R.standard_normal(n), 4200, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.4 * t) > 0.6)
place(sfx, pan(fades(cr * 0.2, 0.5, 0.4), 0.4), 32.3, 1.0)
place(sfx, pan(triangle(0.4, R, 1.0), 0.3), HIT, 0.5)

# ---------------- levels ----------------
def gated_rms(x):
    w = ns(0.05); y = x if x.ndim == 1 else x.mean(0); k = len(y) // w
    blk = np.sqrt(np.mean(y[: k * w].reshape(k, w) ** 2, 1))
    thr = 10 ** (-40 / 20) * blk.max()
    return np.sqrt(np.mean(blk[blk > thr] ** 2))
vr, vpk = gated_rms(voice), np.abs(voice).max()
import os
MUSIC_DB = float(os.environ.get("MDB", "-99"))  # -99 = sin música (versión final); MDB=-19 o -13 la devuelve
mus *= (10 ** (MUSIC_DB / 20) * vr / gated_rms(mus)) if MUSIC_DB > -90 else 0
sfx *= 0.5 * vr / gated_rms(sfx)
if np.abs(sfx).max() > 0.7 * vpk: sfx *= 0.7 * vpk / np.abs(sfx).max()
db = lambda a, b: 20 * np.log10(a / b)
print(f"music {MUSIC_DB} dB | sfx: {db(gated_rms(sfx), vr):+.1f} dB | sfx peak / voice peak {np.abs(sfx).max() / vpk:.2f}")
mix = np.stack([voice, voice]) + mus + sfx
L = integrated(mix); L = L[0] if isinstance(L, tuple) else L
mix *= 10 ** ((-14.0 - L) / 20)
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
with wave.open(os.environ.get("OUT", "mix.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
