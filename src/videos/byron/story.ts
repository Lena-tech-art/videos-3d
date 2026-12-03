// "Lord Byron y su oso": tomas, posiciones y cámaras, al ritmo de voice.mp3 (31,63 s).
export const FPS = 30;
export const TOTAL = 949;
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 79, light: "day", scene: 0 },      // prohibían los perros: profesor y letrero
  { id: 2, a: 79, b: 235, light: "day", scene: 0 },    // llega Byron con el oso / sí, un oso de verdad
  { id: 3, a: 235, b: 382, light: "day", scene: 0 },   // Lord Byron, 1807
  { id: 4, a: 382, b: 578, light: "day", scene: 1 },   // su cuarto / el profesor revisa las reglas
  { id: 5, a: 578, b: 712, light: "day", scene: 0 },   // dicen que lo paseaba con cadena
  { id: 6, a: 712, b: 892, light: "golden", scene: 0 },// qué hacer con el oso / que se presente para profesor
  { id: 7, a: 892, b: TOTAL, light: "golden", scene: 0 }, // sígueme
];
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 6: 8 };
export const FLASHES = [79, 168];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- recorridos ----------------
/** llegada (toma 2): el oso adelante, Byron un paso atrás con la cadena corta */
const BEAR_IN_A: V3 = [2.6, 0, -9], BEAR_IN_B: V3 = [-0.35, 0, -3.4];
export const arrive = (f: number) => {
  const k = clamp01((f - 79) / 88), bear = lerp3(BEAR_IN_A, BEAR_IN_B, k);
  return { bear, byron: [bear[0] - 0.22, 0, bear[2] - 0.55] as V3, walking: k > 0 && k < 1 };
};
/** paseo (toma 5): de izquierda a derecha por el patio */
export const stroll = (f: number) => {
  const k = clamp01((f - 572) / 140), bear = lerp3([-1.5, 0, -2.6], [1.3, 0, -2.6], k);
  return { bear, byron: [bear[0] + 0.22, 0, bear[2] - 0.55] as V3, walking: true };
};
/** final (toma 7): se van caminando hacia la izquierda, lejos */
export const leave = (f: number) => {
  const k = clamp01((f - 892) / 57), bear = lerp3([0.9, 0, -6], [-0.4, 0, -6], k);
  return { bear, byron: [bear[0] - 0.22, 0, bear[2] - 0.55] as V3, walking: true };
};

// ---------------- cámara ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const S1 = (f: number) => dolly([0.35, 1.45, 2.6], [0.1, 1.3, -1.8], pushK(f, 0, 0.003), { fov: 40 });
const S2a = (f: number) => dolly([0.4, 1.5, 3.2], [0.4, 1.2, -6], pushK(f, 79, 0.0025), { fov: 42 });
const S2b = (f: number) => dolly([-0.3, 0.8, -1.3], [-0.75, 0.62, -3.4], pushK(f, 168, 0.003), { fov: 38, roll: -0.04 });
const S3 = (f: number) => { const b = arrive(234).byron; return dolly([b[0] + 0.3, 1.45, b[2] + 2.2], [b[0], 1.58, b[2]], pushK(f, 235, 0.0022), { fov: 38 }); };
const S4a = (f: number) => dolly([0.25, 1.45, 2.4], [0.1, 1.15, -2.0], pushK(f, 382, 0.0025), { fov: 42 });
const S4b = (f: number) => dolly([-0.2, 1.5, 1.4], [0.0, 1.35, -1.2], pushK(f, 441, 0.0022), { fov: 38, roll: 0.03 });
const S5a = (f: number) => { const p = stroll(f).bear; return dolly([p[0] * 0.6, 1.25, 1.6], [p[0] * 0.6 - 0.1, 0.95, -2.6], pushK(f, 578, 0.002), { fov: 42 }); };
const S5b = (f: number) => { const p = stroll(f).bear; return dolly([p[0] + 0.5, 1.0, 0.3], [p[0] + 0.2, 0.95, -2.6], pushK(f, 679, 0.003), { fov: 40, roll: 0.03 }); };
const S6a = (f: number) => dolly([0.3, 1.45, 2.2], [0.1, 1.25, -2.4], pushK(f, 712, 0.0022), { fov: 40 });
const S6b = (f: number) => dolly([0.25, 0.85, -0.3], [0.15, 0.72, -2.0], pushK(f, 827, 0.003), { fov: 36, roll: -0.035 });
const S7 = (f: number) => dolly([0.6, 2.4, 5.5], [0, 1.6, -8], pushK(f, 892, 0.002), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 79, s: S2a }, { f: 168, cut: true, s: S2b }],
  3: [{ f: 235, s: S3 }],
  4: [{ f: 382, s: S4a }, { f: 441, cut: true, s: S4b }],
  5: [{ f: 578, s: S5a }, { f: 679, cut: true, s: S5b }],
  6: [{ f: 712, s: S6a }, { f: 827, cut: true, s: S6b }],
  7: [{ f: 892, s: S7 }],
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- desenfoque ----------------
type Dof = { f: number; cInf: number; dur?: number; focus?: (f: number) => V3 };
const DOF: Dof[] = [
  { f: 0, cInf: 9, focus: () => [-0.2, 1.4, -1.2] },
  { f: 79, cInf: 0 },
  { f: 168, cInf: 14, focus: (f) => [arrive(f).bear[0] - 0.45, 0.6, arrive(f).bear[2]] },
  { f: 235, cInf: 13, focus: () => { const b = arrive(234).byron; return [b[0], 1.35, b[2]]; } },
  { f: 382, cInf: 8, focus: () => [-0.35, 1.2, -1.1] },
  { f: 441, cInf: 11, focus: () => [-0.3, 1.35, -1.0] },
  { f: 578, cInf: 8, focus: (f) => stroll(f).bear },
  { f: 679, cInf: 10, focus: (f) => [stroll(f).bear[0] + 0.3, 0.6, -2.6] },
  { f: 712, cInf: 9, focus: () => [-0.4, 1.3, -1.6] },
  { f: 827, cInf: 14, focus: () => [0.15, 0.7, -2.0] },
  { f: 892, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  return { cInf: DOF[i].cInf, focus: DOF[i].focus };
};
