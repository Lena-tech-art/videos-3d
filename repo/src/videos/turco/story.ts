// "La máquina que le ganó a Napoleón" (60,4 s). Tiempos medidos con silencedetect sobre su voz.
// Tomas: 1 gancho (Viena) · 2 el muñeco · 3 llega ante la emperatriz · 4 abre las puertas · 5 París con Franklin ·
// 6 entra Napoleón (1809) · 7 trampa 1 · 8 la devuelve + trampa 2 · 9 barre las fichas · 10 el secreto (corte) ·
// 11 Napoleón pierde · 12 el señor en la caja · 13 cierre.
import { giro } from "../personajes3d/byron3d";
import type { Cara3D } from "../personajes3d/byron3d";
import { casilla, MD } from "./maquina";

export const FPS = 30;
export const TOTAL = 1814;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
const P = 0, C = 1; // escenas: palacio, cuarto antiguo (París)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 187, light: "day", scene: P }, { id: 2, a: 187, b: 298, light: "day", scene: P },
  { id: 3, a: 298, b: 403, light: "day", scene: P }, { id: 4, a: 403, b: 577, light: "day", scene: P },
  { id: 5, a: 577, b: 713, light: "day", scene: C }, { id: 6, a: 713, b: 865, light: "golden", scene: P },
  { id: 7, a: 865, b: 995, light: "golden", scene: P }, { id: 8, a: 995, b: 1157, light: "golden", scene: P },
  { id: 9, a: 1157, b: 1288, light: "golden", scene: P }, { id: 10, a: 1288, b: 1499, light: "day", scene: P },
  { id: 11, a: 1499, b: 1604, light: "golden", scene: P }, { id: 12, a: 1604, b: 1749, light: "golden", scene: P },
  { id: 13, a: 1749, b: TOTAL, light: "golden", scene: P },
];
export const XFADE: Record<number, number> = { 5: 8, 10: 8, 11: 8 };
export const FLASHES: number[] = [187, 713];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

const cl = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, f: number) => { const k = cl((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const bump = (a: number, b: number, f: number, r = 8) => ss(a - r, a, f) * (1 - ss(b, b + r, f)); // 0→1 entre a y b con rampas
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const L3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const BL = (list: number[], f: number) => list.some((a) => f >= a && f < a + 3);
const inS = (f: number, ...ids: number[]) => ids.includes(shotAt(f).id);

// ---------- la máquina ----------
export const CZ = -1.6; // en el palacio, delante de la tarima del trono, mirando a +z
const SILLA_Z = CZ + MD / 2 + 0.45;
export const maqAt = (f: number) => {
  const id = shotAt(f).id;
  let pos: V3 = [0, 0, CZ], yaw = 0;
  if (id === 3) { const k = ss(298, 395, f); pos = [mix(-0.6, -0.45, k), 0, mix(3.2, CZ, k)]; }
  if (id === 5) { pos = [-1.3, 0, -1.3]; yaw = Math.PI / 2; }
  const abreIzq = id === 4 ? ss(424, 452, f) : id === 10 ? ss(1432, 1456, f) : 0;
  const abreDer = id === 4 ? ss(468, 496, f) : id === 12 ? 0.36 : 0;
  // señor escondido: en la toma 10 se corre de lado cuando abren la puerta; en la 12 sonríe por la rendija
  const corre = ss(1440, 1468, f);
  const esc = id === 10 ? { vis: true, pos: [mix(-0.08, 0.3, corre), 0, -0.1] as V3, yaw: mix(1.3, 1.2, corre), cara: (f > 1446 && f < 1470 ? "shock" : "sly") as Cara3D, palanca: f < 1430 ? Math.max(0, Math.sin((f - 1300) / 9)) : 0 }
    : id === 12 ? { vis: true, pos: [0.2, 0, -0.05] as V3, yaw: -0.35, cara: "grin" as Cara3D, palanca: 0 } : { vis: false, pos: [0, 0, 0] as V3, yaw: 0, cara: "neutral" as Cara3D, palanca: 0 };
  return { pos, yaw, abreIzq, abreDer, ladoDer: id !== 10, esc, vela: id === 10 || id === 12 };
};

// ---------- el Turco (brazo derecho = índice 0) ----------
type Mov = { i: number; to: [number, number]; a: number; b: number; quien: "turco" | "napo" };
const MOVS: Mov[] = [
  { i: 8, to: [3, 4], a: 72, b: 102, quien: "turco" },
  { i: 5, to: [5, 3], a: 598, b: 630, quien: "turco" },
  { i: 12, to: [1, 2], a: 898, b: 940, quien: "napo" },
  { i: 12, to: [1, 6], a: 1008, b: 1046, quien: "turco" },
  { i: 10, to: [4, 4], a: 1086, b: 1126, quien: "napo" },
];
export const SWEEP = 1234, RESET = 1288, TIP = [1543, 1563];
export const turcoAt = (f: number) => {
  let reach = 0;
  for (const m of MOVS) if (m.quien === "turco") reach = Math.max(reach, bump(m.a - 4, m.b + 2, f, 10));
  const sw = inS(f, 9) ? bump(1222, 1250, f, 10) : 0;
  const swY = inS(f, 9) ? mix(0.55, -0.75, ss(1228, 1244, f)) * sw : 0;
  return { reach, sweep: sw, torsoYaw: swY, lean: 0.06 + 0.22 * Math.max(reach, sw), tilt: 0.12 + 0.25 * reach, look: 0.05 * Math.sin(f / 50) };
};

// ---------- fichas: posición local de cada una ----------
const GRAV = 9.8 / (FPS * FPS);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const fichaAt = (i: number, f: number, c0: number, r0: number): { p: V3; rx: number; rz: number; ry: number } => {
  if (f >= RESET || f < 0) {
    const p = casilla(c0, r0);
    if (i === 9 && f >= TIP[0]) { const k = ss(TIP[0], TIP[1], f); return { p: [p[0], p[1] + 0.012 * k, p[2] + 0.03 * k], rx: 1.55 * k * k, rz: 0, ry: 0 }; }
    return { p, rx: 0, rz: 0, ry: 0 };
  }
  let c = c0, r = r0;
  for (const m of MOVS) {
    if (m.i !== i) continue;
    if (f >= m.b) { c = m.to[0]; r = m.to[1]; continue; }
    if (f >= m.a) { const k = ss(m.a, m.b, f), A = casilla(c, r), B = casilla(m.to[0], m.to[1]); const p = L3(A, B, k); p[1] += 0.09 * Math.sin(Math.PI * k); return { p, rx: 0, rz: 0, ry: 0 }; }
    break;
  }
  const p0 = casilla(c, r);
  if (f < SWEEP + Math.round(4 + 6 * (p0[0] + 0.25) / 0.5)) return { p: p0, rx: 0, rz: 0, ry: 0 };
  // barrido: salen volando hacia -x y hacia adelante, caen al piso y se quedan ahí
  const t0 = SWEEP + Math.round(4 + 6 * (p0[0] + 0.25) / 0.5), t = f - t0;
  const v: V3 = [-(0.025 + 0.03 * hh(i, 1)), 0.035 + 0.03 * hh(i, 2), 0.01 + 0.035 * hh(i, 3)];
  const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * GRAV * p0[1])) / GRAV, tt = Math.min(t, tl);
  const p: V3 = [p0[0] + v[0] * tt, Math.max(0.012, p0[1] + v[1] * tt - 0.5 * GRAV * tt * tt), p0[2] + v[2] * tt];
  const spin = 0.35 * tt * (0.5 + hh(i, 4));
  return { p, rx: t >= tl ? Math.PI / 2 : spin, rz: spin * 0.7, ry: hh(i, 5) * 6 };
};

// ---------- personas ----------
export type Brazo = [number, number, number, number]; // índice, sube, abre, codo
export type Estado = { vis: boolean; pos: V3; yaw: number; walk: number; look: number; swing: number; cara: Cara3D; blink: boolean; t: number;
  sit?: { seat: number; lean?: number; look?: number; tilt?: number }; brazos?: Brazo[]; vela?: 0 | 1 };
const OFF: Estado = { vis: false, pos: [0, 0, 0], yaw: 0, walk: 0, look: 0, swing: 0, cara: "neutral", blink: false, t: 0 };
const sillaPos: V3 = [0, 0, SILLA_Z];

export const kempelenAt = (f: number): Estado => {
  const id = shotAt(f).id, t = f / FPS;
  if (id === 3) { const m = maqAt(f).pos, k = ss(298, 395, f);
    return { vis: true, pos: [m[0] + 0.82, 0, m[2] + 0.1], yaw: Math.PI, walk: 1 - ss(380, 398, f), look: -0.6, swing: 0, cara: "grin", blink: BL([330, 380], f), t, brazos: [[1, -0.35, 0.55, 0.25]] };
    void k; }
  if (id === 4) { const abre = Math.max(bump(420, 455, f, 10), bump(464, 500, f, 10));
    return { vis: true, pos: [-0.62, 0, CZ + 0.95], yaw: Math.PI - 0.5, walk: 0, look: 0.45, swing: 0, cara: "sly", blink: BL([440, 520], f), t, vela: 1,
      brazos: [[0, mix(-0.3, -1.25, abre), 0.12, mix(0.25, 0.15, abre)], [1, -0.9, 0.15, 1.2]] }; }
  if (id === 10) { const abre = bump(1424, 1460, f, 10);
    return { vis: true, pos: [-0.75, 0, CZ + 0.85], yaw: Math.PI - 0.6, walk: 0, look: 0.3, swing: 0, cara: "sly", blink: BL([1320, 1400], f), t, vela: 1,
      brazos: [[0, mix(-0.3, -1.25, abre), 0.12, 0.2], [1, -0.9, 0.15, 1.2]] }; }
  return OFF;
};
export const emperatrizAt = (f: number): Estado => {
  const id = shotAt(f).id;
  if (![2, 3, 4].includes(id)) return OFF;
  return { vis: true, pos: [0, 0, -4.88], yaw: 0, walk: 0, look: 0, swing: 0, cara: id === 3 ? "grin" : "neutral", blink: BL([250, 350, 470], f), t: f / FPS, sit: { seat: 1.0, lean: 0 } };
};
export const nobleAt = (f: number): Estado => { // el rival del gancho
  if (shotAt(f).id !== 1) return OFF;
  const susto = ss(108, 120, f);
  return { vis: true, pos: sillaPos, yaw: Math.PI, walk: 0, look: -0.6 * susto, swing: 0, cara: f < 110 ? "neutral" : "shock", blink: BL([40], f), t: f / FPS,
    sit: { seat: 0.42, lean: mix(0.2, -0.12, susto), tilt: -0.1 * susto }, brazos: [[0, mix(-0.5, -2.55, susto), mix(0.12, 0.4, susto), mix(0.9, 1.9, susto)], [1, mix(-0.5, -2.55, susto), mix(0.12, 0.4, susto), mix(0.9, 1.9, susto)]] };
};
export const franklinAt = (f: number): Estado => {
  if (shotAt(f).id !== 5) return OFF;
  const rasca = ss(640, 655, f);
  return { vis: true, pos: [-0.5, 0, -1.3], yaw: -Math.PI / 2, walk: 0, look: 0.25 + 0.45 * rasca, swing: 0, cara: f < 636 ? "neutral" : "stern", blink: BL([600, 690], f), t: f / FPS,
    sit: { seat: 0.42, lean: 0.18 }, brazos: [[1, mix(-0.5, -2.5, rasca), mix(0.12, 0.45, rasca), mix(0.9, 1.95, rasca) + 0.12 * rasca * Math.sin(f / 2.2)]] };
};
export const napoleonAt = (f: number): Estado => {
  const id = shotAt(f).id, t = f / FPS;
  if (id === 6) { const z = mix(3.6, CZ + 1.3, ss(713, 822, f) ** 0.85), walk = 1 - ss(808, 826, f);
    return { vis: true, pos: [0.55, 0, z], yaw: Math.PI, walk, look: 0.35 * ss(828, 845, f), swing: 0, cara: "sly", blink: BL([760, 850], f), t }; }
  if (![7, 8, 9, 11].includes(id)) return OFF;
  let reach = 0;
  for (const m of MOVS) if (m.quien === "napo") reach = Math.max(reach, bump(m.a - 4, m.b + 2, f, 10));
  if (id === 11) reach = Math.max(reach, bump(TIP[0] - 4, TIP[1], f, 10));
  const susto = id === 9 ? ss(1238, 1248, f) : 0;
  let cara: Cara3D = "sly";
  if (id === 8 && f >= 1050) cara = "angry";
  if (id === 9) cara = f < 1238 ? "sly" : "shock";
  if (id === 11) cara = f < 1530 ? "stern" : "angry";
  const lado = id === 7 && f > 940 ? 0.3 * ss(940, 955, f) : 0;
  const brazos: Brazo[] = [[0, mix(-0.5, -1.15, reach), 0.1, mix(0.9, 0.35, reach)], [1, -0.5, 0.12, 0.9]];
  if (susto) { brazos[0] = [0, mix(brazos[0][1], -2.2, susto), 0.5 * susto, mix(brazos[0][3], 1.3, susto)]; brazos[1] = [1, mix(-0.5, -2.2, susto), 0.5 * susto, mix(0.9, 1.3, susto)]; }
  return { vis: true, pos: sillaPos, yaw: Math.PI, walk: 0, look: lado, swing: 0, cara, blink: BL([900, 1000, 1180, 1520], f), t,
    sit: { seat: 0.42, lean: mix(0.1 + 0.3 * reach, -0.2, susto) }, brazos };
};
const invitado = (i: number) => (f: number): Estado => {
  const id = shotAt(f).id, t = f / FPS + i;
  const viena: Record<number, [V3, number]> = { 3: [[i ? 1.45 : -1.5, 0, -2.3], i ? -1.25 : 1.25], 4: [[i ? 0.95 : -1.15, 0, CZ + 0.55], i ? -2.2 : 2.3] };
  const v1809: [V3, number] = [[i ? 1.5 : 1.25, 0, i ? CZ + 0.05 : CZ + 0.95], i ? -1.6 : -2.3];
  let pl: [V3, number] | undefined = viena[id];
  if ([9, 13].includes(id)) pl = v1809;
  if (!pl) return OFF;
  const susto = id === 9 ? ss(1240 + i * 3, 1252 + i * 3, f) : 0;
  const cara: Cara3D = id === 9 ? (f < 1240 ? "neutral" : i ? "scared" : "shock") : id === 4 ? (i ? "shock" : "grin") : i ? "neutral" : "grin";
  return { vis: true, pos: [pl[0][0], 0, pl[0][2] + 0.25 * susto * (i ? 1 : -1) * 0], yaw: pl[1], walk: 0, look: 0, swing: 0, cara, blink: BL([200 + i * 40, 500 + i * 30, 900 + i * 20, 1700], f), t,
    brazos: susto ? [[0, -1.6 * susto, 0.3, 1.6 * susto], [1, -1.6 * susto, 0.3, 1.6 * susto]] : undefined };
};
export const damaAt = invitado(0), caballeroAt = invitado(1);
export const sillaAt = (f: number): { vis: boolean; pos: V3; yaw: number } => {
  const id = shotAt(f).id;
  if (id === 5) return { vis: true, pos: [-0.5, 0, -1.3], yaw: -Math.PI / 2 };
  return { vis: [1, 6, 7, 8, 9, 11].includes(id), pos: sillaPos, yaw: 0 };
};

// ---------- cámaras (todas empujando o deslizando: nada quieto) ----------
const kick = (f: number) => { const t = f - (SWEEP + 2); return t >= 0 && t < 14 ? 0.035 * Math.exp(-t / 4) * Math.sin(t * 2.6) : 0; };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], k = cl((f - s.a) / (s.b - s.a)), e = k * k * (3 - 2 * k);
  const c = (p0: V3, p1: V3, l0: V3, l1: V3, fov = 40, kk = e): Cam => ({ pos: L3(p0, p1, kk), look: L3(l0, l1, kk), fov, roll: 0 });
  switch (id) {
    case 1: return c([2.95, 1.62, CZ + 2.2], [2.65, 1.56, CZ + 1.95], [0.05, 1.22, CZ + 0.2], [0.05, 1.2, CZ + 0.2], 40, k);
    case 2: { const a = mix(0.75, -0.35, e), r = 3.2; return { pos: [Math.sin(a) * r, 1.3, CZ + Math.cos(a) * r], look: [0, 0.95, CZ], fov: 40, roll: 0 }; }
    case 3: { const m = maqAt(f).pos; return { pos: [0.2, 2.9, m[2] + 3.2], look: [0.02, 1.25, m[2] - 1.6], fov: 40, roll: 0 }; }
    case 4: return c([0.6, 1.08, CZ + 2.7], [0.5, 1.0, CZ + 2.4], [-0.48, 0.85, CZ + 0.25], [-0.45, 0.82, CZ + 0.25], 40, k);
    case 5: return c([-0.65, 1.35, 1.95], [-0.8, 1.3, 1.6], [-0.95, 1.0, -1.3], [-0.95, 1.0, -1.3], 40, k);
    case 6: return c([-1.35, 2.0, CZ - 1.9], [-1.3, 1.95, CZ - 1.7], [0.5, 1.1, 1.0], [0.55, 1.1, CZ + 1.3], 40, e);
    case 7: return c([-1.0, 1.62, CZ - 0.9], [-0.9, 1.56, CZ - 0.75], [0.12, 1.0, CZ + 0.7], [0.1, 0.98, CZ + 0.65], 40, k);
    case 8: return c([3.3, 1.28, CZ + 0.35], [3.05, 1.24, CZ + 0.3], [0, 1.0, CZ + 0.2], [0, 1.0, CZ + 0.2], 40, k);
    case 9: { const p = c([-2.45, 1.68, CZ - 1.95], [-2.25, 1.62, CZ - 1.75], [0.05, 0.98, CZ + 0.35], [0.05, 0.98, CZ + 0.35], 40, k); const q = kick(f); p.pos = [p.pos[0] + q, p.pos[1] + q * 0.6, p.pos[2]]; return p; }
    case 10: return c([1.95, 0.85, CZ + 1.25], [1.7, 0.8, CZ + 1.05], [0.1, 0.42, CZ - 0.02], [0.08, 0.42, CZ], 40, k);
    case 11: return c([-1.15, 1.58, CZ - 1.05], [-1.0, 1.54, CZ - 0.9], [0.05, 1.05, CZ + 0.75], [0.05, 1.05, CZ + 0.75], 40, k);
    case 12: return c([0.05, 1.15, CZ + 1.85], [-0.05, 0.52, CZ + 0.92], [0.15, 0.75, CZ], [0.3, 0.4, CZ - 0.05], 40, e);
    default: return c([0.75, 1.6, CZ + 3.0], [0.95, 1.85, CZ + 4.1], [0, 1.0, CZ - 0.4], [0, 1.05, CZ - 0.5], 40, e);
  }
};
// desenfoque: primeros planos 13-15, medios 8-11, amplios 0
export const dofAt = (f: number): { cInf: number; focus?: (g: number) => V3 } => {
  const id = shotAt(f).id;
  const T: Record<number, [number, V3 | null]> = {
    1: [14, [-0.02, 1.45, CZ - 0.42]], 2: [8, null], 3: [6, null], 4: [10, [0, 0.5, CZ + 0.2]], 5: [9, null], 6: [11, null],
    7: [13, [0, 1.15, CZ + 0.75]], 8: [9, null], 9: [6, null], 10: [11, [0, 0.4, CZ - 0.1]], 11: [11, [0, 1.15, CZ + 0.75]], 12: [14, [0.3, 0.4, CZ - 0.05]], 13: [0, null],
  };
  const [cInf, fp] = T[id];
  if (id === 6) return { cInf, focus: () => [napoleonAt(f).pos[0], 1.3, napoleonAt(f).pos[2]] };
  return fp ? { cInf, focus: () => fp } : { cInf };
};
void giro;
