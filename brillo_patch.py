# Brillo en los ojos y en la frente, y boca de sorpresa más abajo (aprobado 4 dic. 2026).
# Se corre DESPUÉS de sello_patch.py. Solo cambia el diseño nuevo (sello).
import sys
p=sys.argv[1] if len(sys.argv)>1 else 'src/videos/bridge/toon.ts'; s=open(p,encoding='utf-8').read()
if 'BRILLO_SELLO' in s: print('ya estaba'); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
rep('const eye = (p: Pen, kind: EyeK,','// BRILLO_SELLO\nlet BRILLO = false;\nconst eye = (p: Pen, kind: EyeK,')
rep('case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;','case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); if (BRILLO) p.ell(lx - 1.2 * u, ey - 2.2 * u, 1.5 * u, 1.7 * u, WHITE, 0); break;')
rep('p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);','p.dot(lx - side * 1.5 * u, ey + 1.5 * u, (BRILLO ? 4.6 : 3) * u); if (BRILLO) p.ell(lx - side * 1.5 * u - 1.5 * u, ey - 0.2 * u, 1.8 * u, 1.8 * u, WHITE, 0);')
rep('    eye(p, kind, x, ey, u, side, picaro ? 0.8 : look, skin);\n','    BRILLO = !!X.sello; eye(p, kind, x, ey, u, side, picaro ? 0.8 : look, skin); BRILLO = false;\n')
rep('F.mouth === "O" ? (moustache ? 4.5 : -2)','F.mouth === "O" ? (moustache ? 4.5 : 4)')
H='  if (o.sello) { const g = p.g, [bx, by] = p.P(%s - 27 * u, hc - 13 * u), r = 17 * u, gr = g.createRadialGradient(bx, by, 0, bx, by, r); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(bx - r, by - r, 2 * r, 2 * r); }\n'
a='  sombrero(p, o, hp, H, 300, hc, light, seed, facing, false, u);\n'; rep(a,H%'300'+a)
import re
m=re.findall(r'\n  sombrero\(p, o, hp, H, hx, hc,[^\n]*true, u\);\n',s)
if len(m)==1: s=s.replace(m[0],'\n'+H%'hx'+m[0][1:]); print('de lado también')
else: print('lado: no encontrado',len(m))
open(p,'w',encoding='utf-8').write(s); print('ok')
