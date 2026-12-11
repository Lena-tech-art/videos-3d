# Careta de buzo (o.careta) y linterna en la mano (prop "linterna"). Correr después de plano_patch.
import sys
p=sys.argv[1]; s=open(p).read()
if 'careta' in s: print('ya'); sys.exit()
s=s.replace('fem: (o as any).fem } as any)','fem: (o as any).fem, careta: (o as any).careta } as any)')
old='  const mx = cx + 8 * u * facing, my = cy + 20 * u;\n  const ojon'
new=('  if ((X as any).careta) { const w = ex + 15 * u, h = 13 * u;\n'
'    p.stroke([[fx - w, ey], [cx - 50 * u, ey - 4 * u]], 5 * u, "#1f1d24"); p.stroke([[fx + w, ey], [cx + 50 * u, ey - 4 * u]], 5 * u, "#1f1d24");\n'
'    const r = (q: number) => { const a: P2[] = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t); a.push([fx + Math.sign(c) * Math.abs(c) ** 0.45 * (w + q), ey - 1 * u + Math.sign(sn) * Math.abs(sn) ** 0.45 * (h + q)]); } return a; };\n'
'    p.poly(r(3 * u), "#2b2a33", 2.5 * u); p.poly(r(0), "rgba(150,215,235,0.42)", 0);\n'
'    p.stroke([[fx - w * 0.6, ey - h * 0.55], [fx - w * 0.2, ey - h * 0.55]], 2.4 * u, "rgba(255,255,255,0.8)"); }\n'+old)
assert old in s; s=s.replace(old,new,1)
s=s.replace('"scroll" | "lantern" |','"scroll" | "lantern" | "linterna" |',1)
s=s.replace('prop === "scroll" || prop === "lantern") {','prop === "scroll" || prop === "lantern" || prop === "linterna") {',1)
old='    } else if (prop === "lantern") {'
new=('    } else if (prop === "linterna") {\n'
'      p.ell(hx + 2 * u, hy - 46 * u, 15 * u, 15 * u, "rgba(255,240,170,0.35)", 0);\n'
'      p.band([[hx, hy + 4 * u], [hx + 2 * u, hy - 30 * u]], "#2b2a33", 10 * u, 1.8 * u, "butt");\n'
'      p.band([[hx + 2 * u, hy - 28 * u], [hx + 2 * u, hy - 36 * u]], "#f2c418", 14 * u, 1.8 * u, "butt");\n'
'      p.ell(hx + 2 * u, hy - 37 * u, 6 * u, 2.5 * u, "#fff6c8", 1.2 * u);\n'
'      mano(hx, hy);\n'+old)
assert old in s; s=s.replace(old,new,1)
open(p,'w').write(s); print('ok')
