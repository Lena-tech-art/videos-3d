// Clip de prueba de la fase 2: Byron 3D camina por el patio con el pergamino y la cadena, se detiene, gira tranquilo a un lado (giro normal),
// se voltea de golpe al otro lado sorprendido (giro de sorpresa) y vuelve tranquilo a mirar a la cámara; cambia de cara y parpadea.
import type { Cara3D } from "../byron3d";
import { giro } from "../byron3d";
export const FPS = 30;
export const TOTAL = 180;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const SHOTS: ShotDef[] = [{ id: 1, a: 0, b: TOTAL, light: "day", scene: 0 }];
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
export const shotAt = (_f: number) => SHOTS[0];
export const layersAt = (_f: number) => [{ id: 1, alpha: 1 }];
export const arrive = (_f: number) => ({ bear: [0, 0, 0] as V3, byron: [0, 0, 0] as V3, walking: false });
export const stroll = arrive, leave = arrive;
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, f: number) => { const k = clamp01((f - a) / (b - a)); return k * k * (3 - 2 * k); };
const A: V3 = [1.2, 0, -6.2], B: V3 = [0.1, 0, -3.6];
const WALK_END = 84;
const HEAD: number = Math.atan2(B[0] - A[0], B[2] - A[2]); // hacia dónde camina

/** estado de Byron en el fotograma f */
export const byronAt = (f: number) => {
  // avanza con velocidad constante y frena al final (la distancia es la integral del paso)
  const f1 = WALK_END - 12, u = Math.min(12, Math.max(0, f - f1));
  const kk = clamp01((Math.min(f, f1) + u - (u * u) / 24) / (f1 + 6));
  const pos: V3 = [A[0] + (B[0] - A[0]) * kk, 0, A[2] + (B[2] - A[2]) * kk];
  const walk = f < WALK_END - 12 ? 1 : f < WALK_END ? (WALK_END - f) / 12 : 0;
  // giros: primero la cabeza, luego el cuerpo
  const front = 0.22;
  const yawT = (g: number) => HEAD + (front - HEAD) * ss(84, 94, g) + (1.25 - front) * giro(96, 126, g, "normal") + (-1.25 - 1.25) * giro(130, 146, g, "sorpresa") + (front + 1.25) * giro(150, 176, g, "normal");
  const yaw = yawT(f), look = Math.max(-0.5, Math.min(0.5, (yawT(f + 5) - yaw) * 1.6));
  const swing = (yawT(f - 2) - yawT(f - 6)) / 4;
  const turnSteps = Math.min(0.4, Math.abs(yawT(f + 1) - yaw) * 3.2);
  const walkAll = Math.max(walk, turnSteps);
  let cara: Cara3D = "sly";
  if (f >= 131 && f < 152) cara = "shock"; else if (f >= 152 && f < 176) cara = "grin";
  const blink = [40, 41, 42, 112, 113, 114, 160, 161, 162, 177, 178, 179].includes(f);
  return { pos, yaw, look, swing, walk: walkAll, cara, blink, t: f / FPS };
};

export const camAt = (_id: number, f: number): Cam => {
  const b = byronAt(f).pos, k = f / TOTAL;
  return { pos: [0.55 + 0.25 * k, 1.3, -0.15 - 0.25 * k], look: [b[0] * 0.8 + 0.06, 0.92, b[2]], fov: 40, roll: 0 };
};
export const dofAt = (f: number) => ({ cInf: 6, focus: (_g?: number) => { const b = byronAt(f).pos; return [b[0], 1.0, b[2]] as V3; } });
