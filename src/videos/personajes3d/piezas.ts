// Fase 3 de personajes 3D de verdad: sistema de piezas reutilizables.
// Cuerpos (hombre, mujer, niño, niña) + ropa de época por capas + peinados, barbas y sombreros.
// Los personajes salen con los mismos huesos que Byron 3D, así que se mueven con poseByron3D y giro (fase 2).
import * as THREE from "three";
import { part, M, S, Cy, Bx, INK, faceTex, drawFace3D, Cara3D, Objeto3D } from "./byron3d";
import { texSello, panueloSello, ROJO, CaraSello } from "./sello3d";
export { poseByron3D as posePersona3D, giro } from "./byron3d";

export type Cuerpo = "hombre" | "mujer" | "nino" | "nina";
export type Ropa = "toga" | "chaqueta1800" | "tunica" | "vestido" | "armadura" | "campesino";
export type Peinado = "byron" | "corto" | "lados" | "rizado" | "mono" | "largo" | "trenzas";
export type Barba = null | "bigote" | "chivo" | "completa" | "larga";
export type Sombrero = null | "birrete" | "copa" | "bicornio" | "paja" | "yelmo" | "corona" | "cofia" | "panuelo";
export type Persona3D = {
  cuerpo: Cuerpo;
  /** capas de ropa: la primera es la de abajo (p. ej. ["chaqueta1800", "toga"]) */
  ropa: Ropa | Ropa[];
  peinado?: Peinado; barba?: Barba; sombrero?: Sombrero;
  piel?: string; pelo?: string; barbaColor?: string;
  color?: string;    // color principal de la ropa
  color2?: string;   // chaleco, corpiño, segundo color
  pantalon?: string; zapatos?: string;
  detalle?: string;  // ribetes, fajín, penacho
  toga?: string;     // color de la toga cuando va encima
  sombreroColor?: string;
  cara?: Cara3D;
  /** diseño nuevo (solo videos nuevos): grueso, cejas arqueadas, sin nariz, bigote delgado, detalles rojos */
  sello?: boolean;
};
const SELLO_CARA: Record<Cara3D, CaraSello> = { sly: "picaro", neutral: "normal", grin: "contento", shock: "sorprendido", angry: "enojado", scared: "asustado", stern: "serio" };
/** acepta las caras de antes y las nuevas (risa, nervioso...) */
const caraSello = (c: string): CaraSello => (SELLO_CARA as Record<string, CaraSello>)[c] ?? (c as CaraSello);
export const PIELES = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067", "#8d5a3b"];

type V = [number, number, number];
type B = { hip: number; th: number; sh: number; legR: number; hipX: number; shX: number; top: number; r1: number; waist: number; chest: number; ua: number; fa: number; armR: number; headY: number; HS: V; hand: number; foot: V; chica: boolean };
const CUERPOS: Record<Cuerpo, B> = {
  hombre: { hip: 0.78, th: 0.36, sh: 0.36, legR: 0.078, hipX: 0.12, shX: 0.265, top: 1.41, r1: 0.27, waist: 0.265, chest: 0.245, ua: 0.27, fa: 0.24, armR: 0.06, headY: 1.78, HS: [0.44, 0.42, 0.4], hand: 0.055, foot: [0.095, 0.065, 0.15], chica: false },
  mujer: { hip: 0.76, th: 0.35, sh: 0.35, legR: 0.066, hipX: 0.1, shX: 0.225, top: 1.36, r1: 0.25, waist: 0.19, chest: 0.215, ua: 0.26, fa: 0.23, armR: 0.05, headY: 1.72, HS: [0.43, 0.41, 0.39], hand: 0.047, foot: [0.075, 0.055, 0.13], chica: true },
  nino: { hip: 0.5, th: 0.23, sh: 0.23, legR: 0.062, hipX: 0.085, shX: 0.2, top: 0.98, r1: 0.2, waist: 0.19, chest: 0.19, ua: 0.19, fa: 0.17, armR: 0.05, headY: 1.33, HS: [0.4, 0.385, 0.37], hand: 0.045, foot: [0.07, 0.05, 0.11], chica: false },
  nina: { hip: 0.5, th: 0.23, sh: 0.23, legR: 0.058, hipX: 0.08, shX: 0.19, top: 0.98, r1: 0.19, waist: 0.165, chest: 0.175, ua: 0.19, fa: 0.17, armR: 0.046, headY: 1.33, HS: [0.4, 0.385, 0.37], hand: 0.042, foot: [0.066, 0.048, 0.105], chica: true },
};

// ---------- ayudas ----------
const Tubo = new THREE.CylinderGeometry(1, 1, 1, 36, 1, true);
const tramo = (g: THREE.Object3D, col: string, rad: number, y0: number, y1: number) => {
  for (const [rr, mat] of [[rad, M(col)], [rad + 0.013, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })]] as const) { const m = new THREE.Mesh(Tubo, mat); m.position.y = (y0 + y1) / 2; m.scale.set(rr, Math.abs(y0 - y1), rr); g.add(m); }
};
const DS = (col: string) => { const m = M(col); m.side = THREE.DoubleSide; return m; };
const INKM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
/** contorno de tinta empujando la malla por sus normales (para tornos y piezas grandes que no son de tamaño 1) */
const hull = (g: THREE.Object3D, geo: THREE.BufferGeometry, t: number, m: THREE.Mesh) => {
  const h = geo.clone(); const p = h.attributes.position, n = h.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  const o = new THREE.Mesh(h, INKM); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); g.add(o);
};
/** torno (puntos de abajo hacia arriba: [radio, y]); z se aplana de zTop arriba a zBot abajo; phi 0 = frente */
const lathe = (pts: [number, number][], zTop: number, zBot: number, phiStart = 0, phiLen = Math.PI * 2, seg = 48) => {
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLen);
  const ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = (p.getY(i) - y0) / (y1 - y0 || 1); p.setX(i, p.getX(i) * (zTop < 1 && zBot < 1 ? 1 : 1)); p.setZ(i, p.getZ(i) * (zBot + (zTop - zBot) * k)); }
  geo.computeVertexNormals(); return geo;
};
const addLathe = (g: THREE.Object3D, pts: [number, number][], col: string, zTop = 0.78, zBot = 0.78, open = 0, ink = 0.012, pos: V = [0, 0, 0]) => {
  const geo = open ? lathe(pts, zTop, zBot, open / 2, Math.PI * 2 - open) : lathe(pts, zTop, zBot);
  const m = new THREE.Mesh(geo, open ? DS(col) : M(col)); m.position.set(...pos); g.add(m);
  if (ink && !open) hull(g, geo, ink, m);
  if (open) { // canto del borde abierto (para que se lea la abertura sin contorno)
    for (const s of [-1, 1]) {
      const ph = s * open / 2, ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const vs = pts.filter(([r]) => r > 0.001).map(([r, y]) => { const k = (y - y0) / (y1 - y0 || 1), zs = zBot + (zTop - zBot) * k; return new THREE.Vector3(r * Math.sin(ph), y, r * Math.cos(ph) * zs).add(new THREE.Vector3(...pos)); });
      if (vs.length > 1) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vs), 24, 0.011, 6), M(INK)));
    }
  }
  return m;
};
const ring = (g: THREE.Object3D, r: number, tube: number, col: string, p: V, zs = 0.78, ink = 0.008) => {
  const geo = new THREE.TorusGeometry(r, tube, 10, 48); const m = new THREE.Mesh(geo, M(col)); m.position.set(...p); m.rotation.x = Math.PI / 2; m.scale.set(1, zs, 1); g.add(m);
  if (ink) hull(g, geo, ink, m); return m;
};
const shade = (c: string, k: number) => { const x = new THREE.Color(c); x.multiplyScalar(k); return "#" + x.getHexString(); };

// ---------- caras (las de Byron; las chicas llevan pestañas) ----------
const faceCacheP = new Map<string, THREE.CanvasTexture>();
const faceTexP = (cara: Cara3D, blink: boolean, chica: boolean) => {
  if (!chica) return faceTex(cara, blink);
  const key = cara + (blink ? "|b" : "") + "|chica";
  let t = faceCacheP.get(key);
  if (!t) {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
    const g = c.getContext("2d")!; g.scale(2, 2); drawFace3D(g, cara, blink);
    const cx = 256, ey = 238, dx = 50, r = cara === "shock" ? 17 : cara === "scared" ? 15 : cara === "grin" ? 13 : 11;
    g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 5;
    for (const s of [-1, 1]) {
      const x = cx + s * dx, y = cara === "grin" ? ey - 4 : ey;
      const L = blink ? [[x + s * 13, y + 3, x + s * 22, y - 3]] : [[x + s * r * 0.7, y - r * 0.85, x + s * (r * 0.7 + 9), y - r * 0.85 - 10], [x + s * r * 0.98, y - r * 0.25, x + s * (r + 11), y - r * 0.25 - 6]];
      for (const [a, b, c2, d] of L) { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); }
    }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCacheP.set(key, t);
  }
  return t;
};

// ---------- base de cada ropa (colores del cuerpo, brazos y piernas) ----------
type Base = { torso: string; manga: string; antebrazo?: string; puno: string | null; pierna: string | null; bota: string; botaAlta?: boolean; mano?: string };
const BASES: Record<Ropa, (o: Persona3D, b: B) => Base> = {
  toga: (o) => ({ torso: o.color ?? "#2a2a30", manga: o.color ?? "#2a2a30", puno: "#f1efe6", pierna: o.pantalon ?? "#2a2a30", bota: o.zapatos ?? "#1d1b22" }),
  chaqueta1800: (o) => ({ torso: o.color ?? "#232838", manga: o.color ?? "#232838", puno: "#f1efe6", pierna: o.pantalon ?? "#e6dcc4", bota: o.zapatos ?? "#1d1b22", botaAlta: true }),
  tunica: (o) => ({ torso: o.color ?? "#3f6a3a", manga: o.color ?? "#3f6a3a", puno: o.detalle ?? "#e8c45a", pierna: o.pantalon ?? "#6b5a3a", bota: o.zapatos ?? "#5a3b2a", botaAlta: true }),
  vestido: (o) => ({ torso: o.color ?? "#8fb4d9", manga: o.color ?? "#8fb4d9", puno: "#f4f1ea", pierna: null, bota: o.zapatos ?? "#5a3b2a" }),
  armadura: (o) => ({ torso: o.color ?? "#b4bcc5", manga: o.color ?? "#b4bcc5", puno: "#7d858e", pierna: o.pantalon ?? "#8a929b", bota: o.zapatos ?? "#7d858e", botaAlta: true, mano: "#8a929b" }),
  campesino: (o, b) => b.chica
    ? { torso: "#f1ead8", manga: "#f1ead8", puno: null, pierna: null, bota: o.zapatos ?? "#4a3426" }
    : { torso: "#e9dfc6", manga: "#e9dfc6", antebrazo: o.piel ?? PIELES[1], puno: null, pierna: o.pantalon ?? "#6b5a3a", bota: o.zapatos ?? "#4a3426" },
};

type Ctx = { b: B; o: Persona3D; up: THREE.Group; arms: THREE.Group[]; elbows: THREE.Group[]; knees: THREE.Group[]; legs: THREE.Group[]; tails: THREE.Group[]; skirts: THREE.Group[]; capas: Ropa[];
  paso?: number; Y: (f: number) => number; R: (f: number) => number; zf: (f: number) => number; k: number; kv: number; skin: string };

const skirtGroup = (c: Ctx, y: number, amp = 1) => { const K = new THREE.Group(); K.position.set(0, y, 0); K.userData.amp = amp; c.up.add(K); c.skirts.push(K); return K; };

// ---------- extras de cada ropa ----------
const EXTRAS: Record<Ropa, (c: Ctx) => void> = {
  // toga académica negra, abierta adelante, con mangas anchas que cuelgan
  toga: (c) => {
    const { b, Y, R } = c, col = c.o.toga ?? (c.capas[0] === "toga" ? "#17161c" : "#17161c"), solo = c.capas[0] === "toga";
    const d = 0.035;
    addLathe(c.up, [[b.r1 + d, Y(-0.1)], [b.r1 + d + 0.005, Y(0.16)], [R(0.43) + d + 0.005, Y(0.43)], [R(0.67) + d + 0.01, Y(0.67)], [R(0.86) + d + 0.012, Y(0.86)], [R(0.95) + d, Y(0.95)], [0.13 * c.k, Y(1.0)]], col, 0.8, 0.8, 0.85);
    const yTop = Y(-0.1), yBot = b.hip - b.th - b.sh * 0.5 - yTop;
    const K = skirtGroup(c, yTop, 1);
    addLathe(K, [[b.r1 + 0.14, yBot], [b.r1 + 0.08, yBot * 0.5], [b.r1 + d, 0]], col, 0.8, 0.95, 1.05);
    for (const A of c.arms) {
      const L = b.ua + 0.1, w = c.o.sello ? 0.062 : 0.1, geo = new THREE.CylinderGeometry(b.armR + (c.o.sello ? 0.014 : 0.022), b.armR + w, L, 28, 1, true);
      const m = new THREE.Mesh(geo, DS(col)); m.position.set(0, -L / 2 + 0.03, -0.01); A.add(m);
      ring(A, b.armR + w, 0.008, INK, [0, -L + 0.03, -0.01], 1, 0);
    }
    if (solo) for (const s of [-1, 1]) part(c.up, Bx, "#f4f1ea", [s * 0.022 * c.k, Y(0.9), c.zf(0.9) + 0.03], [0.035 * c.k, 0.1 * c.kv, 0.01], [-0.2, 0, s * 0.08], 0.015);
  },
  // chaqueta de 1800 (la de Byron): chaleco con botones, solapas, cuello alto, corbatín y colas
  chaqueta1800: (c) => {
    const { Y, zf, k, kv, o } = c, coat = c.o.color ?? "#232838", hi = shade(coat, 1.22), white = "#f1efe6", vest = o.color2 ?? white;
    part(c.up, S, vest, [0, Y(0.413), zf(0.413) - 0.082], [0.13 * k, 0.27 * kv, 0.095], [0, 0, 0], 0.02);
    for (const f of [0.222, 0.381, 0.54]) part(c.up, S, o.sello ? ROJO : o.detalle ?? "#e8c45a", [0, Y(f), zf(f) + 0.014], [0.019, 0.019, 0.012], [0, 0, 0], 0);
    for (const s of [-1, 1]) part(c.up, Bx, hi, [s * 0.14 * k, Y(0.667), zf(0.667) - 0.013], [0.05 * k, 0.24 * kv, 0.018], [-0.25, s * 0.35, s * 0.32], 0.02);
    for (const s of [-1, 1]) { const T = new THREE.Group(); T.position.set(s * 0.1 * k, Y(0), -(c.R(0) * 0.78 - 0.06)); T.rotation.set(0.07, s * 0.15, s * 0.04); c.up.add(T); c.tails.push(T);
      part(T, Bx, coat, [0, -0.23 * kv, 0], [0.2 * k, 0.46 * kv, 0.06], [0, 0, 0], 0.03); }
    part(c.up, new THREE.CylinderGeometry(0.15, 0.19, 0.13, 28, 1, true), coat, [0, Y(0.968), -0.01], [k, kv, 0.85 * k], [0, 0, 0], 0);
    if (o.sello) { // la chaqueta tapa la cola por detrás
      const geo = lathe([[c.b.r1 * 0.8, Y(-0.13)], [c.b.r1 * 0.97 + 0.016, Y(-0.05)], [c.b.r1 + 0.018, Y(0.13)]], 0.8, 0.8, Math.PI * 0.56, Math.PI * 0.88);
      c.up.add(new THREE.Mesh(geo, DS(coat))); }
    if (o.sello) return; // en el diseño nuevo va el pañuelo rojo en vez del corbatín
    for (const s of [-1, 1]) part(c.up, new THREE.ConeGeometry(1, 1, 12), "#ffffff", [s * 0.07 * k, Y(1.016), zf(0.97) + 0.036], [0.04 * k, 0.1 * kv, 0.02], [0.3, 0, s * 0.5], 0.015);
    part(c.up, S, "#ffffff", [0, Y(0.905), zf(0.905) + 0.04], [0.035 * k, 0.035 * k, 0.03], [0, 0, 0], 0.015);
    for (const s of [-1, 1]) part(c.up, S, "#ffffff", [s * 0.065 * k, Y(0.905), zf(0.905) + 0.035], [0.06 * k, 0.04 * k, 0.03], [0, 0, s * 0.25], 0.015);
  },
  // túnica medieval/antigua: faldón hasta la rodilla, cinturón y ribetes
  tunica: (c) => {
    const { b, Y, R, o } = c, col = o.color ?? "#3f6a3a", det = o.detalle ?? "#e8c45a";
    const K = skirtGroup(c, Y(-0.02), 1), yb = -b.th * 0.78;
    addLathe(K, [[b.r1 + 0.1, yb], [b.r1 + 0.05, yb * 0.5], [b.r1 + 0.015, 0]], col, 0.8, 0.97);
    ring(K, b.r1 + 0.1, 0.02, det, [0, yb + 0.02, 0], 0.97);
    ring(c.up, R(0.2) + 0.012, 0.03, "#5a3b2a", [0, Y(0.2), 0]);
    part(c.up, Bx, "#c9a24a", [0, Y(0.2), R(0.2) * 0.78 + 0.035], [0.07, 0.06, 0.02], [0, 0, 0], 0.012);
    ring(c.up, R(0.95) + 0.01, 0.02, det, [0, Y(0.95), 0]);
  },
  // vestido de dama (talle alto, falda hasta el piso, mangas abullonadas, fajín con moño atrás)
  vestido: (c) => {
    const { b, Y, R, o } = c, col = o.color ?? "#8fb4d9", fw = 0.52, yw = Y(fw);
    c.paso = 0.7; const K = skirtGroup(c, yw, 0.35), yb = 0.045 - yw, yh = Y(0) - yw, rb = b.r1 + (b.hip < 0.6 ? 0.19 : 0.24), rh = b.r1 + 0.05;
    addLathe(K, [[rb, yb], [(rb + rh) / 2 + 0.03, (yb + yh) / 2], [rh, yh], [R(fw) + 0.012, 0]], col, 0.78, 1.0);
    ring(K, rb - 0.005, 0.022, "#f4f1ea", [0, yb + 0.03, 0], 1.0);
    const sash = o.detalle ?? "#f4f1ea";
    ring(c.up, R(fw) + 0.02, 0.03, sash, [0, yw, 0]);
    for (const s of [-1, 1]) part(c.up, S, sash, [s * 0.06 * c.k, yw, -(R(fw) * 0.78 + 0.035)], [0.07 * c.k, 0.045, 0.035], [0, 0, s * 0.3], 0.015);
    if (!o.sello) for (const A of c.arms) part(A, S, col, [0, -0.035, 0], [b.armR * 2.05, b.armR * 1.9, b.armR * 2.05], [0, 0, 0], 0.03);
    ring(c.up, R(0.92) + 0.006, 0.018, "#f4f1ea", [0, Y(0.92), 0]);
  },
  // armadura: peto, hombreras, coderas, rodilleras, faldar de láminas y gola
  armadura: (c) => {
    const { b, Y, R, zf, o, k } = c, met = o.color ?? "#b4bcc5", dk = "#7d858e", det = o.detalle ?? "#2f4a86";
    part(c.up, S, shade(met, 1.08), [0, Y(0.55), zf(0.55) - 0.09], [b.chest * 0.82, (b.top - b.hip) * 0.3, 0.12], [0, 0, 0], 0.02);
    ring(c.up, 0.14 * k, 0.04, dk, [0, Y(0.97), 0], 0.85);
    c.arms.forEach((A, i) => { const s = i ? 1 : -1, hemi = new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      part(A, hemi, met, [0, 0.02, 0], [b.armR * 2.1, b.armR * 1.6, b.armR * 2.1], [0, 0, -s * 0.35], 0.03);
      part(A, hemi, dk, [s * 0.01, -0.05, 0], [b.armR * 1.85, b.armR * 1.2, b.armR * 1.85], [0, 0, -s * 0.35], 0.025); });
    for (const E of c.elbows) part(E, S, met, [0, 0, 0.01], [b.armR * 1.3, b.armR * 1.3, b.armR * 1.3], [0, 0, 0], 0.025);
    for (const Kn of c.knees) part(Kn, S, met, [0, 0, 0.02], [b.legR * 1.4, b.legR * 1.4, b.legR * 1.3], [0, 0, 0], 0.025);
    const K = skirtGroup(c, Y(0.02), 0.6), yb = -b.th * 0.42;
    addLathe(K, [[b.r1 + 0.07, yb], [b.r1 + 0.045, yb * 0.5], [b.r1 + 0.03, 0]], met, 0.8, 0.9);
    ring(K, b.r1 + 0.07, 0.018, det, [0, yb + 0.015, 0], 0.9);
    ring(K, b.r1 + 0.05, 0.012, dk, [0, yb * 0.5, 0], 0.88, 0);
    ring(c.up, R(0.12) + 0.03, 0.03, "#5a3b2a", [0, Y(0.12), 0]);
    part(c.up, Bx, "#c9a24a", [0, Y(0.12), (R(0.12) + 0.03) * 0.78 + 0.03], [0.07, 0.065, 0.02], [0, 0, 0], 0.012);
  },
  // campesino: camisa de lino arremangada, chaleco abierto, cinturón de cuerda y parche en la rodilla
  // campesina: blusa, corpiño con cordones, falda larga y delantal
  campesino: (c) => {
    const { b, Y, R, zf, o } = c;
    if (!b.chica) {
      const vest = o.color ?? "#7a5232";
      addLathe(c.up, [[b.r1 + 0.02, Y(-0.06)], [b.r1 + 0.022, Y(0.16)], [R(0.43) + 0.022, Y(0.43)], [R(0.67) + 0.022, Y(0.67)], [R(0.86) + 0.02, Y(0.86)], [R(0.95) + 0.01, Y(0.95)]], vest, 0.8, 0.8, 1.15);
      for (const E of c.elbows) ring(E, b.armR * 1.05, 0.026, "#e9dfc6", [0, -0.01, 0], 1, 0.008);
      ring(c.up, R(0.12) + 0.025, 0.022, "#c49a63", [0, Y(0.12), 0]);
      part(c.up, S, "#c49a63", [0.07 * c.k, Y(0.08), R(0.12) * 0.78 + 0.03], [0.022, 0.06, 0.02], [0, 0, 0.2], 0.012);
      part(c.knees[0], Bx, shade(o.pantalon ?? "#6b5a3a", 1.3), [0, -0.07, b.legR * 0.92], [b.legR * 1.1, 0.09, 0.012], [0, 0, 0.12], 0.012);
      for (const s of [-1, 1]) part(c.up, new THREE.ConeGeometry(1, 1, 3), "#e9dfc6", [s * 0.06 * c.k, Y(0.93), zf(0.93) + 0.02], [0.05 * c.k, 0.09, 0.015], [0.4, 0, s * 2.6], 0.012);
    } else {
      const bod = o.color2 ?? "#5a3b2a", skirt = o.color ?? "#8a6a40";
      addLathe(c.up, [[b.r1 + 0.012, Y(-0.02)], [R(0.2) + 0.012, Y(0.2)], [R(0.43) + 0.012, Y(0.43)], [R(0.62) + 0.012, Y(0.62)]], bod, 0.8, 0.8);
      for (const f of [0.15, 0.3, 0.45]) for (const s of [-1, 1]) part(c.up, Bx, "#f1ead8", [0, Y(f), zf(f) + 0.016], [0.07 * c.k, 0.008, 0.008], [0, 0, s * 0.5], 0);
      const yw = Y(0.05), K = skirtGroup(c, yw, 0.5), yb = 0.06 - yw, rb = b.r1 + (b.hip < 0.6 ? 0.15 : 0.19); c.paso = 0.7;
      addLathe(K, [[rb, yb], [b.r1 + 0.06, yb * 0.5], [b.r1 + 0.025, 0]], skirt, 0.8, 1.0);
      const ap = lathe([[rb + 0.012, yb * 0.72], [b.r1 + 0.07, yb * 0.5 * 0.72 + 0.0], [b.r1 + 0.037, 0]], 0.8, 0.95, -0.75, 1.5);
      K.add(new THREE.Mesh(ap, DS("#efe8d8")));
      ring(c.up, b.r1 + 0.035, 0.02, "#efe8d8", [0, yw, 0], 0.8, 0.006);
      if (!o.sello) for (const A of c.arms) part(A, S, "#f1ead8", [0, -0.03, 0], [b.armR * 1.8, b.armR * 1.8, b.armR * 1.8], [0, 0, 0], 0.025);
    }
  },
};

// ---------- peinados ----------
const capGeo = new THREE.SphereGeometry(1, 96, 32, 0, Math.PI * 2, 0, Math.PI * 0.42);
const PEINADOS: Record<Peinado, (h: THREE.Group, HS: V, col: string, cubre: boolean) => void> = {
  byron: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.46 * q, 0.45 * q, 0.43 * q], [-0.25, 0, 0]);
    part(h, S, col, [0, 0.05 * q, -0.05 * q], [0.45 * q, 0.38 * q, 0.4 * q], [0, 0, 0], 0.03);
    if (!cubre) for (const [x, y, z, rz] of [[-0.2, 0.27, 0.25, 0.5], [-0.05, 0.31, 0.26, 0.25], [0.11, 0.3, 0.255, -0.1], [0.25, 0.25, 0.23, -0.45]]) part(h, S, col, [x * q, y * q, z * q], [0.12 * q, 0.065 * q, 0.075 * q], [0.4, 0, rz], 0.025);
    for (const s of [-1, 1]) part(h, S, col, [s * 0.4 * q, 0.06 * q, 0.1 * q], [0.05 * q, 0.13 * q, 0.07 * q], [0, 0, 0], 0.02); },
  corto: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.46 * q, 0.45 * q, 0.43 * q], [-0.22, 0, 0]);
    part(h, S, col, [0, 0.04 * q, -0.06 * q], [0.45 * q, 0.36 * q, 0.39 * q], [0, 0, 0], 0.03);
    if (!cubre) part(h, S, col, [-0.12 * q, 0.3 * q, 0.24 * q], [0.2 * q, 0.075 * q, 0.09 * q], [0.45, 0, 0.32], 0.025);
    if (!cubre) part(h, S, col, [0.13 * q, 0.31 * q, 0.235 * q], [0.17 * q, 0.07 * q, 0.085 * q], [0.45, 0, -0.18], 0.025);
    for (const s of [-1, 1]) part(h, S, col, [s * 0.405 * q, 0.07 * q, 0.06 * q], [0.045 * q, 0.11 * q, 0.07 * q], [0, 0, 0], 0.02); },
  lados: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, S, col, [0, 0.02 * q, -0.05 * q], [0.472 * q, 0.28 * q, 0.415 * q], [0, 0, 0], 0.03);
  },
  rizado: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.45 * q, 0.44 * q, 0.42 * q], [-0.22, 0, 0]);
    part(h, S, col, [0, 0.04 * q, -0.06 * q], [0.44 * q, 0.36 * q, 0.39 * q], [0, 0, 0], 0);
    for (let i = 0; i < 70; i++) {
      const yy = 1 - ((i + 0.5) / 70) * 1.35, r = Math.sqrt(Math.max(0, 1 - yy * yy)), a = i * 2.39996;
      const v = new THREE.Vector3(Math.cos(a) * r, yy, Math.sin(a) * r);
      if (v.y < -0.25) continue; if (cubre && v.y > 0.3) continue; if (v.z > 0.35 && v.y < 0.62) continue; if (Math.abs(v.x) > 0.8 && v.y < 0.25 && v.z > -0.2) continue;
      part(h, S, col, [v.x * 0.45 * q, v.y * 0.44 * q + 0.02 * q, v.z * 0.42 * q - 0.02 * q], [0.085 * q, 0.085 * q, 0.085 * q], [0, 0, 0], 0.02);
    } },
  mono: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.455 * q, 0.445 * q, 0.425 * q], [-0.28, 0, 0]);
    part(h, S, col, [0, 0.04 * q, -0.06 * q], [0.45 * q, 0.37 * q, 0.39 * q], [0, 0, 0], 0.03);
    if (!cubre) for (const s of [-1, 1]) part(h, S, col, [s * 0.15 * q, 0.3 * q, 0.22 * q], [0.2 * q, 0.07 * q, 0.1 * q], [0.4, 0, -s * 0.55], 0.025);
    part(h, S, col, [0, 0.33 * q, -0.3 * q], [0.17 * q, 0.15 * q, 0.15 * q], [0, 0, 0], 0.03);
    ring(h, 0.105 * q, 0.02, shade(col, 0.7), [0, 0.27 * q, -0.24 * q], 1, 0); },
  largo: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.46 * q, 0.45 * q, 0.43 * q], [-0.28, 0, 0]);
    part(h, S, col, [0, -0.12 * q, -0.1 * q], [0.47 * q, 0.55 * q, 0.36 * q], [0, 0, 0], 0.03);
    for (const s of [-1, 1]) part(h, S, col, [s * 0.36 * q, -0.24 * q, 0.06 * q], [0.1 * q, 0.32 * q, 0.1 * q], [0, 0, s * 0.08], 0.02);
    if (!cubre) for (const s of [-1, 1]) part(h, S, col, [s * 0.15 * q, 0.3 * q, 0.22 * q], [0.2 * q, 0.07 * q, 0.1 * q], [0.4, 0, -s * 0.55], 0.025); },
  trenzas: (h, HS, col, cubre) => { const q = HS[0] / 0.44;
    part(h, capGeo, col, [0, 0.01 * q, -0.01 * q], [0.455 * q, 0.445 * q, 0.425 * q], [-0.25, 0, 0]);
    part(h, S, col, [0, 0.04 * q, -0.06 * q], [0.45 * q, 0.37 * q, 0.39 * q], [0, 0, 0], 0.03);
    if (!cubre) for (const [x, y, z, rz] of [[-0.17, 0.29, 0.24, 0.45], [0, 0.32, 0.26, 0], [0.17, 0.29, 0.24, -0.45]]) part(h, S, col, [x * q, y * q, z * q], [0.13 * q, 0.065 * q, 0.08 * q], [0.4, 0, rz], 0.025);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) part(h, S, col, [s * (0.39 + i * 0.012) * q, (-0.08 - i * 0.12) * q, (-0.02 + i * 0.02) * q], [0.075 * q, 0.08 * q, 0.075 * q], [0, 0, 0], 0.02);
      part(h, S, "#d24f6a", [s * 0.44 * q, -0.5 * q, 0.06 * q], [0.06 * q, 0.035 * q, 0.04 * q], [0, 0, s * 0.4], 0.015);
      part(h, S, col, [s * 0.445 * q, -0.58 * q, 0.06 * q], [0.04 * q, 0.06 * q, 0.04 * q], [0, 0, 0], 0.015);
    } },
};

// ---------- barbas (en coordenadas de la cabeza; la boca queda a la vista) ----------
const BARBAS: Record<Exclude<Barba, null>, (h: THREE.Group, HS: V, col: string, sinBigote?: boolean) => void> = {
  bigote: (h, HS, col) => { const q = HS[0] / 0.44; for (const s of [-1, 1]) part(h, S, col, [s * 0.062 * q, -0.108 * q, 0.385 * q], [0.075 * q, 0.03 * q, 0.03 * q], [0, s * 0.25, -s * 0.32], 0.015); },
  chivo: (h, HS, col, sin) => { const q = HS[0] / 0.44; if (!sin) BARBAS.bigote(h, HS, col); part(h, S, col, [0, -0.36 * q, 0.265 * q], [0.055 * q, 0.085 * q, 0.05 * q], [0.6, 0, 0], 0.02); },
  completa: (h, HS, col, sin) => { const q = HS[0] / 0.44;
    const g = new THREE.SphereGeometry(1, 48, 20, Math.PI / 2 - 1.55, 3.1, Math.PI * 0.67, Math.PI * 0.33);
    const m = new THREE.Mesh(g, DS(col)); m.scale.set(HS[0] * 1.05, HS[1] * 1.05, HS[2] * 1.07); h.add(m);
    part(h, S, col, [0, -0.38 * q, 0.2 * q], [0.22 * q, 0.16 * q, 0.17 * q], [0.3, 0, 0], 0.025);
    for (const s of [-1, 1]) part(h, S, col, [s * 0.39 * q, -0.08 * q, 0.1 * q], [0.06 * q, 0.17 * q, 0.08 * q], [0, 0, 0], 0.02);
    if (!sin) BARBAS.bigote(h, HS, col); },
  larga: (h, HS, col, sin) => { const q = HS[0] / 0.44; BARBAS.completa(h, HS, col, sin);
    part(h, S, col, [0, -0.6 * q, 0.2 * q], [0.17 * q, 0.3 * q, 0.1 * q], [0.25, 0, 0], 0.025); },
};

// ---------- sombreros ----------
const SOMBREROS: Record<Exclude<Sombrero, null>, (h: THREE.Group, HS: V, o: Persona3D) => void> = {
  birrete: (h, HS, o) => { const q = HS[0] / 0.44, G = new THREE.Group(); G.rotation.x = -0.22; h.add(G); const col = o.sombreroColor ?? "#1d1b22";
    part(G, new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.19 * q, -0.03 * q], [0.475 * q, 0.31 * q, 0.465 * q]);
    part(G, Bx, col, [0, 0.47 * q, -0.02 * q], [0.7 * q, 0.035 * q, 0.7 * q]);
    part(G, S, "#2a2732", [0, 0.495 * q, -0.02 * q], [0.035 * q, 0.02 * q, 0.035 * q], [0, 0, 0], 0.012);
    part(G, Bx, "#2a2732", [0.17 * q, 0.492 * q, 0.15 * q], [0.008, 0.008, 0.48 * q], [0, Math.PI / 4, 0], 0);
    part(G, Cy, "#2a2732", [0.34 * q, 0.41 * q, 0.32 * q], [0.007, 0.15 * q, 0.007], [0, 0, 0], 0);
    part(G, new THREE.ConeGeometry(1, 1, 12), "#2a2732", [0.34 * q, 0.31 * q, 0.32 * q], [0.035 * q, 0.08 * q, 0.035 * q], [0, 0, 0], 0.012); },
  copa: (h, HS, o) => { const q = HS[0] / 0.44, G = new THREE.Group(); G.rotation.x = -0.1; h.add(G); const col = o.sombreroColor ?? "#1d1b22";
    part(G, Cy, col, [0, 0.37 * q, 0], [0.52 * q, 0.025, 0.47 * q]);
    part(G, new THREE.CylinderGeometry(1.0, 0.94, 1, 32), col, [0, 0.64 * q, 0], [0.34 * q, 0.52 * q, 0.31 * q]);
    part(G, Cy, o.detalle ?? "#6a2a35", [0, 0.43 * q, 0], [0.33 * q, 0.07 * q, 0.305 * q], [0, 0, 0], 0.015); },
  bicornio: (h, HS, o) => { const q = HS[0] / 0.44, col = o.sombreroColor ?? "#1d1b2a";
    part(h, new THREE.CylinderGeometry(1, 1, 1, 40, 1, false, -Math.PI / 2, Math.PI), col, [0, 0.3 * q, 0], [0.66 * q, 0.13, 0.4 * q], [-Math.PI / 2, 0, 0], 0.03);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 6, 40, Math.PI), M("#e8c45a")); t.position.set(0, 0.3 * q, s * 0.067); t.scale.set(0.62 * q, 0.36 * q, 1); h.add(t); }
    part(h, S, "#e8c45a", [0.16 * q, 0.48 * q, 0.075], [0.05 * q, 0.05 * q, 0.015], [0, 0, 0], 0.012);
    part(h, S, "#2f4a86", [0.16 * q, 0.48 * q, 0.085], [0.028 * q, 0.028 * q, 0.01], [0, 0, 0], 0); },
  paja: (h, HS, o) => { const q = HS[0] / 0.44, G = new THREE.Group(); G.rotation.x = -0.12; h.add(G); const col = o.sombreroColor ?? "#e2c27a";
    part(G, new THREE.CylinderGeometry(0.85, 1, 1, 40), col, [0, 0.33 * q, 0], [0.66 * q, 0.04, 0.62 * q]);
    part(G, new THREE.CylinderGeometry(0.88, 1, 1, 32), col, [0, 0.47 * q, 0], [0.36 * q, 0.24 * q, 0.34 * q]);
    part(G, Cy, o.detalle ?? "#8a5a3a", [0, 0.39 * q, 0], [0.355 * q, 0.05 * q, 0.335 * q], [0, 0, 0], 0.012); },
  yelmo: (h, HS, o) => { const q = HS[0] / 0.44, met = o.sombreroColor ?? "#b4bcc5";
    part(h, new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI * 0.43), met, [0, 0.02 * q, 0], [HS[0] * 1.1, HS[1] * 1.1, HS[2] * 1.12]);
    ring(h, HS[0] * 1.1 * Math.sin(Math.PI * 0.43), 0.025, "#7d858e", [0, 0.02 * q + HS[1] * 1.1 * Math.cos(Math.PI * 0.43), 0], HS[2] / HS[0], 0.008);
    part(h, Bx, "#7d858e", [0, 0.06 * q, HS[2] * 1.02], [0.04 * q, 0.2 * q, 0.025], [0, 0, 0], 0.012);
    part(h, S, o.detalle ?? "#c8322e", [0, 0.53 * q, -0.06 * q], [0.06 * q, 0.15 * q, 0.2 * q], [0.25, 0, 0], 0.02); },
  corona: (h, HS, o) => { const q = HS[0] / 0.44, gold = o.sombreroColor ?? "#e8c45a";
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * q, 0.28 * q, 0.12 * q, 32, 1, true), DS(gold)); band.position.set(0, 0.42 * q, 0); h.add(band);
    part(h, S, "#b3263a", [0, 0.42 * q, 0], [0.28 * q, 0.13 * q, 0.27 * q], [0, 0, 0], 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; part(h, new THREE.ConeGeometry(1, 1, 10), gold, [Math.sin(a) * 0.29 * q, 0.53 * q, Math.cos(a) * 0.29 * q], [0.045 * q, 0.1 * q, 0.045 * q], [0, 0, 0], 0.012);
      part(h, S, "#ffffff", [Math.sin(a) * 0.29 * q, 0.59 * q, Math.cos(a) * 0.29 * q], [0.02, 0.02, 0.02], [0, 0, 0], 0); }
    part(h, S, "#c8322e", [0, 0.42 * q, 0.3 * q], [0.035 * q, 0.035 * q, 0.02], [0, 0, 0], 0.01); },
  cofia: (h, HS, o) => { const q = HS[0] / 0.44, col = o.sombreroColor ?? "#f3eee2", G = new THREE.Group(); G.rotation.x = -0.3; h.add(G);
    const th = Math.PI * 0.42, sc: V = [HS[0] * 1.14, HS[1] * 1.2, HS[2] * 1.14];
    part(G, new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, th), col, [0, 0.02 * q, 0], sc);
    ring(G, sc[0] * Math.sin(th) + 0.01, 0.035 * q, col, [0, 0.02 * q + sc[1] * Math.cos(th), 0], sc[2] / sc[0], 0.008);
    ring(G, sc[0] * Math.sin(th) * 0.97, 0.022 * q, o.detalle ?? "#c46a8a", [0, 0.02 * q + sc[1] * Math.cos(th) + 0.05 * q, 0], sc[2] / sc[0], 0.006); },
  panuelo: (h, HS, o) => { const q = HS[0] / 0.44, col = o.sombreroColor ?? "#b3463a";
    part(h, new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), col, [0, 0.01 * q, -0.01 * q], [HS[0] * 1.07, HS[1] * 1.07, HS[2] * 1.09], [-0.5, 0, 0]);
    part(h, S, col, [0, 0.0, -0.5 * q], [0.09 * q, 0.08 * q, 0.07 * q], [0, 0, 0], 0.015);
    for (const s of [-1, 1]) part(h, S, col, [s * 0.06 * q, -0.13 * q, -0.51 * q], [0.05 * q, 0.12 * q, 0.03 * q], [0.15, 0, s * 0.35], 0.015); },
};

// ---------- el personaje ----------
export const persona3D = (o: Persona3D) => {
  const B0 = CUERPOS[o.cuerpo], N = !!o.sello;
  const b: B = N ? { ...B0, legR: B0.legR * 1.3, armR: B0.armR * 1.36, shX: B0.shX + 0.027, hipX: B0.hipX + 0.012, hand: B0.hand * 1.48, foot: [B0.foot[0] * 1.2, B0.foot[1] * 1.1, B0.foot[2] * 1.1] } : B0;
  const span = b.top - b.hip, k = b.chest / 0.245, kv = span / 0.63;
  const capas = Array.isArray(o.ropa) ? o.ropa : [o.ropa];
  const base0 = BASES[capas[0]](o, b), base = N ? { ...base0, puno: ROJO } : base0, skin = o.piel ?? PIELES[1];
  const Y = (f: number) => b.hip + f * span;
  const prof: [number, number][] = [[-0.13, 0], [-0.12, b.r1 * 0.74], [-0.05, b.r1 * 0.94], [0.16, b.r1], [0.43, b.waist], [0.67, b.chest], [0.86, b.chest * 0.8], [0.97, b.chest * 0.45], [1, 0]];
  const R = (f: number) => { for (let i = 1; i < prof.length; i++) if (f <= prof[i][0]) { const [f0, r0] = prof[i - 1], [f1, r1] = prof[i]; return r0 + ((f - f0) / (f1 - f0)) * (r1 - r0); } return 0; };
  const zf = (f: number) => R(f) * 0.78;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  // piernas (cuelgan de la cadera, como Byron)
  const legs: THREE.Group[] = [], knees: THREE.Group[] = [], ankles: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * b.hipX, b.hip, 0); body.add(L); legs.push(L);
    const K = new THREE.Group(); K.position.set(0, -b.th, 0); L.add(K); knees.push(K);
    const F = new THREE.Group(); F.position.set(0, -b.sh, 0); K.add(F); ankles.push(F);
    if (base.pierna) {
      if (N) { tramo(L, base.pierna, b.legR, 0, -b.th); part(K, S, base.pierna, [0, 0, 0], [b.legR, b.legR, b.legR], [0, 0, 0], 0.03); tramo(K, base.pierna, b.legR * 0.98, 0, -b.sh + 0.02); }
      else { part(L, Cy, base.pierna, [0, -b.th / 2, 0], [b.legR, b.th, b.legR]);
      part(K, S, base.pierna, [0, 0, 0], [b.legR, b.legR, b.legR], [0, 0, 0], 0);
      part(K, Cy, base.pierna, [0, -b.sh / 2, 0], [b.legR * 0.95, b.sh, b.legR * 0.95]); }
      if (base.botaAlta) part(K, Cy, base.bota, [0, -b.sh * 0.72, 0], [b.legR * 1.12, b.sh * 0.56, b.legR * 1.12], [0, 0, 0], 0.03);
    } else part(K, Cy, skin, [0, -b.sh * 0.8, 0], [b.legR * 0.7, b.sh * 0.4, b.legR * 0.7], [0, 0, 0], 0.02);
    part(F, S, base.bota, [0, N ? 0.004 : -0.01, b.foot[2] * 0.3], b.foot);
    if (N) part(F, Cy, ROJO, [0, -b.foot[1] * 0.72, b.foot[2] * 0.3], [b.foot[0] * 0.98, 0.032, b.foot[2] * 0.97], [0, 0, 0], 0.022);
  }
  // parte de arriba: gira e inclina desde la cadera
  const torso = new THREE.Group(); torso.position.set(0, b.hip, 0); body.add(torso);
  const up = new THREE.Group(); up.position.set(0, -b.hip, 0); torso.add(up);
  addLathe(up, prof.map(([f, r]) => [r, Y(f)] as [number, number]), base.torso, 0.78, 0.78, 0, 0.014);
  // pantalón de verdad: la cadera va del color del pantalón
  if (N && base.pierna) {
    const cad: [number, number][] = [[0, Y(-0.135)], [b.r1 * 0.76, Y(-0.125)], [b.r1 * 0.95 + 0.006, Y(-0.05)], [b.r1 + 0.007, Y(0.1)]];
    const cm = addLathe(up, cad, base.pierna, 0.78, 0.78, 0, 0.012), n = cm.geometry.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < n.count; i++) { v.set(n.getX(i), 0.12, n.getZ(i)); if (v.x * v.x + v.z * v.z < 1e-4) v.set(0, 0, 1); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    ring(up, b.r1 + 0.008, 0.018, shade(base.pierna, 0.8), [0, Y(0.1), 0]);
  }
  // brazos
  const arms: THREE.Group[] = [], elbows: THREE.Group[] = [], hands: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const A = new THREE.Group(); A.position.set(s * b.shX, Y(0.76), 0); A.rotation.z = s * 0.1; up.add(A); arms.push(A);
    if (N) { part(A, S, base.manga, [0, 0, 0], [b.armR * 1.13, b.armR * 1.13, b.armR * 1.13], [0, 0, 0], 0.03); tramo(A, base.manga, b.armR, -0.01, -b.ua); part(A, S, base.manga, [-s * 0.004, -0.012, 0], [b.armR * 1.1, b.armR * 1.11, b.armR * 1.1], [0, 0, 0], 0); }
    else { part(A, S, base.manga, [0, 0, 0], [b.armR * 1.03, b.armR * 1.03, b.armR * 1.03], [0, 0, 0], 0);
    part(A, Cy, base.manga, [0, -b.ua / 2, 0], [b.armR, b.ua, b.armR]); }
    const E = new THREE.Group(); E.position.set(0, -b.ua, 0); A.add(E); elbows.push(E);
    const fore = base.antebrazo ?? base.manga;
    if (N) { part(E, S, fore, [0, 0, 0], [b.armR * 0.96, b.armR * 0.96, b.armR * 0.96], [0, 0, 0], 0.03); tramo(E, fore, b.armR * 0.95, 0, -b.fa); }
    else { part(E, S, fore, [0, 0, 0], [b.armR * 0.97, b.armR * 0.97, b.armR * 0.97], [0, 0, 0], 0);
    part(E, Cy, fore, [0, -b.fa / 2, 0], [b.armR * 0.9, b.fa, b.armR * 0.9]); }
    if (base.puno) part(E, Cy, base.puno, [0, -b.fa + 0.005, 0], N ? [b.armR * 1.1, 0.055, b.armR * 1.1] : [b.armR * 0.85, 0.04, b.armR * 0.85], [0, 0, 0], N ? 0.024 : 0.02);
    const H = new THREE.Group(); H.position.set(0, -b.fa - 0.06 * (B0.hand / 0.055) - (N ? 0.018 : 0), 0); E.add(H); hands.push(H);
    part(H, S, base.mano ?? skin, [0, 0, 0], [b.hand, b.hand * 1.09, b.hand]);
  }
  // cabeza grande con orejas y cara dibujada
  const head = new THREE.Group(); head.position.set(0, b.headY, 0); up.add(head);
  const HS = b.HS, q = HS[0] / 0.44;
  part(head, S, skin, [0, 0, 0], HS);
  for (const s of [-1, 1]) part(head, S, skin, [s * HS[0] * 0.966, -0.02 * q, 0.02 * q], [0.05 * q, 0.085 * q, 0.055 * q], [0, 0, 0], 0.025);
  const conBigote = N && !!o.barba;
  const rasgos = { bigote: conBigote ? o.barbaColor ?? o.pelo ?? "#6b4a2b" : null, ceja: o.pelo && !["#a8a8a8", "#2a1d18"].includes(o.pelo) ? shade(o.pelo, 0.6) : o.pelo === "#a8a8a8" ? "#8a8a8a" : "#3a2418", chica: b.chica };
  const tx = (cc: Cara3D, blink: boolean) => (N ? texSello(caraSello(cc), blink, rasgos) : faceTexP(cc, blink, b.chica));
  const face = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshBasicMaterial({ map: tx(o.cara ?? "neutral", false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.set(HS[0] * 1.003, HS[1] * 1.003, HS[2] * 1.003); face.userData.face = true; head.add(face);
  const c: Ctx = { b, o, up, arms, elbows, knees, legs, tails: [], skirts: [], capas, Y, R, zf, k, kv, skin };
  for (const capa of capas) EXTRAS[capa](c);
  // pañuelo rojo (hombres y niños, no las mujeres) y botones rojos en la camisa
  if (N && !b.chica && !capas.includes("armadura")) { const P = new THREE.Group(), e = b.chest / 0.245 * 1.04; P.scale.set(e, kv, e * 1.04); P.position.y = Y(0.9) - 1.33 * kv; up.add(P); panueloSello(P); }
  if (o.peinado) PEINADOS[o.peinado](head, HS, o.pelo ?? "#3a2a20", o.sombrero === "yelmo" || o.sombrero === "panuelo" || o.sombrero === "cofia");
  if (o.barba) { if (!N) BARBAS[o.barba](head, HS, o.barbaColor ?? o.pelo ?? "#3a2a20"); else if (o.barba !== "bigote") BARBAS[o.barba](head, HS, o.barbaColor ?? o.pelo ?? "#3a2a20", true); }
  if (o.sombrero) SOMBREROS[o.sombrero](head, HS, o);
  // objetos en la mano
  const pergamino = new THREE.Group();
  part(pergamino, Cy, "#efe0b8", [0, 0, 0], [0.042, 0.34, 0.042], [0, 0, Math.PI / 2], 0.02);
  for (const s of [-1, 1]) part(pergamino, S, "#8a5a3a", [s * 0.18, 0, 0], [0.03, 0.05, 0.05], [0, 0, 0], 0.015);
  part(pergamino, Cy, "#c0392b", [0, 0, 0], [0.047, 0.04, 0.047], [0, 0, Math.PI / 2], 0);
  pergamino.position.set(0, -0.01, 0.04); pergamino.rotation.y = 0.5;
  const cadena = new THREE.Group(), link = new THREE.TorusGeometry(0.032, 0.009, 6, 14);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(link, M("#7a7a86")); m.position.set(0, -0.03 - i * 0.05, 0); m.scale.set(1, 1.35, 1); m.rotation.y = i % 2 ? Math.PI / 2 : 0; cadena.add(m); }
  const libro = new THREE.Group();
  part(libro, Bx, "#6a2a35", [0, 0, 0], [0.17, 0.23, 0.05], [0, 0, 0], 0.02);
  part(libro, Bx, "#f4ecd6", [0.008, 0, 0], [0.16, 0.215, 0.042], [0, 0, 0], 0);
  libro.position.set(0, -0.04, 0.06); libro.rotation.set(0, 0.3, 0);
  const objs = { pergamino, cadena, libro }, held: Objeto3D[] = [null, null];
  const setObjeto = (mano: 0 | 1, ob: Objeto3D) => {
    held[mano] = ob; const H = hands[mano];
    for (const kk of ["pergamino", "cadena", "libro"] as const) if (objs[kk].parent === H && ob !== kk) H.remove(objs[kk]);
    if (ob) H.add(objs[ob]);
  };
  const faceMat = face.material as THREE.MeshBasicMaterial;
  g.userData = { paso: c.paso ?? 1, th: b.th, sh: b.sh, skirts: c.skirts, tails: c.tails, legs, knees, ankles, torso, elbows, arms, hands, body, head, held, objs, setObjeto, alto: b.headY + HS[1],
    setCara: (cc: Cara3D, blink = false) => { const t = tx(cc, blink); if (faceMat.map !== t) { faceMat.map = t; faceMat.needsUpdate = true; } } };
  return g;
};

// ---------- personajes del video de Lord Byron (Cambridge, 1805) ----------
export const PROFESOR_3D: Persona3D = { cuerpo: "hombre", ropa: ["chaqueta1800", "toga"], color: "#1d1b22", color2: "#f1efe6", pantalon: "#1d1b22", toga: "#16151b",
  peinado: "lados", pelo: "#a8a8a8", sombrero: "birrete", piel: PIELES[0], cara: "stern" };
export const ESTUDIANTE_3D = (i: number): Persona3D => ({ cuerpo: "hombre", ropa: ["chaqueta1800", "toga"], color: ["#5a3a2a", "#2f4a3a", "#4a3a5a"][i % 3], color2: "#f1efe6", pantalon: "#d9cdb0", toga: "#1d1b22",
  peinado: (["corto", "rizado", "corto"] as Peinado[])[i % 3], pelo: ["#c98a4a", "#3a2a20", "#e2c27a"][i % 3], sombrero: "birrete", piel: PIELES[(i + 2) % 4], cara: (["grin", "neutral", "scared"] as Cara3D[])[i % 3] });
