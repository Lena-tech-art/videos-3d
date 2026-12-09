// "El florero de Llorente": tomas al ritmo de voice.mp3 (35,24 s).
export const FPS = 30;
export const TOTAL = 1057;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// 1 florero · 2 piden el florero · 3 "no" · 4 plaza · 5 virrey de noche · 6 plan la noche anterior · 7 plan B con Caldas · 8 florero final
const CUTS = [0, 168, 369, 402, 551, 677, 763, 932, TOTAL];
const LUZ: [Light, number][] = [["day", 0], ["day", 0], ["day", 0], ["day", 1], ["night", 2], ["night", 3], ["day", 0], ["day", 0]];
export const SHOTS: ShotDef[] = LUZ.map(([light, scene], i) => ({ id: i + 1, a: CUTS[i], b: CUTS[i + 1], light, scene }));
export const XFADE: Record<number, number> = {};
export const FLASHES = [168, 551, 677];
export const FLORERO: V3 = [0.2, 1.2, -1.65];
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
  [A([0.2, 1.32, -0.35], [0.2, 1.2, -1.65], 40), A([0.2, 1.3, -0.75], [0.2, 1.2, -1.65], 40)],
  [A([0.05, 2.35, 2.3], [0.05, 1.2, -2], 42), A([0.05, 2.3, 1.8], [0.05, 1.2, -2], 42)],
  [A([0.45, 1.72, 0.5], [0.45, 1.5, -2.4], 40), A([0.45, 1.72, 0.25], [0.45, 1.5, -2.4], 40)],
  [A([0.3, 1.6, 1.6], [0, 1.4, -4], 42), A([0, 1.6, 0.9], [0, 1.4, -4], 42)],
  [A([0, 1.7, 2.3], [0, 1.3, -2], 44), A([0, 1.7, 1.8], [0, 1.3, -2], 44)],
  [A([1.5, 1.75, 1.7], [1.5, 1.2, -2], 44), A([1.5, 1.75, 1.2], [1.5, 1.2, -2], 44)],
  [A([0.6, 1.6, -0.6], [0.75, 1.4, 4], 42), A([0.6, 1.6, -0.15], [0.75, 1.4, 4], 42)],
  [A([0.2, 1.3, -0.8], [0.2, 1.2, -1.65], 40), A([0.2, 1.36, -0.3], [0.2, 1.2, -1.65], 40)],
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], [a, b] = CAMS[id - 1], k = ease((f - s.a) / (s.b - s.a)) * 0.85 + 0.15 * clamp01((f - s.a) / (s.b - s.a));
  const m = (p: V3, q: V3) => p.map((v, i) => v + (q[i] - v) * k) as V3;
  return { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * k, roll: 0 };
};
export const dofAt = (f: number) => { const id = shotAt(f).id; return { cInf: [14, 8, 13, 9, 0, 0, 7, 14][id - 1], focus: undefined as ((f: number) => V3) | undefined }; };
