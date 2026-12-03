# Ropa de época, caras nuevas y accesorios para toon.ts (se corre DESPUÉS de toon_patch.py)
# uso: python3 toon_epoca.py src/videos/bridge/toon.ts
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'src/videos/bridge/toon.ts'
s = open(p).read()
if 'style?: Style' in s:
    print('ya aplicado'); sys.exit(0)

def rep(old, new, count=1):
    global s
    assert old in s, old[:80]
    s = s.replace(old, new, count)

# ---------- tipos ----------
rep('  build?: Build;\n};', '''  build?: Build;
  /** ropa de época */
  style?: Style; trim?: string; vest?: string; cuff?: string; sleeve?: number; pattern?: string;
  cape?: string; ermine?: boolean; dressStyle?: "lady" | "princess" | "queen";
  spear?: boolean; shield?: "roman" | "knight";
  /** cara */
  beard?: string; beardStyle?: "full" | "goatee" | "long"; brows?: string;
  hairStyle?: "short" | "bun" | "long" | "knot" | "wig";
};
export type Style = "robe" | "kimono" | "samurai" | "roman" | "knight" | "peasant" | "frock" | "noble";
type FaceX = { beard?: string; beardStyle?: "full" | "goatee" | "long"; brows?: string };''')

rep('| "pained" | "smile" | "smile_closed" | "lick";', '| "pained" | "smile" | "smile_closed" | "lick" | "angry" | "sly" | "scared";')
rep('type EyeK = "dot" |', 'type EyeK = "glare" | "dot" |')
rep('const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {',
    '''const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; brow2?: [number, number]; mouth: MouthK }> = {
  angry: { eye: ["glare", "glare"], brow: [9, -5], mouth: "teeth" },
  sly: { eye: ["slit", "lid"], brow: [6, 3], brow2: [-2, -4], mouth: "smirk" },
  scared: { eye: ["shock", "shock"], brow: [-10, 1], mouth: "wave" },''')

# ojo de enojo: punto con párpado inclinado hacia la nariz
rep('    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;',
    '''    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "glare":
      p.ell(lx, ey + u, 4.4 * u, 6 * u, INK, 0);
      p.poly([[x + side * 11 * u, ey - 7.5 * u], [x - side * 11 * u, ey - 7.5 * u], [x - side * 11 * u, ey - 0.5 * u], [x + side * 11 * u, ey - 6 * u]], skin, 0);
      p.stroke([[x + side * 9 * u, ey - 6 * u], [x - side * 8 * u, ey - 1 * u]], 3.4 * u);
      break;''')

# ---------- cara de frente ----------
rep('''  skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;''',
    '''  skin: string, moustache?: string, stout = false, X: FaceX = {}) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;''')
rep('''    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);''',
    '''    const [dI, dO] = F.brow2 && side === (facing || 1) ? F.brow2 : F.brow, by = ey - (brim ? 17 : 20) * u;
    const bw = X.brows ? 8 : expr === "angry" ? 6.5 : 5, bc = X.brows ?? INK;
    if ((kind === "shock" || kind === "shockHalf") && expr !== "scared") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u + (expr === "scared" ? -6 * u : 0)], [x + side * 9.5 * u, by + dO * u + (expr === "scared" ? -6 * u : 0)], bw * u, (bw / 2) * u, bc);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (X.beard) beardFront(p, mx, cy, u, X.beard, X.beardStyle ?? "full");
  mouth(p, F.mouth, mx, my, u);''')
rep('''  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face''',
    '''  if (expr === "nervous" || expr === "scared") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  if (expr === "scared") {
    p.ell(cx - 42 * u * (facing || 1), cy - 12 * u, 2.6 * u, 4.4 * u, "#9fd4ff", 2 * u);
    for (const s of [-1, 1]) for (const k of [0, 1]) p.arc(cx + s * (58 + 7 * k) * u, cy - 4 * u, 4 * u, 9 * u, s > 0 ? -60 : 120, s > 0 ? 60 : 240, 2.2 * u);
  }
  if (expr === "angry") for (const k of [0, 1, 2]) { // venita de enojo
    const vx = cx + 30 * u * (facing || 1), vy = cy - 40 * u;
    p.stroke([[vx - 6 * u + k * 6 * u, vy - 4 * u], [vx - 3 * u + k * 6 * u, vy + 4 * u]], 2.4 * u, "#d2453b");
  }
};

/** barba: full (cubre mandíbula), goatee (chivita), long (barba larga de sabio) */
const beardFront = (p: Pen, mx: number, cy: number, u: number, col: string, st: "full" | "goatee" | "long") => {
  const pts: P2[] = [];
  if (st === "full") {
    for (let i = 0; i <= 20; i++) { const th = (i / 20) * Math.PI, r = 1 + (i % 2 ? 0.05 : 0);
      pts.push([mx + 43 * u * Math.cos(th) * r, cy + 6 * u + 46 * u * Math.sin(th) * r]); }
    pts.push([mx - 30 * u, cy + 8 * u], [mx - 10 * u, cy + 13 * u], [mx + 10 * u, cy + 13 * u], [mx + 30 * u, cy + 8 * u]);
  } else if (st === "goatee") {
    pts.push([mx - 10 * u, cy + 27 * u], [mx + 10 * u, cy + 27 * u], [mx + 3 * u, cy + 46 * u], [mx - 3 * u, cy + 46 * u]);
  } else {
    for (let i = 0; i <= 16; i++) { const t = i / 16, w = 18 * u * Math.sin(Math.PI * (0.15 + 0.85 * t)) * (1 - 0.55 * t);
      pts.push([mx + w, cy + 26 * u + 70 * u * t]); }
    for (let i = 16; i >= 0; i--) { const t = i / 16, w = 18 * u * Math.sin(Math.PI * (0.15 + 0.85 * t)) * (1 - 0.55 * t);
      pts.push([mx - w, cy + 26 * u + 70 * u * t]); }
  }
  p.poly(pts, col, 2.8 * u);
  if (st !== "goatee") for (const k of [-1, 0, 1]) p.stroke([[mx + k * 9 * u, cy + 34 * u], [mx + k * 7 * u, cy + (st === "long" ? 60 : 42) * u]], 1.4 * u, shade(col, 0.7));
};

/** profile face''')

# cara de perfil: barba sencilla
rep('const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {',
    'const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, X: FaceX = {}) => {')
rep('''  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);''',
    '''  if (X.beard) p.poly(X.beardStyle === "long"
    ? [[hx + 20 * u, hy + 22 * u], [hx + 42 * u, hy + 24 * u], [hx + 30 * u, hy + 90 * u]]
    : X.beardStyle === "goatee" ? [[hx + 28 * u, hy + 27 * u], [hx + 40 * u, hy + 27 * u], [hx + 34 * u, hy + 44 * u]]
    : [[hx - 5 * u, hy + 6 * u], [hx + 44 * u, hy + 18 * u], [hx + 36 * u, hy + 50 * u], [hx + 5 * u, hy + 44 * u]], X.beard, 2.8 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);''')
rep('faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");',
    'faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", { beard: o.beard, beardStyle: o.beardStyle, brows: o.brows });')

# ---------- peinados y sombreros ----------
rep('''const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;''',
    '''const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hair && o.hairStyle === "long" && o.hat !== "helm") { // pelo largo que cae detrás
    const u = H.a / 50, top = hc - H.b * 0.9, bot = hc + H.b * 1.55;
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const th = Math.PI + (i / 14) * Math.PI; pts.push([cx + H.a * 1.08 * Math.cos(th), hc + H.b * 0.95 * Math.sin(th)]); }
    pts.push([cx + H.a * 1.12, bot - 10 * u]);
    for (let i = 0; i <= 6; i++) pts.push([cx + H.a * 1.12 - (i / 6) * 2.24 * H.a, bot + (i % 2 ? 8 : 0) * u]);
    p.shadedFill(pts, o.hair, mul(o.hair, SH_FELT), light, H.a * 1.1);
    p.inkRing(pts, ow * 0.85, thick);
    void top;
  }
  if (o.hat === "helm") { // capucha de malla de metal
    const bb = blobPts(cx, hc + 0.12 * H.b, { ...H, a: H.a * 1.16, b: H.b * 1.18, asym: 0, egg: -0.1, seed: H.seed + 5 });
    p.shadedFill(bb, "#a4abb3", mul("#a4abb3", SH_CLOTH), light, H.a * 1.16);
    p.clip(bb, () => { for (let y = -1.3; y < 1.4; y += 0.11) for (let x = -1.3; x < 1.3; x += 0.1)
      p.arc(cx + x * H.a + ((Math.round(y / 0.11) % 2) * 0.05 * H.a), hc + y * H.b, 0.04 * H.a, 0.03 * H.b, 0, 180, 0.012 * H.a, "#6f767e"); });
    p.inkRing(bb, ow * 0.85, thick);
    return;
  }
  if (o.hat !== "bonnet") return;''')

hats = '''  } else if (o.hat === "crown" || o.hat === "tiara") { // corona de rey / tiara de princesa
    const big = o.hat === "crown", yb = crown + (big ? 0.15 : 0.17) * HH, wb = (big ? 0.36 : 0.22) * W, ht = (big ? 0.3 : 0.14) * HH, n = big ? 5 : 3;
    const pts: P2[] = [[cx - wb, yb]];
    for (let i = 0; i <= 2 * n; i++) { const t = i / (2 * n); pts.push([cx - wb + 2 * wb * t, yb - ht * (i % 2 ? 0.5 : 1) - (big ? 0 : ht * 0.6 * Math.sin(Math.PI * t))]); }
    pts.push([cx + wb, yb]);
    const body = R(pts);
    p.shadedFill(body, "#f0c94f", "#b8902f", light, wb, 0.4);
    p.poly(body, null, ow * 0.85);
    for (let i = 0; i <= 2 * n; i += 2) { const [tx, ty] = R([pts[i + 1]])[0]; p.ell(tx, ty, 3.4 * u, 3.4 * u, "#fff3b0", 1.6 * u); }
    const gems = big ? [-0.6, 0, 0.6] : [0];
    for (const g of gems) { const [gx, gy] = R([[cx + g * wb, yb - 0.08 * HH]])[0]; p.ell(gx, gy, 4.5 * u, 5 * u, g ? "#3f7fd6" : "#d2453b", 1.6 * u); }
  } else if (o.hat === "futou") { // gorro negro de funcionario chino con alas
    const yb = crown + 0.3 * HH, col = "#24222c";
    for (const sd of [-1, 1]) p.band(R([[cx + sd * 0.3 * W, yb - 0.3 * HH], [cx + sd * 1.0 * W, yb - 0.34 * HH]]), col, 0.06 * HH, 1.6 * u, "round");
    const back = R([[cx - 0.26 * W, yb - 0.3 * HH], [cx - 0.22 * W, yb - 0.62 * HH], [cx + 0.22 * W, yb - 0.62 * HH], [cx + 0.26 * W, yb - 0.3 * HH]]);
    p.shadedFill(back, col, mul(col, SH_FELT), light, 0.3 * W, 0.4); p.poly(back, null, ow * 0.8);
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const th = (i / 16) * Math.PI; dome.push([cx - 0.53 * W * Math.cos(th), yb - 0.42 * HH * Math.sin(th)]); }
    const d = R(dome); p.shadedFill(d, col, mul(col, SH_FELT), light, 0.53 * W, 0.4); p.poly(d, null, ow);
  } else if (o.hat === "conical" || o.hat === "straw") { // sombrero de paja: cónico asiático / de campesino
    const yb = crown + 0.22 * HH, col = "#dcb86a", dk = "#b48c45";
    if (o.hat === "conical") {
      const pts: P2[] = [[cx, crown - 0.3 * HH]];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([cx + 0.86 * W - 1.72 * W * t, yb + 0.03 * HH * Math.sin(Math.PI * t)]); }
      const b = R(pts); p.shadedFill(b, col, dk, light, 0.86 * W, 0.4);
      p.clip(b, () => { for (let k = -4; k <= 4; k++) p.stroke(R([[cx, crown - 0.3 * HH], [cx + k * 0.2 * W, yb + 0.05 * HH]]), 1.2 * u, dk); });
      p.poly(b, null, ow);
    } else {
      const [bx, by] = R([[cx, yb]])[0];
      p.ell(bx, by, 0.66 * W, 0.08 * HH, col, ow, 0, 360, (a * 180) / Math.PI);
      const top = R([[cx - 0.33 * W, yb], [cx - 0.27 * W, yb - 0.3 * HH], [cx + 0.27 * W, yb - 0.3 * HH], [cx + 0.33 * W, yb]]);
      p.shadedFill(top, col, dk, light, 0.33 * W, 0.4);
      p.band(R([[cx - 0.33 * W, yb - 0.07 * HH], [cx + 0.33 * W, yb - 0.07 * HH]]), "#8a5a34", 0.07 * HH, 0.8 * u);
      p.poly(top, null, ow);
    }
  } else if (o.hat === "galea" || o.hat === "helm" || o.hat === "kabuto") { // cascos: romano, medieval, samurái
    const yb = crown + 0.31 * HH;
    const col = o.hat === "galea" ? "#c9a24a" : o.hat === "helm" ? "#aeb5bd" : "#2b2a35";
    if (o.hat === "galea") { // cresta roja
      const cr: P2[] = [];
      for (let i = 0; i <= 16; i++) { const th = (i / 16) * Math.PI; cr.push([cx - 0.4 * W * Math.cos(th), yb - 0.34 * HH - 0.34 * HH * Math.sin(th)]); }
      const c = R(cr); p.shadedFill(c, "#c8322e", "#8e1f1f", light, 0.4 * W, 0.4);
      p.clip(c, () => { for (let k = -6; k <= 6; k++) p.stroke(R([[cx + k * 0.06 * W, yb - 0.3 * HH], [cx + k * 0.075 * W, yb - 0.72 * HH]]), 1.3 * u, "#8e1f1f"); });
      p.poly(c, null, ow * 0.8);
    }
    if (o.hat === "kabuto") { // protector de cuello en láminas
      for (const sd of [-1, 1]) {
        const w = R([[cx + sd * 0.42 * W, yb - 0.14 * HH], [cx + sd * 0.78 * W, yb + 0.12 * HH], [cx + sd * 0.66 * W, yb + 0.26 * HH], [cx + sd * 0.46 * W, yb + 0.06 * HH]]);
        p.shadedFill(w, "#3a3950", "#24232f", light, 0.3 * W, 0.4);
        p.clip(w, () => { for (let k = 1; k < 4; k++) p.stroke(R([[cx + sd * 0.4 * W, yb - 0.12 * HH + k * 0.07 * HH], [cx + sd * 0.8 * W, yb + 0.12 * HH + k * 0.07 * HH]]), 1.6 * u, "#c8322e"); });
        p.poly(w, null, ow * 0.8);
      }
    }
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const th = (i / 16) * Math.PI; dome.push([cx - 0.54 * W * Math.cos(th), yb - 0.4 * HH * Math.sin(th)]); }
    const d = R(dome); p.shadedFill(d, col, mul(col, SH_FELT), light, 0.54 * W, 0.4);
    if (o.hat === "helm") p.clip(d, () => p.band(R([[cx, yb - 0.42 * HH], [cx, yb]]), "#c9ced4", 0.06 * W, 0.8 * u));
    p.poly(d, null, ow);
    p.band(R([[cx - 0.55 * W, yb], [cx + 0.55 * W, yb]]), shade(col, 0.85), 0.05 * HH, 0.8 * u, "round");
    if (o.hat === "galea") for (const sd of [-1, 1]) { // protectores de mejillas
      const g = R([[cx + sd * 0.42 * W, yb], [cx + sd * 0.56 * W, yb], [cx + sd * 0.53 * W, yb + 0.3 * HH], [cx + sd * 0.44 * W, yb + 0.26 * HH]]);
      p.shadedFill(g, col, mul(col, SH_FELT), light, 0.1 * W, 0.4); p.poly(g, null, ow * 0.7);
    }
    if (o.hat === "helm") p.band(R([[cx + 7 * u * facing, yb], [cx + 7 * u * facing, yb + 0.17 * HH]]), col, 0.055 * W, 1.4 * u, "round");
    if (o.hat === "kabuto") { // cuernos dorados
      for (const sd of [-1, 1]) p.band(R([[cx + sd * 0.05 * W, yb - 0.08 * HH], [cx + sd * 0.34 * W, yb - 0.66 * HH]]), "#f0c94f", 0.05 * W, 1.4 * u, "round");
      const [gx, gy] = R([[cx, yb - 0.06 * HH]])[0]; p.ell(gx, gy, 6 * u, 6 * u, "#f0c94f", 1.6 * u);
    }
'''
rep('  } else if (o.hat === "tophat") {', hats + '  } else if (o.hat === "tophat") {')

# pelo bajo los sombreros que no lo tapan + detalles de peinado
rep('''  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra''',
    '''  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  if (o.hair && o.hat && !["hair", "cap", "bonnet", "galea", "helm", "kabuto", "futou", "tophat", "shako", "shako_tall", "bicorne"].includes(o.hat))
    hatOn(p, { ...o, hat: "hair" }, hp, H, cx, hc, light, seed, facing, side);''')
rep('''    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;''',
    '''    if (o.hat === "hair" && o.hairStyle === "bun") { const [bx, by] = R([[cx, crown - 0.04 * HH]])[0]; p.ell(bx, by, 0.17 * W, 0.11 * HH, col, ow * 0.85); }
    if (o.hat === "hair" && o.hairStyle === "knot") { // moño samurái
      p.band(R([[cx - 0.02 * W, crown + 0.02 * HH], [cx + 0.02 * W, crown - 0.1 * HH]]), col, 0.08 * W, 1.6 * u, "round");
    }
    if (o.hat === "hair" && o.hairStyle === "wig") for (const sd of [-1, 1]) for (const k of [0, 1]) { // rulos de peluca
      const [rx, ry] = R([[cx + sd * 0.5 * W, hc - 0.06 * HH + k * 0.13 * HH]])[0]; p.ell(rx, ry, 0.09 * W, 0.065 * HH, col, ow * 0.75);
    }
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;''')

# ---------- accesorios ----------
rep('export type Prop = null | "icecream" | "shako" | "dropper" | "money" | ["hammer", number] | ["axe", number];',
    'export type Prop = null | "icecream" | "shako" | "dropper" | "money" | "scepter" | "scroll" | "lantern" | ["hammer", number] | ["axe", number];')
rep('} else if (prop === "icecream" || prop === "dropper" || prop === "money") {\n      const S = sh(1);',
    '} else if (prop === "icecream" || prop === "dropper" || prop === "money" || prop === "scepter" || prop === "scroll" || prop === "lantern") {\n      const S = sh(1);')
rep('''    } else if (prop === "dropper") {''',
    '''    } else if (prop === "scepter") {
      p.band([[hx, hy + 14 * u], [hx + 4 * u, hy - 52 * u]], "#e8c45a", 4.5 * u, 1.4 * u, "round");
      p.ell(hx + 4.5 * u, hy - 58 * u, 8 * u, 8 * u, "#d2453b", 2 * u); p.ell(hx + 4.5 * u, hy - 68 * u, 3 * u, 3 * u, "#e8c45a", 1.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "scroll") {
      p.poly([[hx - 20 * u, hy - 14 * u], [hx + 20 * u, hy - 14 * u], [hx + 20 * u, hy + 6 * u], [hx - 20 * u, hy + 6 * u]], "#f1e2b8", 1.8 * u);
      for (const sd of [-1, 1]) p.ell(hx + sd * 21 * u, hy - 4 * u, 4 * u, 12 * u, "#e2cc94", 1.8 * u);
      for (const k of [0, 1]) p.stroke([[hx - 13 * u, hy - 8 * u + k * 7 * u], [hx + 12 * u, hy - 8 * u + k * 7 * u]], 1.2 * u, "#8a6a40");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "lantern") {
      p.stroke([[hx, hy], [hx, hy + 12 * u]], 1.6 * u);
      p.ell(hx, hy + 30 * u, 26 * u, 26 * u, "rgba(255,214,110,0.28)", 0);
      p.poly([[hx - 9 * u, hy + 14 * u], [hx + 9 * u, hy + 14 * u], [hx + 11 * u, hy + 42 * u], [hx - 11 * u, hy + 42 * u]], "#ffd66e", 2 * u);
      p.ell(hx, hy + 29 * u, 4 * u, 7 * u, "#fff3b0", 0);
      p.poly([[hx - 11 * u, hy + 11 * u], [hx + 11 * u, hy + 11 * u], [hx + 8 * u, hy + 15 * u], [hx - 8 * u, hy + 15 * u]], "#3a3340", 1.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "dropper") {''')

# lanza: usa la posición del rifle
rep('const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");',
    'const rifle = !!(o.rifle || o.spear) && (mode === "march" || mode === "stand" || mode === "stroll");')
rep('''  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }''',
    '''  if (rifle && o.spear) {
    const T0 = lerp2(R0, R1, 0.86);
    p.band([[R0[0], R0[1] - 0.1 * HH], T0], "#8a5a34", 4 * u, 1.4 * u, "round");
    const nx = R1[0] - T0[0], ny = R1[1] - T0[1], l = Math.hypot(nx, ny), px = -ny / l, py = nx / l;
    p.poly([[T0[0] + px * 6 * u, T0[1] + py * 6 * u], R1, [T0[0] - px * 6 * u, T0[1] - py * 6 * u]], "#b9c0c8", 1.8 * u);
  } else if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  // capa (detrás del cuerpo)
  if (o.cape && mode !== "sit") {
    const short = o.style === "roman", cy0 = chin + 0.04 * HH, cyb = short ? torsoBot + 0.5 * HH : sole - 0.1 * HH, cw = short ? 0.5 * W : 0.8 * W;
    const cp: P2[] = [[tcx - 0.42 * W, cy0], [tcx + 0.42 * W, cy0], [tcx + cw, cyb]];
    for (let i = 1; i < 8; i++) cp.push([tcx + cw - (2 * cw * i) / 8, cyb + (i % 2 ? 6 : 0) * u]);
    cp.push([tcx - cw, cyb]);
    p.gradFill(cp, o.cape, mul(o.cape, SH_CLOTH), light);
    if (o.ermine) p.clip(cp, () => { p.band([[tcx - cw - 10 * u, cyb - 0.06 * HH], [tcx + cw + 10 * u, cyb - 0.06 * HH]], "#f6f3ea", 0.13 * HH, 0);
      for (let i = -6; i <= 6; i++) p.ell(tcx + i * 0.12 * W, cyb - 0.06 * HH, 1.6 * u, 3.4 * u, INK, 0); });
    p.inkRing(cp, ow, thick);
  }''')

# brazos: mangas anchas y puños
rep('const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };',
    '''const drawArm = (a: Arm) => {
    const c = curve(a.pts[0], a.pts[1], a.pts[2]);
    if (o.sleeve) { const w = 5.2 * u * o.sleeve; p.stroke(c.slice(0, 9), w + 3.4 * u, INK); p.stroke(c.slice(0, 9), w, o.jacket); p.stroke(c.slice(7), 3.6 * u, skin); p.stroke(c.slice(7), 1.2 * u); }
    else p.stroke(c, 5.2 * u, armCol);
    if (o.cuff) { const q0 = lerp2(a.pts[1], a.pts[2], 0.7), q1 = lerp2(a.pts[1], a.pts[2], 0.9); p.stroke([q0, q1], 9.5 * u, INK); p.stroke([q0, q1], 7 * u, o.cuff); }
    p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
  };''')

# vestidos y túnicas largas: adornos
rep('''    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);''',
    '''    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
    longDress(p, o, dp, sp, tcx, chin, sole, W, HH, u, facing);''')

# torsos con estilo
rep('''      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {''',
    '''      if (o.style) torsoStyle(p, o, tcx, chin, torsoBot, T.a, W, HH, u, facing);
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (!o.style) for (let i = 0; i < 4; i++) {''')
rep('''    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props''',
    '''    p.inkRing(tp, ow, thick);
    if (o.style) torsoOver(p, o, tcx, chin, torsoBot, T.a, W, HH, u, light, ow);
  }
  if (o.ermine && mode !== "sit") { // cuello de armiño
    const ep: P2[] = [];
    for (let i = 0; i <= 12; i++) { const th = (i / 12) * Math.PI; ep.push([tcx - 0.5 * W * Math.cos(th), chin + 0.06 * HH + 0.1 * HH * Math.sin(th)]); }
    for (let i = 12; i >= 0; i--) { const th = (i / 12) * Math.PI; ep.push([tcx - 0.42 * W * Math.cos(th), chin - 0.02 * HH + 0.02 * HH * Math.sin(th)]); }
    p.poly(ep, "#f6f3ea", ow * 0.8);
    for (let i = -3; i <= 3; i++) p.ell(tcx + i * 0.12 * W, chin + 0.08 * HH + 0.04 * HH * (1 - Math.abs(i) / 3), 1.6 * u, 3.4 * u, INK, 0);
  }
  if (o.shield && mode !== "sit" && mode !== "fall") { // escudo en la mano izquierda
    const [sx0, sy0] = arms[0].pts[2], sx = sx0 + 0.08 * W, sy = sy0 - 0.12 * HH, col = o.trim ?? "#c8322e";
    if (o.shield === "roman") {
      const sp: P2[] = [[sx - 0.23 * W, sy - 0.48 * HH], [sx + 0.23 * W, sy - 0.48 * HH], [sx + 0.25 * W, sy + 0.42 * HH], [sx - 0.25 * W, sy + 0.42 * HH]];
      p.gradFill(sp, col, mul(col, SH_CLOTH), light);
      p.clip(sp, () => { p.band([[sx - 0.3 * W, sy - 0.03 * HH], [sx + 0.3 * W, sy - 0.03 * HH]], "#e8c45a", 0.04 * HH, 0); p.band([[sx, sy - 0.5 * HH], [sx, sy + 0.45 * HH]], "#e8c45a", 0.035 * W, 0); });
      p.poly(sp, null, ow); p.poly(sp.map(([x, y]) => [sx + (x - sx) * 0.9, sy + (y - sy) * 0.93] as P2), null, 1.6 * u);
      p.ell(sx, sy - 0.03 * HH, 0.08 * W, 0.08 * W, "#e8c45a", ow * 0.7);
    } else {
      const sp: P2[] = [[sx - 0.24 * W, sy - 0.36 * HH], [sx + 0.24 * W, sy - 0.36 * HH], [sx + 0.23 * W, sy + 0.02 * HH], [sx, sy + 0.42 * HH], [sx - 0.23 * W, sy + 0.02 * HH]];
      p.gradFill(sp, col, mul(col, SH_CLOTH), light);
      p.clip(sp, () => { const c2 = o.pattern ?? "#f1efe6"; p.band([[sx, sy - 0.4 * HH], [sx, sy + 0.45 * HH]], c2, 0.08 * W, 0); p.band([[sx - 0.3 * W, sy - 0.12 * HH], [sx + 0.3 * W, sy - 0.12 * HH]], c2, 0.07 * HH, 0); });
      p.poly(sp, null, ow);
    }
  }
  // in front of the body: hands holding props''')

rep('hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);\n  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";\n  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");',
    'hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);\n  const brim = !!o.hat && !["hair", "bonnet", "cap", "crown", "tiara", "conical", "straw"].includes(o.hat);\n  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", { beard: o.beard, beardStyle: o.beardStyle, brows: o.brows });')

# ---------- funciones de ropa ----------
funcs = r'''
// ---------------- ropa de época ----------------
/** adornos de túnica larga (china / kimono) y vestidos (dama, princesa, reina), dibujados sobre falda + hombros */
const longDress = (p: Pen, o: Outfit, dp: P2[], sp: P2[], tcx: number, chin: number, sole: number, W: number, HH: number, u: number, facing: number) => {
  const trim = o.trim ?? shade(o.dress!, 0.7), all = [...dp];
  const waist = chin + (o.dressStyle === "lady" ? 0.32 : 0.52) * HH;
  if (o.style === "robe" || o.style === "kimono") {
    // cuello cruzado (lado derecho sobre el izquierdo)
    const cl = (pts: P2[]) => { p.stroke(pts, 9 * u, INK); p.stroke(pts, 6.5 * u, trim); };
    cl([[tcx + 0.13 * W, chin - 0.02 * HH], [tcx - 0.02 * W, waist]]);
    cl([[tcx - 0.13 * W, chin - 0.02 * HH], [tcx + 0.12 * W, waist]]);
    if (o.pattern) p.clip(all, () => { for (let y = waist + 0.15 * HH; y < sole; y += 0.2 * HH) for (let x = -0.6; x <= 0.6; x += 0.2) {
      const xx = tcx + (x + ((Math.round(y / (0.2 * HH)) % 2) * 0.1)) * W; p.ell(xx, y, 3.4 * u, 3.4 * u, o.pattern!, 0); p.ell(xx, y, 1.4 * u, 1.4 * u, "#fff3b0", 0); } });
    const ob = o.style === "kimono" ? 0.17 : 0.09;
    p.clip(all, () => { p.band([[tcx - W, waist], [tcx + W, waist]], o.sash ?? trim, ob * HH, 1.8 * u); p.band([[tcx - W, sole - 0.4 * HH], [tcx + W, sole - 0.4 * HH]], trim, 0.07 * HH, 0); });
    p.clip(sp, () => p.band([[tcx - W, waist], [tcx + W, waist]], o.sash ?? trim, ob * HH, 1.8 * u));
    if (o.style === "kimono") p.poly([[tcx + 0.06 * W * (facing || 1), waist - 0.04 * HH], [tcx + 0.2 * W * (facing || 1), waist + 0.02 * HH], [tcx + 0.06 * W * (facing || 1), waist + 0.08 * HH]], o.sash ?? trim, 1.6 * u);
    else p.stroke([[tcx, waist], [tcx + 2 * u, waist + 0.35 * HH]], 3 * u, o.sash ?? trim);
    return;
  }
  if (!o.dressStyle) return;
  if (o.dressStyle === "lady") { // dama del 1800: cinta bajo el busto con lazo y encaje en el ruedo
    p.clip(all, () => p.band([[tcx - W, waist], [tcx + W, waist]], trim, 0.06 * HH, 1.4 * u));
    p.clip(sp, () => p.band([[tcx - W, waist], [tcx + W, waist]], trim, 0.06 * HH, 1.4 * u));
    for (const sd of [-1, 1]) p.ell(tcx + sd * 9 * u, waist, 8 * u, 5 * u, trim, 1.6 * u);
    p.ell(tcx, waist, 3.5 * u, 3.5 * u, shade(trim, 0.8), 1.4 * u);
    const hem = sole - 0.36 * HH;
    for (let i = -6; i <= 6; i++) p.arc(tcx + i * 0.075 * W, hem - 1.5 * u, 3.8 * u, 3.4 * u, 0, 180, 2 * u, "#ffffff");
    for (const sd of [-1, 1]) { const [px, py] = sp[0]; void px; void py; p.ell(tcx + sd * 0.36 * W, chin + 0.08 * HH, 0.1 * W, 0.07 * HH, o.jacket, 1.8 * u); }
  } else if (o.dressStyle === "princess") { // princesa medieval: escote cuadrado con borde y cinturón dorado a la cadera
    p.poly([[tcx - 0.14 * W, chin + 0.02 * HH], [tcx + 0.14 * W, chin + 0.02 * HH], [tcx + 0.14 * W, chin + 0.12 * HH], [tcx - 0.14 * W, chin + 0.12 * HH]], o.skin ?? SKIN, 0);
    p.stroke([[tcx - 0.16 * W, chin + 0.02 * HH], [tcx - 0.16 * W, chin + 0.13 * HH], [tcx + 0.16 * W, chin + 0.13 * HH], [tcx + 0.16 * W, chin + 0.02 * HH]], 3.4 * u, trim);
    const gy = chin + 0.6 * HH;
    p.stroke([[tcx - 0.34 * W, gy - 0.06 * HH], [tcx, gy + 0.04 * HH], [tcx + 0.34 * W, gy - 0.06 * HH]], 4 * u, "#e8c45a");
    p.stroke([[tcx, gy + 0.04 * HH], [tcx + u, gy + 0.36 * HH]], 3 * u, "#e8c45a");
    p.clip(all, () => p.band([[tcx - W, sole - 0.41 * HH], [tcx + W, sole - 0.41 * HH]], trim, 0.06 * HH, 0));
  } else { // reina: panel bordado al centro y ruedo dorado
    p.clip(all, () => {
      p.band([[tcx, chin + 0.3 * HH], [tcx, sole]], trim, 0.22 * W, 1.6 * u);
      for (let y = chin + 0.45 * HH; y < sole - 0.4 * HH; y += 0.16 * HH) p.ell(tcx, y, 4 * u, 4 * u, "#e8c45a", 1.2 * u);
      p.band([[tcx - W, sole - 0.4 * HH], [tcx + W, sole - 0.4 * HH]], "#e8c45a", 0.07 * HH, 1.4 * u);
    });
    p.clip(sp, () => p.band([[tcx - W, chin + 0.02 * HH], [tcx + W, chin + 0.02 * HH]], "#e8c45a", 0.04 * HH, 0));
  }
};

/** detalles dentro del torso (ya recortados a su forma) */
const torsoStyle = (p: Pen, o: Outfit, tcx: number, chin: number, tb: number, Ta: number, W: number, HH: number, u: number, facing: number) => {
  const trim = o.trim ?? shade(o.jacket, 0.7), f = facing;
  switch (o.style) {
    case "samurai": // armadura de láminas con cordones
      for (let i = 0; i < 6; i++) {
        const y = chin + 0.12 * HH + i * 0.17 * HH;
        p.band([[tcx - 1.4 * Ta, y], [tcx + 1.4 * Ta, y]], shade(o.jacket, i % 2 ? 0.86 : 1), 0.15 * HH, 1.4 * u);
        for (let k = -4; k <= 4; k++) p.stroke([[tcx + k * 0.1 * W, y - 0.05 * HH], [tcx + k * 0.1 * W, y + 0.05 * HH]], 1.4 * u, trim);
      }
      break;
    case "roman": // coraza con músculos marcados
      for (const sd of [-1, 1]) p.arc(tcx + sd * 0.16 * W + f * 3 * u, chin + 0.3 * HH, 0.15 * W, 0.08 * HH, 10, 170, 2 * u, shade(o.jacket, 0.65));
      p.stroke([[tcx + f * 3 * u, chin + 0.38 * HH], [tcx + f * 3 * u, tb - 0.15 * HH]], 1.8 * u, shade(o.jacket, 0.65));
      for (let k = 0; k < 2; k++) p.stroke([[tcx - 0.1 * W, chin + (0.55 + 0.15 * k) * HH], [tcx + 0.1 * W, chin + (0.55 + 0.15 * k) * HH]], 1.6 * u, shade(o.jacket, 0.7));
      p.band([[tcx - 1.4 * Ta, tb - 0.12 * HH], [tcx + 1.4 * Ta, tb - 0.12 * HH]], "#8a5a34", 0.07 * HH, 1.2 * u);
      break;
    case "knight": // cota de malla + sobreveste con cruz
      for (let y = chin; y < tb; y += 0.035 * HH) for (let x = -1.2; x <= 1.2; x += 0.05)
        p.arc(tcx + x * Ta + ((Math.round(y / (0.035 * HH)) % 2) * 0.025 * Ta), y, 0.022 * Ta * 2, 0.012 * HH, 0, 180, 0.9 * u, "#6f767e");
      p.band([[tcx + f * 2 * u, chin - 0.05 * HH], [tcx + f * 2 * u, tb + 0.1 * HH]], trim, 0.5 * W, 1.8 * u);
      if (o.pattern) { p.band([[tcx + f * 2 * u, chin + 0.12 * HH], [tcx + f * 2 * u, tb - 0.1 * HH]], o.pattern, 0.07 * W, 0); p.band([[tcx - 0.18 * W, chin + 0.38 * HH], [tcx + 0.18 * W, chin + 0.38 * HH]], o.pattern, 0.07 * HH, 0); }
      p.band([[tcx - 1.4 * Ta, tb - 0.2 * HH], [tcx + 1.4 * Ta, tb - 0.2 * HH]], "#5a3b2a", 0.05 * HH, 1 * u);
      break;
    case "peasant": // camisa con cordón, cuerda de cinturón y parche
      p.poly([[tcx - 0.08 * W, chin - 0.02 * HH], [tcx + 0.08 * W, chin - 0.02 * HH], [tcx, chin + 0.22 * HH]], o.skin ?? SKIN, 1.6 * u);
      for (let k = 0; k < 3; k++) p.stroke([[tcx - 0.05 * W, chin + (0.04 + 0.06 * k) * HH], [tcx + 0.05 * W, chin + (0.07 + 0.06 * k) * HH]], 1.3 * u, "#8a6a40");
      p.poly([[tcx + 0.12 * W, tb - 0.55 * HH], [tcx + 0.3 * W, tb - 0.57 * HH], [tcx + 0.31 * W, tb - 0.4 * HH], [tcx + 0.13 * W, tb - 0.38 * HH]], o.trim ?? shade(o.jacket, 1.25), 1.4 * u);
      p.band([[tcx - 1.4 * Ta, tb - 0.24 * HH], [tcx + 1.4 * Ta, tb - 0.24 * HH]], "#c8a46a", 0.045 * HH, 1.2 * u);
      break;
    case "frock": case "noble": { // levita (1800) o casaca bordada (1700)
      const vw = o.style === "noble" ? 0.2 : 0.17;
      p.band([[tcx + f * 2 * u, chin - 0.05 * HH], [tcx + f * 2 * u, tb]], o.vest ?? "#e9d8a6", vw * W * 2, 1.4 * u);
      for (let i = 0; i < 4; i++) p.dot(tcx + f * 2 * u, chin + 0.3 * HH + i * 0.15 * HH, 2.4 * u, o.buttons ?? "#e8c45a");
      if (o.style === "frock") for (const sd of [-1, 1]) // solapas
        p.poly([[tcx + sd * 0.17 * W, chin - 0.02 * HH], [tcx + sd * 0.36 * W, chin + 0.05 * HH], [tcx + sd * 0.18 * W, chin + 0.45 * HH]], shade(o.jacket, 0.82), 1.6 * u);
      else for (const sd of [-1, 1]) {
        p.band([[tcx + sd * 0.21 * W, chin], [tcx + sd * 0.23 * W, tb]], trim, 0.035 * W, 0);
        for (let i = 0; i < 4; i++) p.stroke([[tcx + sd * 0.25 * W, chin + (0.25 + i * 0.18) * HH], [tcx + sd * 0.33 * W, chin + (0.25 + i * 0.18) * HH]], 2.4 * u, trim);
      }
      // camisa y corbatín / encaje
      p.poly([[tcx - 0.1 * W, chin - 0.03 * HH], [tcx + 0.1 * W, chin - 0.03 * HH], [tcx, chin + 0.2 * HH]], "#ffffff", 1.4 * u);
      break;
    }
    default: break;
  }
};

/** piezas que sobresalen del torso: faldones, hombreras, falda de tiras */
const torsoOver = (p: Pen, o: Outfit, tcx: number, chin: number, tb: number, Ta: number, W: number, HH: number, u: number, light: number, ow: number) => {
  const trim = o.trim ?? shade(o.jacket, 0.7);
  const panel = (pts: P2[], col: string) => { p.gradFill(pts, col, mul(col, SH_CLOTH), light); p.poly(pts, null, ow * 0.8); };
  switch (o.style) {
    case "samurai":
      for (const k of [-1, 0, 1]) { const x = tcx + k * 0.22 * W, pts: P2[] = [[x - 0.12 * W, tb - 0.06 * HH], [x + 0.12 * W, tb - 0.06 * HH], [x + 0.13 * W + k * 3 * u, tb + 0.42 * HH], [x - 0.13 * W + k * 3 * u, tb + 0.42 * HH]];
        panel(pts, o.jacket); p.clip(pts, () => { for (let j = 1; j < 4; j++) p.stroke([[x - 0.2 * W, tb + (j * 0.11 - 0.06) * HH], [x + 0.2 * W, tb + (j * 0.11 - 0.06) * HH]], 1.6 * u, trim); }); }
      for (const sd of [-1, 1]) { const x = tcx + sd * 0.48 * W, pts: P2[] = [[x - 0.13 * W, chin + 0.02 * HH], [x + 0.13 * W, chin + 0.02 * HH], [x + 0.15 * W + sd * 4 * u, chin + 0.42 * HH], [x - 0.11 * W + sd * 4 * u, chin + 0.42 * HH]];
        panel(pts, o.jacket); p.clip(pts, () => { for (let j = 1; j < 4; j++) p.stroke([[x - 0.3 * W, chin + j * 0.1 * HH], [x + 0.3 * W, chin + j * 0.1 * HH]], 1.6 * u, trim); }); }
      break;
    case "roman": {
      const sk: P2[] = [[tcx - 0.36 * W, tb - 0.08 * HH], [tcx + 0.36 * W, tb - 0.08 * HH], [tcx + 0.42 * W, tb + 0.34 * HH], [tcx - 0.42 * W, tb + 0.34 * HH]];
      panel(sk, trim);
      for (let k = -3; k <= 3; k++) { const x = tcx + k * 0.105 * W; const st: P2[] = [[x - 0.045 * W, tb - 0.06 * HH], [x + 0.045 * W, tb - 0.06 * HH], [x + 0.05 * W + k * u, tb + 0.24 * HH], [x - 0.04 * W + k * u, tb + 0.24 * HH]];
        p.poly(st, "#8a5a34", 1.6 * u); p.stroke([[x - 0.035 * W + k * u, tb + 0.22 * HH], [x + 0.04 * W + k * u, tb + 0.22 * HH]], 2.6 * u, "#e8c45a"); }
      break;
    }
    case "knight": {
      for (const sd of [-1, 1]) panel([[tcx + sd * 0.02 * W, tb - 0.1 * HH], [tcx + sd * 0.36 * W, tb - 0.1 * HH], [tcx + sd * 0.42 * W, tb + 0.45 * HH], [tcx + sd * 0.05 * W, tb + 0.45 * HH]], trim);
      break;
    }
    case "peasant":
      panel([[tcx - 0.36 * W, tb - 0.08 * HH], [tcx + 0.36 * W, tb - 0.08 * HH], [tcx + 0.4 * W, tb + 0.18 * HH], [tcx - 0.4 * W, tb + 0.18 * HH]], o.jacket);
      p.stroke([[tcx + 0.1 * W, tb - 0.24 * HH], [tcx + 0.13 * W, tb + 0.05 * HH]], 1.8 * u, "#c8a46a");
      break;
    case "frock":
      for (const sd of [-1, 1]) panel([[tcx + sd * 0.12 * W, tb - 0.12 * HH], [tcx + sd * 0.38 * W, tb - 0.12 * HH], [tcx + sd * 0.42 * W, tb + 0.55 * HH], [tcx + sd * 0.2 * W, tb + 0.55 * HH]], o.jacket);
      for (const sd of [-1, 1]) p.ell(tcx + sd * 6 * u, chin + 0.03 * HH, 7 * u, 4.5 * u, "#ffffff", 1.6 * u); // corbatín
      break;
    case "noble":
      for (const sd of [-1, 1]) { const pts: P2[] = [[tcx + sd * 0.15 * W, tb - 0.12 * HH], [tcx + sd * 0.4 * W, tb - 0.12 * HH], [tcx + sd * 0.5 * W, tb + 0.5 * HH], [tcx + sd * 0.17 * W, tb + 0.5 * HH]];
        panel(pts, o.jacket); p.clip(pts, () => { p.band([[tcx + sd * 0.17 * W, tb - 0.2 * HH], [tcx + sd * 0.19 * W, tb + 0.6 * HH]], trim, 0.06 * W, 0); p.band([[tcx - W, tb + 0.47 * HH], [tcx + W, tb + 0.47 * HH]], trim, 0.05 * HH, 0);
          p.stroke([[tcx + sd * 0.26 * W, tb + 0.12 * HH], [tcx + sd * 0.4 * W, tb + 0.12 * HH]], 3 * u, trim); }); }
      for (let k = 0; k < 3; k++) { const y = chin + (0.01 + 0.06 * k) * HH, w = (0.09 - 0.015 * k) * W; // encaje del cuello
        const pts: P2[] = []; for (let i = 0; i <= 8; i++) pts.push([tcx - w + (2 * w * i) / 8, y + (i % 2 ? 3 : 0) * u]); pts.push([tcx + w * 0.7, y + 0.06 * HH], [tcx - w * 0.7, y + 0.06 * HH]);
        p.poly(pts, "#ffffff", 1.4 * u); }
      break;
    default: break;
  }
};
'''
rep('// ---------------- bodies ----------------', funcs + '\n// ---------------- bodies ----------------')

# ---------- trajes listos para usar ----------
rep('export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];', '''export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];
/** Ropa de época lista. Se combinan con {...TRAJE, skin, expr...}; colores cambiables. */
export const EPOCA: Record<string, Outfit> = {
  chino: { jacket: "#2f6f8f", dress: "#2f6f8f", pants: "#2a2a33", boots: INK, style: "robe", trim: "#e8c45a", sash: "#c8322e", sleeve: 1.9, hat: "futou", beard: "#2a2428", beardStyle: "long", moustache: "#2a2428" },
  china: { jacket: "#d24f6a", dress: "#d24f6a", pants: "#2a2a33", boots: INK, style: "robe", trim: "#f0c94f", sash: "#3a6fb0", sleeve: 1.9, hat: "hair", hair: "#1f1b24", hairStyle: "bun" },
  kimono: { jacket: "#4b6fb0", dress: "#4b6fb0", pants: "#2a2a33", boots: "#f1efe6", style: "kimono", trim: "#f1efe6", sash: "#e8c45a", pattern: "#f2a7c0", sleeve: 2.1, hat: "hair", hair: "#1f1b24", hairStyle: "bun" },
  samurai: { jacket: "#8e2a2a", pants: "#2a2a33", boots: INK, style: "samurai", trim: "#f0c94f", hat: "kabuto", sword: true, moustache: "#1f1b24", brows: "#1f1b24" },
  rey: { jacket: "#3a5ab0", pants: "#2c2f3a", boots: "#5a3b2a", hat: "crown", hair: "#8a5a34", cape: "#b3263a", ermine: true, beard: "#8a5a34", moustache: "#8a5a34", build: "stout", buttons: "#e8c45a" },
  reina: { jacket: "#7a2a7a", dress: "#7a2a7a", pants: "#2c2f3a", boots: "#5a3b2a", dressStyle: "queen", trim: "#b74fb7", hat: "crown", hair: "#c98a4a", hairStyle: "long", cape: "#b3263a", ermine: true },
  romano: { jacket: "#c9a24a", pants: "#7a4b2a", boots: "#7a4b2a", style: "roman", trim: "#c8322e", hat: "galea", cape: "#c8322e", spear: true, shield: "roman" },
  medieval: { jacket: "#aeb5bd", pants: "#6f767e", boots: "#4a3426", style: "knight", trim: "#2f4a86", pattern: "#f1efe6", hat: "helm", sword: true, shield: "knight" },
  dama1800: { jacket: "#8fb4d9", dress: "#8fb4d9", pants: "#2c2f3a", boots: "#5a3b2a", dressStyle: "lady", trim: "#e8f0fa", hat: "hair", hair: "#6b4a2b", hairStyle: "bun" },
  princesa: { jacket: "#5aa36b", dress: "#5aa36b", pants: "#2c2f3a", boots: "#5a3b2a", dressStyle: "princess", trim: "#f0c94f", sleeve: 1.6, hat: "tiara", hair: "#e3b55a", hairStyle: "long" },
  campesino: { jacket: "#a0784a", pants: "#6b5a3a", boots: "#4a3426", style: "peasant", hat: "straw", trim: "#c49a63", beard: "#5a3b2a", beardStyle: "full" },
  campesina: { jacket: "#c46a4a", dress: "#8a6a40", pants: "#2c2f3a", boots: "#4a3426", hat: "bonnet" },
  caballero1800: { jacket: "#2c3550", pants: "#c9b48a", boots: INK, style: "frock", vest: "#b8963a", hat: "tophat", moustache: "#4a3020" },
  noble1700: { jacket: "#3a7a8a", pants: "#f1efe6", boots: INK, style: "noble", trim: "#f0c94f", vest: "#f2e3b5", cuff: "#f2e3b5", hat: "hair", hair: "#f4f1ea", hairStyle: "wig" },
};''')

open(p, 'w').write(s)
print('ok')
