// Muestra de escenarios de época: una toma de 2,5 s por escenario (para fotos de prueba y como plantilla).
export const FPS = 30;
export const SHOT_LEN = 75;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const LIGHT: Light[] = ["day", "day", "day", "day", "day", "golden", "night"];
export const SHOTS: ShotDef[] = LIGHT.map((light, i) => ({ id: i + 1, a: i * SHOT_LEN, b: (i + 1) * SHOT_LEN, light }));
export const TOTAL = SHOTS.length * SHOT_LEN;
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, fov = 40, roll = 0): Cam =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, fov, roll });
/** cámara de cada escenario: [posición, mira a, fov] */
export const CAM0: [V3, V3, number][] = [
  [[0.4, 1.6, 0.9], [0.1, 1.55, -4.4], 42],   // palacio
  [[0.2, 1.5, 2.6], [0.1, 1.25, -2.2], 42], // cuarto antiguo
  [[0.3, 1.6, 3.6], [0, 1.3, -3.4], 42],   // mercado
  [[0.4, 1.5, 3.4], [0, 1.5, -5], 42],     // campo de batalla
  [[0.3, 1.5, 3.8], [0, 1.6, -5], 42],     // aldea
  [[0.6, 1.3, 4.0], [0, 3.2, -14], 42],    // castillo
  [[0.2, 1.4, 3.0], [0, 1.3, -3], 42],     // bosque de noche
];
export const camAt = (id: number, f: number): Cam => {
  const [p, l, fov] = CAM0[id - 1];
  return dolly(p, l, pushK(f, SHOTS[id - 1].a, 0.0022), fov);
};
export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  return { cInf: id === 6 ? 4 : 7, focus: (_f?: number) => [0, 1.3, id === 6 ? -1.6 : -1.4] as V3 };
};
