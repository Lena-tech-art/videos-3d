# Agrega el birrete académico (hat: "mortarboard") a toon.ts. Correr después de toon_epoca.py:
#   python3 toon_birrete.py src/videos/bridge/toon.ts
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'src/videos/bridge/toon.ts'; s = open(p).read()
if 'fringe' in s: print('ya estaba'); sys.exit()
anchor = '  } else if (o.hat === "tophat") {'
mb = '''  } else if (o.hat === "mortarboard") { // birrete académico: casquete + tabla cuadrada + borla
    const yb = crown + 0.24 * HH, col = "#1d1b22";
    const cap = R([...sag(yb, 0.4 * W).reverse(), [cx - 0.36 * W, yb - 0.22 * HH], [cx + 0.36 * W, yb - 0.22 * HH]]);
    p.shadedFill(cap, col, mul(col, SH_FELT), light, 0.36 * W, 0.4); p.poly(cap, null, ow);
    const ty = yb - 0.24 * HH, bw = 0.62 * W, bd = 0.14 * HH;
    const board = R([[cx - bw, ty], [cx, ty - bd], [cx + bw, ty], [cx, ty + bd]]);
    p.shadedFill(board, "#2a2732", "#121018", light, bw, 0.4); p.poly(board, null, ow);
    const [tx, tyy] = R([[cx, ty]])[0]; p.ell(tx, tyy, 4 * u, 4 * u, "#1d1b22", 1.4 * u);
    p.stroke(R([[cx, ty], [cx + 0.42 * W, ty + 0.04 * HH], [cx + 0.46 * W, ty + 0.3 * HH]]), 3 * u, "#1d1b22");
    const [qx, qy] = R([[cx + 0.46 * W, ty + 0.34 * HH]])[0]; p.ell(qx, qy, 4.5 * u, 8 * u, "#1d1b22", 1.2 * u);
'''
if 'mortarboard' not in s:
    assert anchor in s
    s = s.replace(anchor, mb + anchor, 1)
s = s.replace('"tophat", "shako", "shako_tall", "bicorne"].includes(o.hat)', '"tophat", "shako", "shako_tall", "bicorne", "mortarboard"].includes(o.hat)')
# flequillo ajustable (fringe)
s = s.replace('const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;', 'const cut = crown + (o.hat === "cap" ? 0.3 : (o.fringe ?? 0.42)) * HH;')
s = s.replace('  hairStyle?: "short" | "bun" | "long" | "knot" | "wig";\n};', '  hairStyle?: "short" | "bun" | "long" | "knot" | "wig";\n  /** alto del flequillo (0.42 normal; menos = se ven más los ojos) */\n  fringe?: number;\n};')
open(p, 'w').write(s); print('ok')
