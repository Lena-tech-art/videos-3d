// Muestra de volumen: 3 tomas de 90 f en el patio (opción 1 sombreado, 2 capas, 3 figura 3D); la cámara gira alrededor de Byron.
export const FPS = 30;
export const SHOT = 90;
export const TOTAL = SHOT * 3;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const SHOTS: ShotDef[] = [0, 1, 2].map((i) => ({ id: i + 1, a: i * SHOT, b: (i + 1) * SHOT, light: "day" as Light, scene: 0 }));
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [SHOT, SHOT * 2];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number) => [{ id: shotAt(f).id, alpha: 1 }];
export const arrive = (_f: number) => ({ bear: [0, 0, 0] as V3, byron: [0, 0, 0] as V3, walking: false });
export const stroll = arrive, leave = arrive;
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const BY: V3 = [0, 0, -2.4];
export const camAt = (id: number, f: number): Cam => {
  const k = (f - SHOTS[id - 1].a) / SHOT, sm = k * k * (3 - 2 * k), a = -0.75 + 1.5 * sm, d = 3.4;
  return { pos: [BY[0] + Math.sin(a) * d, 1.35, BY[2] + Math.cos(a) * d], look: [BY[0], 1.05, BY[2]], fov: 40, roll: 0 };
};
export const dofAt = (_f: number) => ({ cInf: 8, focus: (_g?: number) => [BY[0], 1.1, BY[2]] as V3 });
