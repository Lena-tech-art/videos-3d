// "El robo de la Mona Lisa": tomas y cámaras al ritmo de voice.mp3 (54,99 s).
export const FPS = 30;
export const TOTAL = 1650;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const CUTS = [0, 137, 303, 468, 569, 702, 818, 950, 1081, 1189, 1386, 1508, TOTAL];
const LUZ: [Light, number][] = [["day", 0], ["day", 0], ["day", 0], ["night", 1], ["day", 0], ["day", 0], ["day", 0], ["day", 0], ["day", 0], ["day", 2], ["day", 0], ["day", 0]];
export const SHOTS: ShotDef[] = LUZ.map(([light, scene], i) => ({ id: i + 1, a: CUTS[i], b: CUTS[i + 1], light, scene }));
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 10: 8 };
export const FLASHES = [137, 950];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) { const x = XFADE[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
type K = { pos: V3; look: V3; fov: number };
const A = (pos: V3, look: V3, fov = 40): K => ({ pos, look, fov });
// cada toma: cámara de entrada y de salida (siempre en movimiento)
const CAMS: [K, K][] = [
  [A([0, 1.95, 0.1], [0, 1.93, -3.9], 36), A([0.01, 1.9, -2.1], [0.01, 1.9, -3.9], 36)],
  [A([0.1, 1.9, 4.2], [0, 1.35, -2.6], 40), A([-0.1, 1.85, 3.5], [0, 1.35, -2.6], 40)],
  [A([0, 1.7, 3.6], [0, 1.15, -1.6], 40), A([0, 1.65, 3.1], [0, 1.15, -1.6], 40)],
  [A([0.25, 1.55, 2.9], [0.05, 1.2, -2.2], 40), A([0.1, 1.5, 2.1], [0.05, 1.25, -2.2], 40)],
  [A([0.3, 1.7, 1.7], [0, 1.45, -3.3], 40), A([0.2, 1.7, 1.2], [0, 1.45, -3.3], 40)],
  [A([0, 1.7, 3.4], [0, 1.15, -2], 40), A([0.1, 1.65, 2.9], [0, 1.15, -2], 40)],
  [A([-0.2, 1.7, 1.9], [-0.2, 1.35, -3.2], 40), A([-0.2, 1.7, 1.4], [-0.2, 1.35, -3.2], 40)],
  [A([0, 1.65, 2.9], [0, 1.3, -2.6], 40), A([0, 1.6, 2.3], [0, 1.3, -2.6], 40)],
  [A([1.5, 2.3, 4.2], [-0.15, 1.15, -2.4], 42), A([0.8, 2.2, 3.7], [-0.2, 1.2, -2.6], 42)],
  [A([0, 1.7, 3.6], [0, 1.2, -2], 40), A([0, 1.65, 3.0], [0, 1.2, -2], 40)],
  [A([0, 2.35, 2.3], [0, 1.4, -3], 40), A([0, 2.25, 1.6], [0, 1.55, -3.5], 40)],
  [A([0.1, 1.8, 2.3], [0, 1.45, -3.6], 40), A([0, 1.9, 1.2], [0, 1.75, -3.9], 40)],
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], [a, b] = CAMS[id - 1], k = ease((f - s.a) / (s.b - s.a)) * 0.85 + 0.15 * clamp01((f - s.a) / (s.b - s.a));
  const m = (p: V3, q: V3) => p.map((v, i) => v + (q[i] - v) * k) as V3;
  return { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * k, roll: 0 };
};
export const dofAt = (f: number) => { const id = shotAt(f).id; return { cInf: [0, 7, 8, 9, 6, 8, 7, 8, 6, 7, 5, 0][id - 1], focus: undefined as ((f: number) => V3) | undefined }; };
