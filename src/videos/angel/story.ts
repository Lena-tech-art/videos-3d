// "Jimmie Angel y el Salto Ángel": tomas al ritmo de voice.mp3 (39,71 s).
export const FPS = 30;
export const TOTAL = 1192;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// 1 cascada · 2 vuelo 1933 · 3 aterrizaje 1937 · 4 barro · 5 selva 11 días · 6 Salto Ángel · 7 pregunta · 8 sígueme
const CUTS = [0, 165, 394, 604, 765, 887, 1066, 1133, TOTAL];
const LUZ: [Light, number][] = [["day", 0], ["day", 0], ["day", 1], ["day", 1], ["day", 2], ["golden", 0], ["day", 1], ["day", 0]];
export const SHOTS: ShotDef[] = LUZ.map(([light, scene], i) => ({ id: i + 1, a: CUTS[i], b: CUTS[i + 1], light, scene }));
export const XFADE: Record<number, number> = {};
export const FLASHES = [165, 394];
export const KICK = 712;
export const k01 = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------- la avioneta ----------
export const CASCADA_X = -8;
/** pose de la avioneta: posición, rumbo (yaw), cabeceo (pitch, negativo = nariz abajo), hélice girando */
export type Avion = { pos: V3; yaw: number; pitch: number; helice: number; visible: boolean };
export const avionAt = (id: number, f: number): Avion => {
  const t = f / FPS;
  if (id === 2) { const x = -9.1 + 6 * ((f - 300) / FPS); return { pos: [x, 70 + 0.25 * Math.sin(t * 1.3), -30], yaw: 0, pitch: 0.03 * Math.sin(t * 0.9), helice: f * 1.3, visible: true }; }
  if (id === 8) { const x = -60 + 26 * ((f - 1133) / FPS); return { pos: [x, 96, -125], yaw: 0, pitch: 0.04, helice: f * 1.3, visible: true }; }
  if (id === 3) {
    // baja hasta tocar el piso en f 452 y rueda frenando hasta z -13,5
    const toca = 452, zT = -34, zF = -13.5;
    if (f < toca) { const k = (f - 394) / (toca - 394); return { pos: [0, 7 * (1 - k) ** 1.6, -62 + (zT + 62) * k], yaw: -Math.PI / 2, pitch: 0.06 * (1 - k), helice: f * 1.3, visible: true }; }
    const k = clamp01((f - toca) / (604 - toca)), z = zT + (zF - zT) * (1 - (1 - k) ** 2.2);
    return { pos: [0, 0.03 * Math.sin(f * 1.7) * (1 - k), z], yaw: -Math.PI / 2, pitch: 0, helice: f * 1.3 * (1 - 0.5 * k), visible: true };
  }
  if (id === 4) {
    const z = -13.5 + 1.0 * ease(k01(f, 604, 700)), hunde = -0.32 * ease(k01(f, 640, 700)), nariz = -0.5 * ease(k01(f, 696, 714)) ** 1.5;
    return { pos: [0, hunde, z], yaw: -Math.PI / 2, pitch: nariz + (f > 714 ? 0.04 * Math.exp(-(f - 714) / 6) * Math.sin((f - 714) * 1.4) : 0), helice: f < 712 ? f * 1.3 * (1 - k01(f, 650, 712) * 0.7) : 0.4, visible: true };
  }
  if (id === 7) return { pos: [0, -0.32, -12.5], yaw: -Math.PI / 2, pitch: -0.5, helice: 0.4, visible: true };
  return { pos: [0, -100, 0], yaw: 0, pitch: 0, helice: 0, visible: false };
};

// ---------- los que caminan por la selva (toma 5) ----------
export const selvaZ = (f: number, k: number) => -4.6 - k * 1.7 + 0.9 * ((f - 765) / FPS);

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type K = { pos: V3; look: V3; fov: number };
const A = (pos: V3, look: V3, fov = 40): K => ({ pos, look, fov });
const CAMS: [K, K][] = [
  [A([6, 22, 12], [CASCADA_X, 76, -190], 46), A([5, 24, -6], [CASCADA_X, 78, -190], 44)],
  [A([0, 0, 0], [0, 0, 0], 40), A([0, 0, 0], [0, 0, 0], 40)],
  [A([5.2, 1.5, 1.5], [0, 1.6, -30], 42), A([4.6, 1.45, 0.8], [0, 1.4, -14], 42)],
  [A([-5.6, 1.7, -3.6], [-0.3, 1.3, -11.6], 44), A([-5.3, 1.65, -4.1], [-0.3, 1.15, -11.6], 44)],
  [A([0, 3.0, 0.9], [0, 0.6, -9], 46), A([0, 3.0, 4.2], [0, 0.6, -5.7], 46)],
  [A([1.9, 1.0, 3.2], [0.4, 9.5, -20], 52), A([1.7, 1.0, 2.4], [0.4, 9.8, -20], 52)],
  [A([-6.4, 1.6, -3.6], [-1.9, 1.5, -10.5], 44), A([-6.1, 1.6, -4.1], [-1.9, 1.5, -10.5], 44)],
  [A([10, 34, -8], [CASCADA_X, 82, -190], 46), A([9, 35, -16], [CASCADA_X, 84, -190], 46)],
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  if (id === 2) { // la cámara viaja al lado de la ventana de la avioneta
    const p = avionAt(2, f).pos, k = (f - s.a) / (s.b - s.a);
    return { pos: [p[0] + 1.35, p[1] + 2.0, p[2] + 6.6 - 0.6 * k], look: [p[0] + 1.2, p[1] + 1.8, p[2]], fov: 40, roll: 0.02 * Math.sin(f / 20) };
  }
  const [a, b] = CAMS[id - 1], k = ease((f - s.a) / (s.b - s.a)) * 0.85 + 0.15 * clamp01((f - s.a) / (s.b - s.a));
  const m = (p: V3, q: V3) => p.map((v, i) => v + (q[i] - v) * k) as V3;
  const c: Cam = { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * k, roll: 0 };
  if (id === 3) { const p = avionAt(3, f).pos; c.look = [p[0] * 0.5, Math.max(1.3, p[1] + 1.4), p[2] + 1.5]; }
  if (id === 4 && f >= KICK && f < KICK + 12) { const d = Math.exp(-(f - KICK) / 4) * 0.06; c.pos = [c.pos[0], c.pos[1] + d * Math.sin((f - KICK) * 2.3), c.pos[2]]; c.roll = d * 0.6 * Math.sin((f - KICK) * 1.9); }
  return c;
};
export const dofAt = (f: number) => { const id = shotAt(f).id; return { cInf: [0, 10, 0, 7, 0, 8, 0, 0][id - 1], focus: undefined as ((f: number) => V3) | undefined }; };
