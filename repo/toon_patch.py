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
open(p,'w').write(s)
