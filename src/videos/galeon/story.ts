// "El galeón San José": tomas al ritmo de voice.mp3 (provisional hasta tener la voz).
export const FPS = 30;
export const TOTAL = 1118;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// 1 lancha + moneda · 2 cubierta con el cofre · 3 explosión · 4 bote · 5 buzos en el fondo · 6 robot · 7 celebración en el barco de la Armada · 8 pelea en el muelle · 9 lancha final
export const CUTS = [0, 157, 342, 497, 618, 712, 810, 859, 975, TOTAL];
const LUZ: [Light, number][] = [["day", 0], ["day", 1], ["day", 2], ["day", 2], ["night", 3], ["night", 3], ["day", 4], ["day", 0], ["day", 0]];
export const SHOTS: ShotDef[] = LUZ.map(([light, scene], i) => ({ id: i + 1, a: CUTS[i], b: CUTS[i + 1], light, scene }));
export const XFADE: Record<number, number> = {};
export const FLASHES = [CUTS[2] + 55, CUTS[4], CUTS[5]];
export const EXPLOTA = CUTS[2] + 55;
export const k01 = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) { const x = XFADE[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
type K = { pos: V3; look: V3; fov: number };
const A = (pos: V3, look: V3, fov = 40): K => ({ pos, look, fov });
const CAMS: [K, K][] = [
  [A([0.1, 1.55, 1.2], [0.1, 1.05, -3], 40), A([0.1, 1.5, 0.55], [0.1, 1.05, -3], 40)],
  [A([0.1, 1.55, 0.9], [0.1, 1.15, -3.5], 42), A([0.1, 1.5, 0.2], [0.1, 1.15, -3.5], 42)],
  [A([4, 4, 16], [0, 7, -34], 42), A([2, 3.6, 9], [0, 6, -34], 42)],
  [A([0.25, 1.65, 0.8], [0, 1.0, -5], 42), A([0.2, 1.6, 0.2], [0, 1.0, -5], 42)],
  [A([0.2, 1.5, 1.6], [0, 0.9, -5], 42), A([0.1, 1.45, 0.9], [0, 0.9, -5], 42)],
  [A([1.8, 2.2, 3.2], [0, 0.8, -7], 44), A([1.0, 1.6, 0.8], [0, 0.4, -7.5], 44)],
  [A([0.1, 1.65, 0.9], [0.1, 1.1, -4.2], 42), A([0.1, 1.6, 0.3], [0.1, 1.1, -4.2], 42)],
  [A([8, 1.95, 1.0], [8, 1.3, -4.1], 42), A([8, 1.9, 0.3], [8, 1.3, -4.1], 42)],
  [A([0.1, 1.5, 0.55], [0.1, 1.05, -3], 40), A([0.1, 1.55, 1.2], [0.1, 1.0, -3], 40)],
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], [a, b] = CAMS[id - 1], k = ease((f - s.a) / (s.b - s.a)) * 0.85 + 0.15 * clamp01((f - s.a) / (s.b - s.a));
  const m = (p: V3, q: V3) => p.map((v, i) => v + (q[i] - v) * k) as V3;
  return { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * k, roll: 0 };
};
export const dofAt = (f: number) => { const id = shotAt(f).id; return { cInf: [13, 9, 0, 0, 0, 6, 0, 0, 13][id - 1], focus: undefined as ((f: number) => V3) | undefined }; };
/** robot: baja desde arriba y avanza hacia los cañones */
export const robotAt = (f: number): V3 => { if (f < CUTS[5]) return [0, 60, -8]; const s = SHOTS[5], k = ease(k01(f, s.a, s.b - 30)); return [0.2 - 0.2 * k, 5.2 - 3.6 * k, -1.5 - 4.8 * k]; };
