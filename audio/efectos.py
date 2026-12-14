# Efectos de sonido automáticos para los videos 3D (los mismos del 2D, 11 dic. 2026).
# Lee src/videos/<video>/efectos.json (el mismo que usan los efectos visuales de zona/Textos.tsx) y los TÍTULOS del Overlay,
# y devuelve una pista estéreo con todos los efectos en su segundo.
# Uso en audio_<video>.py, antes de nivelar:
#   from efectos import efectos_auto, nivel_ambiente
#   sfx += efectos_auto(N, "../src/videos/<video>/efectos.json", "../src/videos/<video>/Overlay.tsx")
#   amb = nivel_ambiente(amb, vr)   # ambiente bajito: ~-22 dB bajo la voz (ella lo pidió así)
import json, re
import numpy as np
from dsp import SR, ns, lp, hp, bp, pan, fades

R = np.random.default_rng(23)
def _rz(n): return R.standard_normal(n)
def _t(n): return np.arange(n) / SR

def whoosh(d=0.45):
    n = ns(d); t = _t(n); env = np.abs(np.sin(np.pi * t / t[-1])) ** 2
    x = _rz(n); y = np.zeros(n); B = 2048
    for k in range(0, n, B):
        f = 300 + 2600 * np.sin(np.pi * k / n) ** 2
        y[k:k + B] = lp(x[k:k + B], f)
    return fades(hp(y, 120) * env * 1.6, 0.005, 0.05)
def swish(): return whoosh(0.28)
def golpe():
    n = ns(0.9); t = _t(n); f = 55 + 90 * np.exp(-t * 18)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) * 1.6
    return fades(boom + lp(_rz(n), 2500) * np.exp(-t * 60) * 0.8, 0.001, 0.05)
def pieza():
    n = ns(0.12); t = _t(n); e = np.exp(-t * 55)
    return fades((np.sin(2 * np.pi * 900 * t) * 0.6 + np.sin(2 * np.pi * 1730 * t) * 0.35 + bp(_rz(n), 1500, 5000) * 0.4) * e, 0.0005, 0.01)
def piezas():
    n = ns(1.4); x = np.zeros(n); w = whoosh(); x[:len(w)] += w * 0.6
    for k in range(14):
        i = int(R.uniform(0.15, 1.1) * SR); p = pieza() * R.uniform(0.5, 1); x[i:i + len(p)] += p[:n - i]
    return x
def puerta():
    n = ns(1.1); t = _t(n); f = 180 + 120 * np.sin(np.pi * t / t[-1]) + 25 * np.sin(2 * np.pi * 7 * t)
    saw = ((np.cumsum(f) / SR) % 1) * 2 - 1
    return fades(bp(saw, 150, 2000) * np.sin(np.pi * t / t[-1]) * 0.9, 0.01, 0.08)
def cuerda(d=1.6):
    n = ns(d); x = np.zeros(n); m = ns(0.02); tt = _t(m)
    for s in np.arange(0.05, d - 0.05, 0.085):
        i = ns(s); x[i:i + m] += (np.sin(2 * np.pi * 3100 * tt) + bp(_rz(m), 2000, 8000)) * np.exp(-tt * 160) * 0.5
    return x
def engranajes(d=1.2):
    n = ns(d); t = _t(n)
    return (np.sin(2 * np.pi * 110 * t) * 0.15 + lp(_rz(n), 600) * 0.4 + cuerda(d) * 0.5) * np.sin(np.pi * t / t[-1])
def pop():
    n = ns(0.1); t = _t(n); f = 500 + 700 * np.exp(-t * 50)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * 0.8, 0.001, 0.01)
def ding():
    n = ns(1.2); t = _t(n)
    return fades(sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1320, 1), (2640, 0.5), (3960, 0.25))) * np.exp(-t * 3.2) * 0.6, 0.001, 0.05)
def aplausos(d=2.6):
    n = ns(d); x = np.zeros(n); m = ns(0.02)
    for _ in range(int(d * 90)):
        i = int(R.uniform(0, n - m)); x[i:i + m] += hp(_rz(m), 800) * np.exp(-_t(m) / 0.004) * R.uniform(0.4, 1)
    return x * np.abs(np.sin(np.pi * _t(n) / d)) ** 0.7 * 2
def llamarada():
    n = ns(1.0); t = _t(n)
    return fades(lp(_rz(n), 900) * np.abs(np.sin(np.pi * t / t[-1])) ** 0.5 * np.exp(-t * 1.5) * 3, 0.01, 0.1)
def sorpresa():
    n = ns(0.4); t = _t(n); f = 380 + 900 * (t / t[-1]) ** 1.5 + 25 * np.sin(2 * np.pi * 18 * t)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) * 0.9, 0.005, 0.02)
def duda():
    out = []
    for f0, d in ((720, 0.14), (520, 0.22)):
        n = ns(d); t = _t(n); out.append((np.sin(2 * np.pi * f0 * t) + 0.3 * np.sin(4 * np.pi * f0 * t)) * np.sin(np.pi * t / t[-1]) * 0.8)
    return np.concatenate(out)
def enojo():
    n = ns(0.45); t = _t(n); saw = ((110 * t) % 1) * 2 - 1
    return fades(lp(saw, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / t[-1]) * 1.4, 0.01, 0.03)
def brillo():
    n = ns(0.9); x = np.zeros(n)
    for k in range(7):
        i = ns(k * 0.06); tt = _t(n - i); x[i:] += np.sin(2 * np.pi * R.uniform(2200, 4200) * tt) * np.exp(-tt * 7) * 0.25
    return x
def papel():
    n = ns(0.35); t = _t(n)
    return fades(bp(_rz(n), 1200, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 22 * t))) * np.abs(np.sin(np.pi * t / t[-1])) ** 0.6 * 1.5, 0.005, 0.03)
def redoble(d=2.6):
    n = ns(d); x = np.zeros(n); m = ns(0.05); tt = _t(m); s = 0.0
    while s < d - 0.06:
        i = ns(s); x[i:i + m] += lp(_rz(m), 3000) * np.exp(-tt * 70) * (0.35 + 0.65 * s / d); s += 0.045 + R.uniform(-0.005, 0.005)
    return x * 1.6
def tun():
    n = ns(1.3); t = _t(n)
    return fades((np.sin(2 * np.pi * 58 * t) + 0.5 * np.sin(2 * np.pi * 116 * t)) * np.exp(-t * 2.6) * 1.4, 0.003, 0.1)
def tictacRapido(d=3.0):
    n = ns(d); x = np.zeros(n); m = ns(0.03); tt = _t(m); s = 0.05; k = 0; paso = 0.5
    while s < d - 0.05:
        i = ns(s); x[i:i + m] += np.sin(2 * np.pi * (2600 if k % 2 else 2000) * tt) * np.exp(-tt * 180); s += paso; paso = max(0.12, paso * 0.86); k += 1
    return x
def salpica():
    n = ns(0.5); t = _t(n); return fades(bp(_rz(n), 1500, 9000) * np.exp(-t * 7) * 1.3, 0.004, 0.05)
def asiento():
    n = ns(0.25); t = _t(n); return fades((lp(_rz(n), 300) * 2 + np.sin(2 * np.pi * 90 * t)) * np.exp(-t * 22), 0.002, 0.03)

SONIDOS = {k: v for k, v in globals().items() if callable(v) and not k.startswith('_') and k not in ('json', 're', 'efectos_auto', 'nivel_ambiente', 'eventos')}
TRANS = ['iris', 'rasgado', 'cortina', 'quemado', 'destello', 'humo', 'pagina', 'barrido', 'tinta', 'onda']
SON_TRANS = {'iris': 'whoosh', 'cortina': 'swish', 'destello': 'brillo', 'pagina': 'papel', 'rasgado': 'papel', 'quemado': 'llamarada', 'humo': 'whoosh', 'barrido': 'swish', 'tinta': 'pop', 'onda': 'brillo'}
SON_MARCA = {'!': 'sorpresa', 'sudor': 'sorpresa', '?': 'duda', 'enojo': 'enojo', 'estrellas': 'brillo'}

def eventos(fx, titulos=()):
    """Lista [segundo, sonido, volumen] a partir de efectos.json (y de los títulos, para la campanita de los años)."""
    ev = []
    for i, c in enumerate(fx.get('cortes', [])):
        t, tipo = (c, TRANS[(i + 1) % len(TRANS)]) if not isinstance(c, list) else (c[0], c[1])
        if tipo != 'ninguna': ev.append([t, SON_TRANS[tipo], 0.45])
    for t in fx.get('golpes', []): ev.append([t, 'golpe', 1.0])
    for m in fx.get('marcas', []): ev.append([m[0], SON_MARCA.get(m[3], 'pop'), 0.5])
    for p in fx.get('polvo', []): ev.append([p[0], 'asiento', 0.4])
    for d in fx.get('destellos', []): ev.append([d[0], 'brillo', 0.5])
    for a, b, tipo in fx.get('lugar', []):
        if tipo == 'salpicones':
            k = 0
            while a + k * 1.3 + 0.5 < b: ev.append([a + k * 1.3 + 0.5, 'salpica', 0.5]); k += 1
        elif tipo == 'brasas': ev.append([a + 0.1, 'llamarada', 1.0])
        elif tipo == 'hojas': ev.append([a + 0.3, 'papel', 0.5])
    for a, b, txt, *_ in titulos:
        if re.search(r'\b1[0-9]{3}\b', txt): ev.append([a + 0.15, 'ding', 0.4])
    for s in fx.get('sonidos', []): ev.append([s[0], s[1], s[2] if len(s) > 2 else 1.0])
    return ev

def efectos_auto(N, json_path, overlay_path=None):
    fx = json.load(open(json_path))
    tit = []
    if overlay_path:
        src = open(overlay_path, encoding='utf-8').read()
        tit = [(float(a), float(b), t) for a, b, t in re.findall(r'\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*"([^"]*)"', src.split('PHRASES')[0])]
    out = np.zeros((2, N))
    for t, nom, v in eventos(fx, tit):
        x = SONIDOS[nom](); r = np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2)) if np.any(np.abs(x) > 1e-3) else 1
        x = pan(x / r * v * 0.25, 0); i = ns(t)
        if i >= N: continue
        m = min(N - i, x.shape[1]); out[:, i:i + m] += x[:, :m]
    return out

def nivel_ambiente(amb, vr):
    """Ambiente (olas, viento, gente...) a ~-22 dB bajo la voz: ella lo oyó muy fuerte a -14 y a -20 dB."""
    y = amb if amb.ndim == 1 else amb.mean(0); y = y[np.abs(y) > 1e-4]
    return amb * (0.075 * vr / np.sqrt(np.mean(y ** 2))) if len(y) else amb
