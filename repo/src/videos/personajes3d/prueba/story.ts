// Prueba final de la fase 4 (9 s): Byron pasea a su oso con la cadena por el patio del colegio.
// Toma 1 (0-134): vienen caminando hacia la cámara desde el portón; la cámara retrocede con ellos.
// Toma 2 (135-269): cámara detrás de ellos; adelante el profesor y tres estudiantes conversan, se voltean de golpe,
// se asustan y retroceden; Byron y el oso frenan y el oso voltea la cabeza hacia la cámara con cara pícara.
import type { Cara3D } from "../byron3d";
import { giro } from "../byron3d";
import type { CaraOso } from "../oso3d";
export const FPS = 30;
export const TOTAL = 270;
export const CUT = 135;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const SHOTS: ShotDef[] = [{ id: 1, a: 0, b: CUT, light: "day", scene: 0 }, { id: 2, a: CUT, b: TOTAL, light: "day", scene: 0 }];
export const XFADE: Record<number, number> = {};
export const FLASHES: number[] = [];
export const shotAt = (f: number) => SHOTS[f < CUT ? 0 : 1];
export const layersAt = (f: number) => [{ id: shotAt(f).id, alpha: 1 }];
export const arrive = (_f: number) => ({ bear: [0, 0, 0] as V3, byron: [0, 0, 0] as V3, walking: false });
export const stroll = arrive, leave = arrive;
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, f: number) => { const k = clamp01((f - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---------- Byron y el oso: caminan hacia +z a 0,9 m/s y frenan entre 222 y 246 ----------
const V = 0.9 / FPS, Z0 = -12.2, STOP_A = 222, STOP_B = 246;
const dist = (f: number) => { // integral de la velocidad (1 hasta STOP_A, baja a 0 en STOP_B)
  const g = Math.min(f, STOP_A), u = Math.min(STOP_B - STOP_A, Math.max(0, f - STOP_A));
  return V * (g + u - (u * u) / (2 * (STOP_B - STOP_A)));
};
const walkK = (f: number) => (f < STOP_A ? 1 : f < STOP_B ? 1 - (f - STOP_A) / (STOP_B - STOP_A) : 0);
const BLINKS = (list: number[], f: number) => list.some((a) => f >= a && f < a + 3);

export const byronAt = (f: number) => {
  const z = Z0 + dist(f), walk = walkK(f);
  const cara: Cara3D = f < 172 ? "sly" : "grin";
  return { pos: [-0.5, 0, z] as V3, yaw: 0.04 * Math.sin(f / 37), look: f >= CUT && f < 250 ? 0.12 * ss(160, 175, f) : 0, swing: 0, walk, cara, blink: BLINKS([52, 118, 196, 258], f), t: f / FPS,
    mano: (f < CUT ? 1 : 0) as 0 | 1 };
};
export const osoAt = (f: number) => {
  const z = Z0 + 0.25 + dist(f), walk = walkK(f);
  // en la toma 2 voltea la cabeza hacia la cámara (atrás a su derecha) con cara pícara
  const look = f < CUT ? 0.15 * Math.sin(f / 22) : 1.7 * giro(240, 262, f, "normal");
  const yaw = 0.95 * giro(232, 260, f, "normal"), turning = f >= 234 && f < 260 ? 0.35 : 0;
  const cara: CaraOso = f >= 236 ? "picara" : "contenta";
  return { pos: [0.42, 0, z] as V3, yaw, walk: Math.max(walk, turning), look, nod: f >= 246 ? -0.08 : 0, cara, blink: BLINKS([30, 96, 184, 262], f), t: f / FPS + 0.3 };
};

// ---------- profesor y estudiantes (solo en la toma 2): conversan, se voltean de golpe, se asustan y retroceden ----------
export const GENTE = [
  { x: -0.35, z: -1.15, yaw0: Math.PI + 1.3, giroA: 150 }, // profesor
  { x: 0.4, z: -1.35, yaw0: Math.PI - 1.1, giroA: 153 },
  { x: -1.1, z: -1.5, yaw0: Math.PI - 0.8, giroA: 156 },
  { x: 1.1, z: -1.65, yaw0: Math.PI + 0.9, giroA: 159 },
];
export const genteAt = (i: number, f: number) => {
  const p = GENTE[i];
  const yawT = (g: number) => p.yaw0 + (Math.PI - p.yaw0) * giro(p.giroA, p.giroA + 16, g, "sorpresa");
  const yaw = yawT(f), look = Math.max(-0.5, Math.min(0.5, (yawT(f + 5) - yaw) * 1.6)), swing = (yawT(f - 2) - yawT(f - 6)) / 4;
  // retroceden 0,7 m entre 176 y 236 (pasitos), con un temblor chiquito
  const back = 0.7 * ss(176 + i * 3, 236 + i * 3, f);
  const moving = f >= 176 + i * 3 && f < 236 + i * 3;
  const turnSteps = Math.min(0.4, Math.abs(yawT(f + 1) - yaw) * 3.2);
  const walk = Math.max(moving ? 0.45 : 0, turnSteps);
  const scared = f >= p.giroA + 6;
  const tiembla = scared ? 0.006 * Math.sin(f * 2.7 + i) : 0;
  const cara: Cara3D = !scared ? (i === 0 ? "stern" : i === 2 ? "grin" : "neutral") : i === 0 ? "shock" : "scared";
  return { pos: [p.x + tiembla, 0, p.z + back] as V3, yaw, look, swing, walk, cara, blink: BLINKS([140 + i * 7, 205 + i * 5], f), t: f / FPS + i * 0.37 };
};

// ---------- cámaras ----------
export const camAt = (id: number, f: number): Cam => {
  const bz = byronAt(f).pos[2];
  if (id === 1) { const k = f / CUT; return { pos: [2.9 - 0.2 * k, 1.35, bz + 4.4 - 0.3 * k], look: [-0.05, 0.9, bz], fov: 40, roll: 0 }; }
  const k = (f - CUT) / (TOTAL - CUT);
  return { pos: [0.02, 3.0, Math.min(bz, -6.0) - 3.4 + 0.35 * k], look: [0.0, 0.55, -1.6], fov: 48, roll: 0 };
};
export const dofAt = (f: number) => ({ cInf: f < CUT ? 6 : 3, focus: (_g?: number) => (f < CUT ? [0, 1.0, byronAt(f).pos[2]] : [0.1, 1.2, -1.6]) as V3 });
