import sys
p=sys.argv[1] if len(sys.argv)>1 else 'src/videos/bridge/toon.ts'; s=open(p).read()
s=s.replace('export type Prop = null | "icecream" | "shako" | ["hammer", number];','export type Prop = null | "icecream" | "shako" | "dropper" | "money" | ["hammer", number] | ["axe", number];')
s=s.replace('} else if (prop === "icecream") {\n      const S = sh(1);','} else if (prop === "icecream" || prop === "dropper" || prop === "money") {\n      const S = sh(1);')
old='      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);'
new=('      if (prop[0] === "axe") p.poly(Rh([[hx - 3 * u, hy - 60 * u], [hx + 24 * u, hy - 66 * u], [hx + 20 * u, hy - 50 * u], [hx + 24 * u, hy - 34 * u], [hx - 3 * u, hy - 40 * u]]), "#9aa2ab", 2.2 * u);\n'
     '      else ' + old.strip())
assert old in s; s=s.replace(old,new)
old='    } else if (Array.isArray(prop)) {\n      const ang'
new=('    } else if (prop === "dropper") {\n'
'      p.band([[hx - 2 * u, hy - 6 * u], [hx + 26 * u, hy - 22 * u]], "#dfeef5", 4.5 * u, 1.4 * u, "round");\n'
'      p.band([[hx - 2 * u, hy - 6 * u], [hx - 9 * u, hy - 2 * u]], "#d2453b", 7 * u, 1.6 * u, "round");\n'
'      p.dot(hx, hy, 5.5 * u);\n'
'    } else if (prop === "money") {\n'
'      for (const [a, c] of [[-0.5, "#7fb26a"], [-0.15, "#8cc076"], [0.2, "#79ab63"]] as const) {\n'
'        const R = (pts: P2[]) => rotPts(pts, a, hx, hy);\n'
'        p.poly(R([[hx - 9 * u, hy - 30 * u], [hx + 9 * u, hy - 30 * u], [hx + 9 * u, hy + 2 * u], [hx - 9 * u, hy + 2 * u]]), c, 1.6 * u);\n'
'        const [ox, oy] = R([[hx, hy - 14 * u]])[0]; p.ell(ox, oy, 4 * u, 5 * u, "#5e8f4c", 1.2 * u);\n'
'      }\n'
'      p.dot(hx, hy, 5.5 * u);\n'
'    } else if (Array.isArray(prop)) {\n      const ang')
assert old in s; s=s.replace(old,new)
anchor='  } else if (o.hat === "tophat") {'
assert anchor in s
bic='''  } else if (o.hat === "bicorne") {
    const yb = crown + 0.26 * HH, wb = 0.66 * W, pk = 0.6 * HH, col = "#1d1b2a";
    const top: P2[] = [], bot: P2[] = [];
    for (let i = 0; i <= 24; i++) { const th = (i / 24) * Math.PI, c = Math.cos(th); top.push([cx + wb * Math.sign(c) * Math.abs(c) ** 0.75, yb - pk * Math.sin(th) ** 1.15]); }
    for (let i = 0; i <= 12; i++) { const t = i / 12; bot.push([cx - wb + 2 * wb * t, yb - 0.1 * HH * (1 - (2 * t - 1) ** 2)]); }
    const body = R([...top, ...bot]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    const lace: P2[] = top.map(([x, y]) => [cx + (x - cx) * 0.93, yb + (y - yb) * 0.9 - 0.02 * HH]);
    p.stroke(R(lace.slice(2, 23)), 3.2 * u, "#e8c45a");
    p.poly(body, null, ow);
    const [kx, ky] = R([[cx + 0.12 * W, yb - 0.3 * HH]])[0];
    p.ell(kx, ky, 0.09 * W, 0.11 * HH, "#e8c45a", ow * 0.7);
    p.ell(kx, ky, 0.04 * W, 0.05 * HH, "#1d1b2a", 0);
'''
s=s.replace(anchor,bic+anchor,1)
open(p,'w').write(s)
