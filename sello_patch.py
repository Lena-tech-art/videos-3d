# Diseño "sello" (granjero aprobado, dic 2026). Solo actúa si el Outfit trae sello: true.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'src/videos/bridge/toon.ts'
s = open(p).read()
if 'conSello' in s: print('ya aplicado'); sys.exit(0)
def rep(old, new, n=1):
    global s
    assert s.count(old) >= 1, old
    s = s.replace(old, new) if n == 0 else s.replace(old, new, n)

rep('  fringe?: number;\n};', '  fringe?: number;\n  /** diseño nuevo: grueso, cejas, sin nariz, detalles rojos */\n  sello?: boolean;\n};\nexport const ROJO = "#d93a34";\nexport const conSello = (o: Outfit): Outfit => ({ ...o, sello: true, buttons: ROJO, cuff: ROJO });')
rep('type FaceX = { beard?: string;', 'type FaceX = { sello?: boolean; cejaCol?: string; beard?: string;')

# ---- grosores (frente) ----
rep('const legW = 5.8 * u, footW = 7.5 * u;', 'const legW = (o.sello ? 12 : 5.8) * u, footW = (o.sello ? 13 : 7.5) * u, armW = (o.sello ? 11 : 5.2) * u;\n  const mano = (x: number, y: number) => { if (o.sello) p.ell(x, y, 7.6 * u, 7.6 * u, skin, 3.6 * u); else p.dot(x, y, 5.5 * u); };\n  const pie = (a: P2, b: P2) => { footStroke(p, a, b, footW, footCol); if (o.sello) suela(p, a, b, footW, u); };')
a = s.index('export const bodyFront'); b = s.index('export type SideOpts')
f = s[a:b]
head, rest = f.split('const pie = (a: P2, b: P2)', 1)
first, rest = rest.split('\n', 1)
rest = rest.replace('footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);', 'pie([f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u]);')
rest = rest.replace('footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);', 'pie(f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u]);')
rest = rest.replace('footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);', 'pie([fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u]);')
rest = rest.replace('footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);', 'pie([fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]);')
rest = rest.replace('const w = 5.2 * u * o.sleeve;', 'const w = Math.max(5.2 * u * o.sleeve, armW);')
rest = rest.replace('p.stroke(c.slice(7), 3.6 * u, skin); p.stroke(c.slice(7), 1.2 * u);', 'if (!o.sello) { p.stroke(c.slice(7), 3.6 * u, skin); p.stroke(c.slice(7), 1.2 * u); }')
rest = rest.replace('else p.stroke(c, 5.2 * u, armCol);', 'else p.stroke(c, armW, armCol);')
rest = rest.replace('p.stroke([q0, q1], 9.5 * u, INK); p.stroke([q0, q1], 7 * u, o.cuff); }', 'p.stroke([q0, q1], o.sello ? 15.5 * u : 9.5 * u, INK); p.stroke([q0, q1], o.sello ? 12.5 * u : 7 * u, o.cuff); }')
rest = rest.replace('p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);\n  };', 'mano(a.pts[2][0], a.pts[2][1]);\n  };')
rest = rest.replace('p.dot(hx, hy, 5.5 * u);', 'mano(hx, hy);')
# pañuelo
rest = rest.replace('  if (o.ermine && mode !== "sit") { // cuello', '  if (o.sello && panueloVa(o)) panuelo(p, tcx + 2 * u * facing, chin, u);\n  if (o.ermine && mode !== "sit") { // cuello')
rest = rest.replace('{ beard: o.beard, beardStyle: o.beardStyle, brows: o.brows });', '{ beard: o.beard, beardStyle: o.beardStyle, brows: o.brows, sello: o.sello, cejaCol: cejaDe(o) });')
s = s[:a] + head + 'const pie = (a: P2, b: P2)' + first + '\n' + rest + s[b:]

# ---- perfil ----
a = s.index('export const bodySide'); b = s.index('export const swingKid')
f = s[a:b]
f = f.replace('p.stroke([hp0, knee, L.ank], 5.8 * u,', 'p.stroke([hp0, knee, L.ank], (o.sello ? 12 : 5.8) * u,')
f = f.replace('footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],\n      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));',
  'const fa: P2 = [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], fb: P2 = [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u], fw = (o.sello ? 13 : 7.5) * u;\n    footStroke(p, fa, fb, fw, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));\n    if (o.sello) suela(p, fa, fb, fw, u);')
f = f.replace('  const rifle = !!o.rifle && (mode', '  const armW = (o.sello ? 11 : 5.2) * u;\n  const brazoS = (a: [P2, P2, P2], col: string) => {\n    p.stroke(curve(a[0], a[1], a[2]), armW, col);\n    if (o.sello) { const q0 = lerp2(a[1], a[2], 0.7), q1 = lerp2(a[1], a[2], 0.9); p.stroke([q0, q1], 15.5 * u, INK); p.stroke([q0, q1], 12.5 * u, ROJO); p.ell(a[2][0], a[2][1], 7.6 * u, 7.6 * u, skin, 3.6 * u); }\n    else p.dot(a[2][0], a[2][1], 5.5 * u);\n  };\n  const rifle = !!o.rifle && (mode')
f = f.replace('if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }', 'if (far) brazoS(far, farArm);')
f = f.replace('p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);', 'if (o.sello && panueloVa(o)) panuelo(p, tcx + 0.55 * T.a, chin, u * 0.8);\n  brazoS(near, armCol);')
f = f.replace('{ beard: o.beard, beardStyle: o.beardStyle, brows: o.brows });', '{ beard: o.beard, beardStyle: o.beardStyle, brows: o.brows, sello: o.sello, cejaCol: cejaDe(o) });')
s = s[:a] + f + s[b:]

# ---- caras ----
# frente: cejas gruesas con una más levantada; bigote delgado junto a la boca
rep('const bw = X.brows ? 8 : expr === "angry" ? 6.5 : 5, bc = X.brows ?? INK;', 'const bw = X.sello ? 8.5 : X.brows ? 8 : expr === "angry" ? 6.5 : 5, bc = X.sello ? X.cejaCol! : X.brows ?? INK;\n    const alza = X.sello && side === (facing || 1) && expr !== "angry" && expr !== "scared" ? -5 * u : 0;')
rep('else taper(p, [x - side * 8.5 * u, by + dI * u + (expr === "scared" ? -6 * u : 0)], [x + side * 9.5 * u, by + dO * u + (expr === "scared" ? -6 * u : 0)], bw * u, (bw / 2) * u, bc);',
    'else taper(p, [x - side * 8.5 * u, by + alza + dI * u + (expr === "scared" ? -6 * u : 0)], [x + side * 9.5 * u, by + alza + dO * u + (expr === "scared" ? -6 * u : 0)], bw * u, (bw / 2) * u, bc);')
rep('mouth(p, F.mouth, mx, my, u);\n  if (moustache) for', 'mouth(p, F.mouth, mx, my + (X.sello && moustache ? 5 * u : 0), u);\n  if (moustache && X.sello) bigote(p, mx, cy + (F.mouth === "O" || F.mouth === "laugh" || F.mouth === "o" ? 13 : 17.5) * u, u, moustache);\n  else if (moustache) for')
# perfil: sin nariz
rep('  p.stroke([[hx + 44 * u, hy + 4 * u]', '  if (!X.sello) p.stroke([[hx + 44 * u, hy + 4 * u]')
rep('else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);', 'else taper(p, [ex + 8 * u, by + dI * u + (X.sello ? 4 * u : 0)], [ex - 7 * u, by - u + dO * u + (X.sello ? 4 * u : 0)], (X.sello ? 8.5 : 5) * u, (X.sello ? 4.2 : 2.5) * u, X.sello ? X.cejaCol : INK);')
rep('mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);\n  if (moustache) taper', 'mouth(p, F.mouth, hx + 33 * u, hy + (X.sello && moustache ? 25 : 21) * u, u, 0.62);\n  if (moustache && X.sello) taper(p, [hx + 43 * u, hy + 16 * u], [hx + 22 * u, hy + 19 * u], 4.5 * u, 1.2 * u, moustache);\n  else if (moustache) taper')

# ---- gorra con banda roja y visera de lado ----
rep('  } else if (o.hat === "cap" || o.hat === "hair") {', '''  } else if (o.hat === "cap" && o.sello) {
    const yb = hc - 35 * u, col = o.cap!, wb = 52 * u, top = Math.min(crown - 9 * u, yb - 30 * u);
    const dome: P2[] = [];
    for (let i = 0; i <= 24; i++) { const th = Math.PI + (i / 24) * Math.PI; dome.push([cx + wb * Math.cos(th), yb - 5 * u + (yb - 5 * u - top) * Math.sin(th)]); }
    p.shadedFill(R(dome), col, mul(col, SH_FELT), light, wb, 0.35); p.poly(R(dome), null, ow);
    p.poly(R(rrect(cx - wb - 3 * u, yb - 8 * u, cx + wb + 2 * u, yb + 4 * u, 4 * u)), ROJO, ow);
    const vis = curve([cx + 18 * u, yb - 5 * u], [cx + 52 * u, yb - 13 * u], [cx + 82 * u, yb]).concat(curve([cx + 82 * u, yb], [cx + 52 * u, yb + 6 * u], [cx + 18 * u, yb - 1 * u]));
    p.poly(R(vis), col, ow * 0.85);
  } else if (o.hat === "cap" || o.hat === "hair") {''')

rep('const faceFront = (', '''const cejaDe = (o: Outfit) => o.brows ?? o.hair ?? o.moustache ?? "#4a3020";
const panueloVa = (o: Outfit) => !o.ermine && !["knight", "roman", "samurai"].includes(o.style ?? "");
const panuelo = (p: Pen, x: number, chin: number, u: number) => {
  p.poly([[x - 24 * u, chin + 1 * u], [x + 24 * u, chin + 1 * u], [x, chin + 29 * u]], ROJO, 3.4 * u);
  p.ell(x, chin + 5 * u, 6 * u, 5 * u, ROJO, 3 * u);
};
const suela = (p: Pen, a: P2, b: P2, w: number, u: number) => {
  const d = w * 0.43;
  p.band([[a[0], a[1] + d], [b[0], b[1] + d]], ROJO, 3.2 * u, 1.8 * u, "round");
};
const bigote = (p: Pen, mx: number, y: number, u: number, col: string) => {
  for (const s of [-1, 1]) {
    const pts = curve([mx, y - 3 * u], [mx + s * 11 * u, y - 5 * u], [mx + s * 23 * u, y + 2 * u]).concat(curve([mx + s * 23 * u, y + 2 * u], [mx + s * 11 * u, y + 3.5 * u], [mx, y + 0.5 * u]));
    p.poly(pts, col, 1.6 * u);
  }
};
const faceFront = (''')
# sombreros un poco más arriba y flequillo corto para que se vean las cejas
a = s.index('export const bodyFront'); b = s.index('export const swingKid')
f = s[a:b]
for x in ('300', 'hx'):
    side = 'false' if x == '300' else 'true'
    face = '1' if x == 'hx' else 'facing'
    old = f'hatOn(p, o, hp, H, {x}, hc, light, seed, {face}, {side});'
    assert old in f, old
    f = f.replace(old, f'sombrero(p, o, hp, H, {x}, hc, light, seed, {face}, {side}, u);')
s = s[:a] + f + s[b:]
rep('const faceFront = (', '''const sombrero = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, u: number) => {
  if (!o.sello) return hatOn(p, o, hp, H, cx, hc, light, seed, facing, side);
  const q: Outfit = { ...o, fringe: Math.min(o.fringe ?? 0.42, 0.19) };
  const sube = ["tophat", "straw", "helm", "shako", "shako_tall", "bicorne", "mortarboard", "galea", "kabuto", "futou"].includes(o.hat ?? "") ? (o.hat === "helm" ? 15 : 10) * u : 0;
  if (!sube) return hatOn(p, q, hp, H, cx, hc, light, seed, facing, side);
  const g = p.g, [, y0] = p.P(cx, hc), [, y1] = p.P(cx, hc - sube);
  g.save(); g.translate(0, y1 - y0); hatOn(p, q, hp, H, cx, hc, light, seed, facing, side); g.restore();
};
const faceFront = (''')
# cejas siempre visibles: sin arcos de susto y sin meterse bajo el sombrero
rep('if ((kind === "shock" || kind === "shockHalf") && expr !== "scared")', 'if ((kind === "shock" || kind === "shockHalf") && expr !== "scared" && !X.sello)')
rep('else taper(p, [x - side * 8.5 * u, by + alza + dI * u + (expr === "scared" ? -6 * u : 0)], [x + side * 9.5 * u, by + alza + dO * u + (expr === "scared" ? -6 * u : 0)], bw * u, (bw / 2) * u, bc);',
    """else {
      const sube = expr === "scared" ? -6 * u : 0, y0 = by + alza + dI * u + sube, y1 = by + alza + dO * u + sube;
      const baja = X.sello ? Math.max(0, ey - 26 * u - Math.min(y0, y1)) : 0;
      taper(p, [x - side * 8.5 * u, y0 + baja], [x + side * 9.5 * u, y1 + baja], bw * u, (bw / 2) * u, bc);
    }""")
rep('const vx = cx + 30 * u * (facing || 1), vy = cy - 40 * u;', 'const vx = cx + 30 * u * (facing || 1), vy = cy - (X.sello ? 62 : 40) * u;')

# ======== v2: bigote delgado, pantalón de verdad, mangas, hombros, rey ========
rep('  sello?: boolean;\n};', '  sello?: boolean;\n  /** chaleco abierto: color de la camisa del centro */\n  camisa?: string;\n  /** color de manga (si no, el de la chaqueta oscurecido) y manga corta */\n  manga?: string; corta?: boolean;\n};')
a = s.index('const bigote = (p'); b = s.index('const sombrero = (', a)
s = s[:a] + """const bigote = (p: Pen, mx: number, y: number, u: number, col: string) => {
  for (const s of [-1, 1]) {
    const fin: P2 = [mx + s * 22.5 * u, y + 5 * u];
    const pts = curve([mx, y], [mx + s * 9 * u, y - 4.6 * u], fin).concat(curve(fin, [mx + s * 11 * u, y + 4.2 * u], [mx, y + 2.6 * u]));
    p.poly(pts, col, 1.1 * u);
  }
};
const esMujer = (o: Outfit) => !!o.dressStyle || (!!o.dress && !o.moustache && !o.beard);
/** brazo con contorno y hombro redondo; manga larga o corta */
const brazoSello = (p: Pen, o: Outfit, c: P2[], w: number, col: string, skin: string, u: number) => {
  p.ell(c[0][0], c[0][1] + 1 * u, w * 0.72, w * 0.72, col, 2 * u);
  p.stroke(c, w + 3.6 * u, INK); p.stroke(c, w, col);
  if (o.corta) { const q = c.slice(5); p.stroke(q, w - 0.6 * u + 3.6 * u, INK); p.stroke(q, w - 0.6 * u, skin);
    const [x, y] = c[5], [x2, y2] = c[6], l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, h = w / 2 + 1.4 * u;
    p.stroke([[x + nx * h, y + ny * h], [x - nx * h, y - ny * h]], 2.4 * u, INK); }
  p.ell(c[0][0], c[0][1] + 1 * u, w * 0.5, w * 0.5, col, 0);
};
/** pantalón de frente, con la separación de las piernas redondeada */
const pantalon = (p: Pen, o: Outfit, tcx: number, torsoBot: number, hw: number, pies: P2[], u: number) => {
  const top = torsoBot - 26 * u, cr = torsoBot + 17 * u, [L, R] = pies, w = 12.5 * u;
  const lado = (f: P2, s: number) => {
    const alto = Math.max(0, 971 - f[1]), ky = (cr + f[1]) / 2 - alto * 0.1, kx = (f[0] + tcx + s * 22 * u) / 2 + s * alto * 0.16;
    return {
      fuera: curve([tcx + s * hw, torsoBot + 2 * u], [kx + s * 17 * u, ky - 12 * u], [f[0] + s * w, f[1] - 4 * u], 12),
      dentro: curve([f[0] - s * w * 0.9, f[1] - 4 * u], [kx - s * 12 * u, ky], [tcx + s * 6.5 * u, cr + 11 * u], 12),
    };
  };
  const a = lado(L, -1), b = lado(R, 1);
  const pts: P2[] = [[tcx - hw * 0.98, top], ...curve([tcx - hw * 0.98, top], [tcx - hw * 1.03, top + 14 * u], a.fuera[0]), ...a.fuera, ...a.dentro,
    ...curve([tcx - 6.5 * u, cr + 11 * u], [tcx - 6 * u, cr - 1 * u], [tcx, cr - 1 * u]), ...curve([tcx, cr - 1 * u], [tcx + 6 * u, cr - 1 * u], [tcx + 6.5 * u, cr + 11 * u]),
    ...[...b.dentro].reverse(), ...[...b.fuera].reverse(), ...curve(b.fuera[0], [tcx + hw * 1.03, top + 14 * u], [tcx + hw * 0.98, top])];
  p.poly(pts, o.pants, 3.6 * u);
  p.stroke([[tcx - hw * 0.98, top + 7.5 * u], [tcx + hw * 0.98, top + 7.5 * u]], 1.6 * u);
  p.stroke([[tcx, top + 8 * u], [tcx, top + 22 * u]], 1.3 * u);
};
const capaAtras = (p: Pen, o: Outfit, tcx: number, chin: number, torsoBot: number, sole: number, W: number, HH: number, u: number, light: number) => {
  const short = o.style === "roman", cy0 = chin + 0.04 * HH, cyb = short ? torsoBot + 0.5 * HH : sole - 0.1 * HH, cw = short ? 0.5 * W : 0.72 * W;
  const cp: P2[] = [[tcx - 0.42 * W, cy0], [tcx + 0.42 * W, cy0], [tcx + cw, cyb]];
  for (let i = 1; i < 8; i++) cp.push([tcx + cw - (2 * cw * i) / 8, cyb + (i % 2 ? 6 : 0) * u]);
  cp.push([tcx - cw, cyb]);
  p.gradFill(cp, o.cape!, mul(o.cape!, SH_CLOTH), light);
  if (o.ermine) p.clip(cp, () => { p.band([[tcx - cw - 10 * u, cyb - 0.06 * HH], [tcx + cw + 10 * u, cyb - 0.06 * HH]], "#f6f3ea", 0.13 * HH, 0);
    for (let i = -6; i <= 6; i++) p.ell(tcx + i * 0.12 * W, cyb - 0.06 * HH, 1.6 * u, 3.4 * u, INK, 0); });
  p.inkRing(cp, 5 * u, thickAngle(light));
};
""" + s[b:]
rep('!o.ermine && !["knight"', '!o.ermine && !esMujer(o) && !["knight"')
# bigote y boca
rep('mouth(p, F.mouth, mx, my + (X.sello && moustache ? 5 * u : 0), u);\n  if (moustache && X.sello) bigote(p, mx, cy + (F.mouth === "O" || F.mouth === "laugh" || F.mouth === "o" ? 13 : 17.5) * u, u, moustache);',
    'const abierta = F.mouth === "O" || F.mouth === "laugh";\n  mouth(p, F.mouth, mx, my + (X.sello && moustache ? (abierta ? 10 : 6) * u : 0), u);\n  if (moustache && X.sello) bigote(p, mx, cy + (abierta ? 15.5 : 16.5) * u, u, moustache);')
rep('taper(p, [hx + 43 * u, hy + 16 * u], [hx + 22 * u, hy + 19 * u], 4.5 * u, 1.2 * u, moustache);', 'p.poly(curve([hx + 44 * u, hy + 16 * u], [hx + 34 * u, hy + 12.5 * u], [hx + 22 * u, hy + 21 * u]).concat(curve([hx + 22 * u, hy + 21 * u], [hx + 34 * u, hy + 19 * u], [hx + 44 * u, hy + 18.5 * u])), moustache, 1.1 * u);')

# ---- frente ----
a = s.index('export const bodyFront'); b = s.index('export type SideOpts'); f = s[a:b]
def fr(old, new):
    global f
    assert old in f, old
    f = f.replace(old, new, 1)
fr('  // ---- legs + feet (not rotated) ----\n  p.rot = null;', '  // ---- legs + feet (not rotated) ----\n  p.rot = null;\n  const conPantalon = !!o.sello && !o.dress && mode !== "sit" && mode !== "fall";\n  const piesP: P2[] = [];\n  if (o.sello && o.cape && mode !== "sit") capaAtras(p, o, 300 + 3 * u * facing, chin, torsoBot, sole, W, HH, u, light);')
fr('const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;', 'const hx = 300 + side * 15 * u, fx = 300 + side * (o.sello ? 24 : 22) * u, fy = sole - 4 * u - up;')
fr('p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);', 'if (conPantalon) piesP.push([fx, fy]); else p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);')
fr('if (o.cape && mode !== "sit") {', 'if (o.cape && mode !== "sit" && !o.sello) {')
fr('const drawArm = (a: Arm) => {\n    const c = curve(a.pts[0], a.pts[1], a.pts[2]);', 'const drawArm = (a: Arm) => {\n    const lado = a.pts[0][0] < tcx ? -1 : 1;\n    const c = curve(o.sello ? [a.pts[0][0] - lado * 1.5 * u, a.pts[0][1] + 5 * u] : a.pts[0], o.sello ? [a.pts[1][0] + lado * 2 * u, a.pts[1][1]] : a.pts[1], a.pts[2]);')
fr('else p.stroke(c, armW, armCol);', 'else if (o.sello) brazoSello(p, o, c, armW, o.manga ?? armCol, skin, u);\n    else p.stroke(c, armW, armCol);')
fr('if (!o.style) for (let i = 0; i < 4; i++) {', 'if (o.camisa) {\n        const cam: P2[] = [[tcx - 17 * u, chin - 8 * u], [tcx + 17 * u, chin - 8 * u], [tcx + 10 * u, torsoBot + 4 * u], [tcx - 10 * u, torsoBot + 4 * u]];\n        p.poly(cam, o.camisa, 2.6 * u);\n        for (const k of [30, 43, 56]) p.ell(tcx + 1 * u * facing, chin + k * u, 2.6 * u, 2.6 * u, ROJO, 1.2 * u);\n      }\n      if (!o.style && !o.camisa) for (let i = 0; i < 4; i++) {')
fr('    p.inkRing(tp, ow, thick);\n    if (o.style)', '    p.inkRing(tp, ow, thick);\n    if (conPantalon && piesP.length === 2) {\n      const r = p.rot; p.rot = null;\n      pantalon(p, o, tcx, torsoBot, T.a * 0.96, piesP, u);\n      piesP.forEach((q, i) => { const s = i ? 1 : -1; pie([q[0] - s * 3 * u, q[1]], [q[0] + s * 13 * u, q[1] + 0.5 * u]); });\n      p.rot = r;\n      if (o.sash) p.band([[tcx - T.a, torsoBot - 24 * u], [tcx + T.a, torsoBot - 24 * u]], o.sash, 0.11 * HH, 1.8 * u);\n    }\n    if (o.style)')
# las manos y los puños van por delante del pantalón
fr('  if (o.ermine && mode !== "sit") { // cuello', '  if (conPantalon) for (const a of arms) if (!a.front) {\n    const [, e, h] = a.pts, q0 = lerp2(e, h, 0.7), q1 = lerp2(e, h, 0.9);\n    if (o.cuff) { p.stroke([q0, q1], 15.5 * u, INK); p.stroke([q0, q1], 12.5 * u, o.cuff); }\n    mano(h[0], h[1]);\n  }\n  if (o.ermine && mode !== "sit") { // cuello')
s = s[:a] + f + s[b:]

# ---- perfil ----
a = s.index('export const bodySide'); b = s.index('export const swingKid'); f = s[a:b]
fr('  p.rot = null;\n  for (const L of legs) {', '  p.rot = null;\n  const conPantalon = !!o.sello && !o.dress;\n  if (o.sello && o.cape) capaAtras(p, o, 292, chin, torsoBot, sole, W * 0.75, HH, u, light);\n  for (const L of legs) {')
fr('p.stroke([hp0, knee, L.ank], (o.sello ? 12 : 5.8) * u, L.near ? nearCol : farCol);', 'if (conPantalon) { const pl: P2[] = [hp0, knee, [L.ank[0], L.ank[1] - 3 * u]]; p.stroke(pl, 22 * u, INK); p.stroke(pl, 18.4 * u, L.near ? o.pants : shade(o.pants, 0.8)); }\n    else p.stroke([hp0, knee, L.ank], (o.sello ? 12 : 5.8) * u, L.near ? nearCol : farCol);')
fr('const brazoS = (a: [P2, P2, P2], col: string) => {\n    p.stroke(curve(a[0], a[1], a[2]), armW, col);', 'const brazoS = (a: [P2, P2, P2], col: string) => {\n    if (o.sello) brazoSello(p, o, curve(a[0], a[1], a[2]), armW, o.manga ? (col === armCol ? o.manga : shade(o.manga, 0.85)) : col, skin, u);\n    else p.stroke(curve(a[0], a[1], a[2]), armW, col);')
fr('if (!o.dress) for (let i = 0; i < 3; i++) {', 'if (o.camisa) p.band([[tcx + 0.82 * T.a, chin - 8 * u], [tcx + 0.9 * T.a, torsoBot]], o.camisa, 0.5 * T.a, 2.4 * u);\n    if (conPantalon) { const top = torsoBot - 26 * u; p.poly([[200, top], [400, top], [400, torsoBot + 40 * u], [200, torsoBot + 40 * u]], o.pants, 2.6 * u); p.stroke([[200, top + 7.5 * u], [400, top + 7.5 * u]], 1.6 * u); }\n    if (!o.dress) for (let i = 0; i < (o.camisa ? 2 : 3); i++) {')
s = s[:a] + f + s[b:]

# ======== v3: cejas arqueadas, bigote fino y gorra como la imagen aprobada ========
for o_, n_ in [('curve(fin, [mx + s * 11 * u, y + 4.2 * u], [mx, y + 2.6 * u])', 'curve(fin, [mx + s * 11 * u, y + 2.6 * u], [mx, y + 2 * u])'),
    ('const fin: P2 = [mx + s * 22.5 * u, y + 5 * u];', 'const fin: P2 = [mx + s * 22.5 * u, y + 4.2 * u];'),
    ('[mx + s * 9 * u, y - 4.6 * u]', '[mx + s * 9 * u, y - 3 * u]'), ('p.poly(pts, col, 1.1 * u);', 'p.poly(pts, col, 0.9 * u);'),
    ('[kx - s * 12 * u, ky]', '[tcx + s * 8 * u, ky]'),
    ('const yb = hc - 35 * u,', 'const yb = hc - 29 * u,'),
    ('[cx + 52 * u, yb - 13 * u], [cx + 82 * u, yb])', '[cx + 52 * u, yb - 10 * u], [cx + 82 * u, yb - 1 * u])'),
    ('curve([cx + 82 * u, yb], [cx + 52 * u, yb + 6 * u]', 'curve([cx + 82 * u, yb - 1 * u], [cx + 52 * u, yb + 5 * u]')]:
    rep(o_, n_)
rep('else {\n      const sube = expr', """else if (X.sello) {
      const dentro = side === -1 ? 3 : 3.5, alza2 = expr === "angry" || expr === "scared" ? 0 : side === (facing || 1) ? -5 : 0;
      const k = expr === "angry" ? 0 : expr === "scared" ? 3 : 8;
      let yi = -10.5 + dI * 0.8 + alza2 + (expr === "scared" ? -5 : 0), yo = -9.5 + dO * 0.8 + alza2 + (expr === "scared" ? -2 : 0);
      const baja = Math.max(0, -17 - Math.min(yi, yo)); yi += baja; yo += baja;
      const A: P2 = [x - side * 13 * u + side * dentro * 0, ey + yi * u], B: P2 = [x + side * 12 * u, ey + yo * u];
      const c = curve(A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - k * u], B, 14);
      p.stroke(c, (expr === "angry" ? 6 : 5.2) * u, shade(bc, 0.74));
    } else {
      const sube = expr""")
rep('else taper(p, [ex + 8 * u, by + dI * u + (X.sello ? 4 * u : 0)]', 'else if (X.sello) p.stroke(curve([ex - 12 * u, ey - 12 * u + dO * 0.8 * u], [ex - 2 * u, ey - 20 * u + (dI + dO) * 0.4 * u], [ex + 9 * u, ey - 12 * u + dI * 0.8 * u], 14), 5.2 * u, shade(X.cejaCol!, 0.74));\n  else taper(p, [ex + 8 * u, by + dI * u + (X.sello ? 4 * u : 0)]')

# ======== v4: curve() pasa por el punto medio: ajustar domo, cejas y bigote ========
a_ = s.index('...curve([tcx - 6.5 * u, cr + 11 * u]'); b_ = s.index('...[...b.dentro].reverse()', a_)
s = s[:a_] + '...Array.from({ length: 17 }, (_, i): P2 => [tcx - 6.5 * u * Math.cos((i / 16) * Math.PI), cr + 11 * u - 11 * u * Math.sin((i / 16) * Math.PI)]),\n    ' + s[b_:]
for o_, n_ in [('const k = expr === "angry" ? 0 : expr === "scared" ? 3 : 8;', 'const k = expr === "angry" ? 0 : expr === "scared" ? 2 : 4.8;'),
    ('const A: P2 = [x - side * 13 * u + side * dentro * 0, ey + yi * u], B: P2 = [x + side * 12 * u, ey + yo * u];', 'const A: P2 = [x - side * 9 * u, ey + yi * u], B: P2 = [x + side * 11 * u, ey + yo * u];'),
    ('[ex - 2 * u, ey - 20 * u + (dI + dO) * 0.4 * u]', '[ex - 2 * u, ey - 16.5 * u + (dI + dO) * 0.4 * u]'),
    ('[mx + s * 9 * u, y - 3 * u]', '[mx + s * 10 * u, y - 0.6 * u]'),
    ('curve(fin, [mx + s * 11 * u, y + 2.6 * u], [mx, y + 2 * u])', 'curve(fin, [mx + s * 11 * u, y + 4.8 * u], [mx, y + 2.8 * u])'),
    ('p.poly(pts, col, 0.9 * u);', 'p.poly(pts, col, 1.5 * u);'),
    ('const fin: P2 = [mx + s * 22.5 * u, y + 4.2 * u];', 'const fin: P2 = [mx + s * 23 * u, y + 5 * u];')]:
    rep(o_, n_)

# ======== v5: caras, perfil, rey con ropa real, dama sin hombreras ========
rep('  camisa?: string;', '  camisa?: string;\n  /** túnica real medieval (rey) */\n  real?: boolean;')
# pícaro sin guiño: los dos ojos iguales mirando de lado
rep('const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);\n    eye(p, kind, x, ey, u, side, look, skin);',
    'const picaro = X.sello && expr === "sly";\n    const kind = eyeKind(picaro ? "lid" : F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);\n    eye(p, kind, x, ey, u, side, picaro ? 0.8 : look, skin);')
# boca de risa y sorpresa más arriba
rep('mouth(p, F.mouth, mx, my + (X.sello && moustache ? (abierta ? 10 : 6) * u : 0), u);',
    'const baja = !X.sello ? 0 : F.mouth === "O" ? (moustache ? 4.5 : -2) : F.mouth === "laugh" ? (moustache ? 4 : -1) : moustache ? 6 : 0;\n  mouth(p, F.mouth, mx, my + baja * u, u, X.sello && F.mouth === "O" ? 0.68 : X.sello && F.mouth === "laugh" ? 0.82 : 1);')
rep('cy + (abierta ? 15.5 : 16.5) * u', 'cy + (abierta ? 14 : 16.5) * u')
# gotas y venita dentro de la cara
rep('if (expr === "nervous" || expr === "scared") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u,', 'if (expr === "nervous" || expr === "scared") p.ell(cx + (X.sello ? 36 : 40) * u * (facing || 1), cy + (X.sello ? 3 : -22) * u,')
rep('p.ell(cx - 42 * u * (facing || 1), cy - 12 * u,', 'p.ell(cx - (X.sello ? 36 : 42) * u * (facing || 1), cy + (X.sello ? 7 : -12) * u,')
rep('const vx = cx + 30 * u * (facing || 1), vy = cy - (X.sello ? 62 : 40) * u;', 'const vx = cx + (X.sello ? 36 : 30) * u * (facing || 1), vy = cy - (X.sello ? 9 : 40) * u;')
# perfil: tres cuartos, con los dos ojos
rep('const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, X: FaceX = {}) => {\n',
    'const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, X: FaceX = {}) => {\n  if (X.sello) return faceFront(p, hx + (12 * W) / 100, hy, W, expr, 1, 0.4, lid, brim, skin, moustache, stout, X);\n')
# dama sin hombreras
a_ = s.index('const sombrero = (p: Pen')
d0 = s.index('const longDress = ('); d1 = s.index('const torsoStyle = (', d0); d = s[d0:d1]
import re
# rey
rep('const sombrero = (p: Pen', """const tunicaReal = (p: Pen, o: Outfit, tcx: number, torsoBot: number, hw: number, u: number, light: number) => {
  const top = torsoBot - 26 * u, fin = torsoBot + 44 * u, col = o.jacket, oro = "#f0c94f";
  const f: P2[] = [[tcx - hw * 0.98, top], [tcx + hw * 0.98, top], [tcx + hw * 1.22, fin], [tcx - hw * 1.22, fin]];
  p.gradFill(f, col, mul(col, SH_CLOTH), light);
  p.clip(f, () => { p.band([[tcx - hw * 1.4, fin - 5 * u], [tcx + hw * 1.4, fin - 5 * u]], oro, 10 * u, 1.6 * u);
    p.band([[tcx, top], [tcx, fin - 10 * u]], oro, 8 * u, 1.6 * u);
    for (const k of [18, 34, 50]) p.ell(tcx, top + k * u, 2.6 * u, 2.6 * u, ROJO, 1.2 * u); });
  p.poly(f, null, 3.8 * u);
  p.band([[tcx - hw, top + 2 * u], [tcx + hw, top + 2 * u]], oro, 9 * u, 2 * u);
  p.ell(tcx, top + 2 * u, 7.5 * u, 7.5 * u, ROJO, 2.4 * u);
};
const sombrero = (p: Pen""")
rep('      if (o.sash) p.band([[tcx - T.a, torsoBot - 24 * u]', '      if (o.real) tunicaReal(p, o, tcx, torsoBot, T.a * 0.96, u, light);\n      if (o.sash) p.band([[tcx - T.a, torsoBot - 24 * u]')
rep('for (const k of [30, 43, 56]) p.ell', 'for (const k of [30, 43, 56]) p.ell')

rep('for (const sd of [-1, 1]) { const [px, py] = sp[0]; void px; void py; p.ell', 'if (!o.sello) for (const sd of [-1, 1]) { const [px, py] = sp[0]; void px; void py; p.ell')

# ======== v6: cadera de perfil sin "barriguita" ========
a = s.index('export const bodySide'); b = s.index('export const swingKid'); f = s[a:b]
i0 = f.index('    if (conPantalon) { const top = torsoBot - 26 * u;'); i1 = f.index('\n', i0)
f = f[:i0] + f[i1 + 1:]
i0 = f.index('  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);'); i1 = f.index('  p.inkRing(tp, ow, thick);', i0) + len('  p.inkRing(tp, ow, thick);')
torso = f[i0:i1]
nuevo = """  const cintura = torsoBot - 26 * u;
  const dibujaTorso = () => {
""" + torso + """
  };
  if (!conPantalon) dibujaTorso();
  else {
    p.clip([[0, -400], [600, -400], [600, cintura], [0, cintura]], dibujaTorso);
    // ancho del torso justo en la cintura
    const xs: number[] = [];
    tp.forEach((q, i) => { const r = tp[(i + 1) % tp.length]; if ((q[1] - cintura) * (r[1] - cintura) <= 0 && q[1] !== r[1]) xs.push(q[0] + ((r[0] - q[0]) * (cintura - q[1])) / (r[1] - q[1])); });
    const xl = Math.min(...xs) + 2 * u, xr = Math.max(...xs) - 2 * u, yb = hipY + 8 * u, bl = 300 - 11 * u, br = 300 + 11 * u;
    const der = curve([xr, cintura], [(xr + br) / 2 + 1.5 * u, (cintura + yb) / 2], [br, yb]), izq = curve([bl, yb], [(xl + bl) / 2 - 1.5 * u, (cintura + yb) / 2], [xl, cintura]);
    p.poly([...der, ...izq], o.pants, 0);
    p.stroke(der, 3.6 * u); p.stroke(izq, 3.6 * u);
    p.stroke([[xl, cintura], [xr, cintura]], 3.6 * u); p.stroke([[xl + 2.5 * u, cintura + 7.5 * u], [xr - 2.5 * u, cintura + 7.5 * u]], 1.6 * u);
  }"""
f = f[:i0] + nuevo + f[i1:]
s = s[:a] + f + s[b:]
open(p, 'w').write(s)
print("ok")
