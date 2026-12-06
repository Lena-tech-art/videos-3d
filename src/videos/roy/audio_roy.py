# SFX + mix para "Roy Sullivan" (sin música). Music at MUSIC_DB under the voice's gated RMS, SFX at -6 dB,
# SFX peaks capped at 0.7 x the voice peak; only a linear master gain + a peak limiter on the whole mix.
import subprocess, sys
import numpy as np
from dsp import SR, ns, rng, lp, bp, place, pan, fades, integrated, colored, smooth_noise
from instruments import brass, glock, snare, pluck, cymbal, timpani, pad, m2f, brush, fife, triangle

VOICE = sys.argv[1] if len(sys.argv) > 1 else "../voice.mp3"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(float)
DUR = 1754 / 30
voice = np.pad(voice, (0, max(0, ns(DUR) - len(voice))))[: ns(DUR)]
N = len(voice)
R = rng(11)
_pan = pan
def pan(x, p=0.0):
    x = np.asarray(x)
    return x if x.ndim == 2 else _pan(x, p)

mus = np.zeros((2, N))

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
def growl(vel=0.7, dur=0.5):
    n = ns(dur); t = np.arange(n) / SR
    f = 85 + 25 * np.sin(np.pi * t / dur)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + lp(R.standard_normal(n), 600) * 0.6
    return fades(lp(x, 900) * np.sin(np.pi * t / dur) ** 0.7 * vel, 0.01, 0.06)
def chain(vel=0.4):
    n = ns(0.12); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.03) for f in (3100, 4700, 6200)) / 3
    return fades((x + bp(R.standard_normal(n), 4000, 9000) * np.exp(-t / 0.01) * 0.5) * vel, 0.0005, 0.02)
def creak(vel=0.5, dur=0.6):
    n = ns(dur); t = np.arange(n) / SR
    f = 320 + 180 * t / dur + 40 * np.sin(2 * np.pi * 9 * t)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t))
    return fades(bp(x, 500, 2500) * np.sin(np.pi * t / dur) ** 0.8 * vel, 0.01, 0.08)
def trueno(vel=0.9):
    n = ns(2.2); t = np.arange(n) / SR
    crack = bp(R.standard_normal(n), 1500, 7000) * np.exp(-t / 0.035) * 0.9
    rumble = lp(colored(n, R, -1.6), 180) * (1 - np.exp(-t / 0.05)) * np.exp(-t / 0.7) * 2.2
    return fades((crack + rumble) * vel, 0.0005, 0.3)
def motor(dur, vel=0.25):
    n = ns(dur); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * (38 + 3 * np.sin(2 * np.pi * 0.7 * t)) * t)) * 0.4 + lp(R.standard_normal(n), 300) * 0.6
    return fades(lp(x, 400) * vel, 0.3, 0.4)
def agua(dur=1.6, vel=0.45):
    n = ns(dur); t = np.arange(n) / SR
    return fades(bp(R.standard_normal(n), 800, 5000) * (0.7 + 0.3 * smooth_noise(n, R, 12)) * vel, 0.08, 0.3)
def fuego_s(dur=1.4, vel=0.4):
    n = ns(dur); x = bp(R.standard_normal(n), 300, 2500) * 0.25
    for k in range(int(dur * 18)): i = int(R.uniform(0, n - 400)); x[i:i + 300] += bp(R.standard_normal(300), 2000, 8000) * np.exp(-np.arange(300) / 40)
    return fades(x * vel, 0.05, 0.2)
CORTES = [5.07, 7.9, 11.47, 17.77, 22.63, 24.77, 26.9, 33.1, 35.3, 38.63, 43.73, 49.37, 53.67, 56.53]
for t0 in CORTES: place(sfx, pan(whoosh(0.45), 0), t0 - 0.2, 0.45)
for t0 in (1.47, 3.93, 13.4, 19.53, 23.23, 25.33, 32.27, 37.6, 42.4): place(sfx, pan(trueno(), 0), t0, 0.95)
for i in range(10): place(sfx, pan(tick(0.45, 900), -0.15 + 0.3 * (i % 2)), 8.0 + i * 0.36, 0.4)       # pasos
for i in range(9): place(sfx, pan(tick(0.5, 900), -0.15 + 0.3 * (i % 2)), 11.5 + i * 0.2, 0.45)        # corre de la torre
place(sfx, pan(motor(5.0), 0), 17.77, 0.5); place(sfx, pan(motor(3.2), 0), 26.9, 0.5)
place(sfx, pan(agua(1.8), 0), 33.2, 0.6)
for t0 in (25.4, 37.7, 42.5): place(sfx, pan(fuego_s(1.3), 0), t0, 0.5)
for i in range(11): place(sfx, pan(tick(0.5, 900), -0.15 + 0.3 * (i % 2)), 35.4 + i * 0.2, 0.45)       # corre en el bosque
place(sfx, pan(growl(0.8, 0.8), -0.4), 44.6, 0.7)
for i in range(4): place(sfx, pan(whoosh(0.22), 0.2), 45.6 + i * 0.32, 0.45)                           # rama
for i, m in enumerate((72, 76, 79, 84)): place(sfx, pan(glock(m2f(m), 0.5), 0), 49.5 + i * 0.12, 0.5)  # récord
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
