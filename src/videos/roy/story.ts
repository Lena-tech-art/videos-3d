// "Roy Sullivan, el guardabosques de los siete rayos": tomas al ritmo de voice.mp3 (58,44 s).
export const FPS = 30;
export const TOTAL = 1754;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number; storm: boolean };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const CUTS = [0, 152, 237, 344, 533, 679, 743, 807, 993, 1059, 1159, 1312, 1481, 1610, 1696, TOTAL];
const LUZ: [Light, number, boolean][] = [["day", 0, true], ["day", 0, false], ["day", 0, false], ["day", 1, true], ["day", 2, true], ["day", 3, false], ["day", 4, true],
  ["day", 2, true], ["day", 2, true], ["day", 0, true], ["day", 5, true], ["day", 5, true], ["day", 0, false], ["day", 0, true], ["golden", 0, false]];
export const SHOTS: ShotDef[] = LUZ.map(([light, scene, storm], i) => ({ id: i + 1, a: CUTS[i], b: CUTS[i + 1], light, scene, storm }));
export const XFADE: Record<number, number> = { 15: 10 };
/** rayos: [toma, fotograma, punto de impacto, desde dónde sale (relativo)] */
export const k01 = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const sm = (x: number) => x * x * (3 - 2 * x);
// posiciones que dependen del tiempo
export const camionetaX = (id: number, f: number) => id === 5 ? -3.6 + 6.2 * k01(f, 533, 679) - 1.2 * sm(k01(f, 600, 679)) : id === 8 ? -5 + 5 * sm(k01(f, 807, 900)) : 0;
export const royRun4 = (f: number): V3 => [1.3 - 0.7 * k01(f, 344, 400), 0, -11.6 + 3.0 * k01(f, 344, 400)];
export const royRun10 = (f: number): V3 => [0, 0, -9 + 6.4 * k01(f, 1059, 1124)];
export const osoX = (f: number) => f < 1420 ? -3.6 + 2.3 * k01(f, 1312, 1385) : -1.3 - 3 * k01(f, 1425, 1481);
export const BOLTS: { f: number; to: V3; from?: V3 }[] = [
  { f: 44, to: [2, 10.5, -20] }, { f: 118, to: [2, 10.5, -20] },
  { f: 402, to: [0.6, 1.9, -8.6] },
  { f: 586, to: [0.9, 7.6, -6.4] },
  { f: 697, to: [1.9, 6.1, -6.2] }, { f: 700, to: [-0.35, 1.5, -2.2], from: [1.9, 5.7, -5.95] },
  { f: 760, to: [-0.6, 0, -14] },
  { f: 968, to: [1.2, 1.9, -1.5] },
  { f: 1128, to: [0, 1.9, -2.6] },
  { f: 1272, to: [-0.6, 1.9, -1.9] },
];
export const FLASHES = [152, 44, 118, 402, 586, 697, 760, 968, 1128, 1272];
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
  [A([-0.6, 1.5, 7], [1.8, 6.5, -20], 44), A([-0.4, 1.6, 5.6], [1.9, 7, -20], 44)],
  [A([0, 1.55, 1.6], [0, 1.3, -2], 40), A([0, 1.55, 1.0], [0, 1.3, -2], 40)],
  [A([0.2, 1.6, 3.0], [0, 1.2, -4], 40), A([-0.1, 1.6, 2.5], [0, 1.2, -4], 40)],
  [A([-0.6, 1.5, 1.5], [0.8, 5.2, -12], 44), A([-0.5, 1.5, 0.3], [0.7, 4.6, -12], 44)],
  [A([0, 1.6, 4.2], [0, 1.3, -3], 40), A([0, 1.6, 3.8], [0, 1.3, -3], 40)],
  [A([0.4, 1.5, 2.6], [0.6, 2.7, -5], 44), A([0.3, 1.5, 2.1], [0.6, 2.7, -5], 44)],
  [A([0, 1.6, 1.4], [0, 1.25, -2.5], 40), A([0, 1.6, 0.9], [0, 1.25, -2.5], 40)],
  [A([0, 1.7, 4.4], [0, 1.6, -3], 42), A([0, 1.7, 3.9], [0, 1.6, -3], 42)],
  [A([1.1, 1.6, 1.4], [1.2, 1.25, -2], 40), A([1.2, 1.6, 0.9], [1.2, 1.25, -2], 40)],
  [A([0, 1.6, 1.9], [0, 1.6, -6], 40), A([0, 1.6, 1.3], [0, 1.4, -6], 40)],
  [A([-2.4, 1.5, 1.6], [0.6, 1.2, -4], 40), A([-2.2, 1.55, 1.1], [0.6, 1.2, -4], 40)],
  [A([-1.1, 1.55, 2.6], [-1.2, 1.0, -2.4], 42), A([-1.3, 1.55, 2.1], [-1.2, 1.0, -2.4], 42)],
  [A([1.3, 1.5, 1.3], [0, 1.25, -2], 40), A([1.0, 1.5, 0.8], [0, 1.25, -2], 40)],
  [A([0, 1.25, 2.2], [0, 2.0, -2.2], 42), A([0, 1.3, 1.6], [0, 2.0, -2.2], 42)],
  [A([0, 1.6, 3.2], [0, 1.4, -3], 40), A([0.3, 1.6, 2.7], [0.2, 1.4, -3], 40)],
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], [a, b] = CAMS[id - 1], k = ease((f - s.a) / (s.b - s.a)) * 0.85 + 0.15 * clamp01((f - s.a) / (s.b - s.a));
  const m = (p: V3, q: V3) => p.map((v, i) => v + (q[i] - v) * k) as V3;
  const c = { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * k, roll: 0 };
  if (id === 4) c.look[1] = 7.8 - 4.2 * sm(k01(f, 350, 398));
  if (id === 5 || id === 8) { const tx = camionetaX(id, f) + 0.9; c.pos[0] += tx; c.look[0] += tx; }
  return c;
};
export const dofAt = (f: number) => { const id = shotAt(f).id; return { cInf: [0, 9, 6, 4, 4, 6, 9, 4, 9, 6, 6, 6, 9, 8, 5][id - 1], focus: undefined as ((f: number) => V3) | undefined }; };
