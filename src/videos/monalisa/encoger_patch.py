# Guardia que se encoge de hombros y bata abierta de una sola pieza. Correr después de sello_patch.py.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'src/videos/bridge/toon.ts'; s = open(p).read()
NEW = """  if ((opts as { encoger?: boolean }).encoger) { arms.length = 0; for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.2 * T.a + 14 * u), sh(side)[1] + 0.36 * HH], [tcx + side * (1.5 * T.a + 34 * u), sh(side)[1] + 0.08 * HH]], front: false }); }
"""
BATA = """  if ((o as { bataAbierta?: boolean }).bataAbierta) {
    const w = torsoBot - 0.16 * HH, y1 = torsoBot + 0.62 * (sole - torsoBot);
    for (const k of [-1, 1]) {
      const X = (v: number) => tcx + k * v;
      p.poly([[X(15 * u), chin - 5 * u], [X(0.62 * T.a), chin + 2 * u], [X(0.98 * T.a), chin + 0.2 * HH], [X(1.04 * T.a), w], [X(1.27 * T.a), y1], [X(0.32 * T.a), y1 + 3 * u], [X(11 * u), w]], o.jacket, 3.6 * u);
      p.poly([[X(0.45 * T.a), w + 0.14 * HH], [X(0.93 * T.a), w + 0.14 * HH], [X(0.96 * T.a), w + 0.3 * HH], [X(0.48 * T.a), w + 0.3 * HH]], "#e4e0d6", 2 * u);
      p.poly([[X(15 * u), chin - 5 * u], [X(29 * u), chin + 13 * u], [X(12 * u), chin + 34 * u]], "#e4e0d6", 2.4 * u);
    }
    for (const a of arms) if (!a.front) drawArm(a);
  }
"""
if 'encoger' not in s:
    i = s.index('  const drawArm = (a: Arm) => {'); s = s[:i] + NEW + s[i:]
if 'bataAbierta' in s:
    i = s.index('  if ((o as { bataAbierta?: boolean }).bataAbierta) {'); j = s.index('for (const a of arms) if (a.front)', i); j = s.rfind('\n', 0, j) + 1; s = s[:i] + s[j:]
i = s.index('for (const a of arms) if (a.front)', s.index('const drawArm = (a: Arm)')); i = s.rfind('\n', 0, i) + 1
s = s[:i] + BATA + s[i:]
open(p, 'w').write(s); print("ok")
