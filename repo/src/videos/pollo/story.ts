// "El pollo que vivió sin cabeza": timeline, cast positions, cameras and lens, timed to voice.mp3 (31.63 s).
export const FPS = 30;
export const TOTAL = 949;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 167, light: "day" },     // hook: the headless chicken, proud
  { id: 2, a: 167, b: 360, light: "day" },   // Colorado 1945, the farmer with the axe
  { id: 3, a: 360, b: 537, light: "day" },   // it gets up, walks, next day pecks
  { id: 4, a: 537, b: 746, light: "golden" },// why: dropper feeding at dusk
  { id: 5, a: 746, b: TOTAL, light: "day" }, // the fair: famous, pays the bills
];
export const XFADE: Record<number, number> = { 4: 8, 5: 8 };
export const FLASHES = [167, 468];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const FAIR: V3 = [60, 0, 0];
export const CRATE: V3 = [-7, 0, -4];
export const PEDESTAL: V3 = [60, 0, -1.5];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const FARMER_FROM: V3 = [7, 0, -8], FARMER_TO: V3 = [0.5, 0, -1.6];
export const farmerWalk = (f: number) => { const k = clamp01((f - 225) / 130); return { pos: lerp3(FARMER_FROM, FARMER_TO, k), walking: k > 0 && k < 1, k }; };
const CH_A: V3 = [0, 0, 0], CH_B: V3 = [-0.5, 0, 0.9];
export const chickenWalk = (f: number) => { const k = clamp01((f - 366) / 96); return { pos: lerp3(CH_A, CH_B, k), walking: k > 0 && k < 1 }; };

// ---------------- camera ----------------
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
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

const S1a = (f: number) => dolly([0.3, 0.55, 2.9], [0, 0.4, 0], pushK(f, 0, 0.0022), { fov: 36 });
const S1b = (f: number) => dolly([-0.9, 0.3, 2.3], [0, 0.42, 0], pushK(f, 86, 0.0025), { fov: 36, roll: -0.045 });
const S2a = (f: number) => zoom([5, 5, 15], [-3.5, 2.8, -12], 44, pushK(f, 167, 0.002));
const S2b = (f: number) => { const p = farmerWalk(f).pos; return dolly([p[0] + 4.6, 1.75, p[2] + 4.2], [p[0], 1.15, p[2]], pushK(f, 262, 0.0015), { fov: 40 }); };
const S3a = (f: number) => dolly([0.25, 1.1, 4.5], [0.05, 0.7, -0.4], pushK(f, 360, 0.0022, 0.005, 30), { fov: 40 });
const S3b = (f: number) => dolly([0.05, 0.35, 3.1], [-0.55, 0.22, 0.9], pushK(f, 468, 0.0025), { fov: 36, roll: 0.035 });
const S4a = (f: number) => dolly([-5.2, 1.35, 0.4], [-6.6, 0.95, -3.9], pushK(f, 537, 0.002), { fov: 40 });
const S4b = (f: number) => dolly([-6.55, 1.0, -2.2], [-7, 0.85, -4], pushK(f, 636, 0.0025), { fov: 36, roll: -0.04 });
const S5a = (f: number) => zoom([69, 5.5, 13], [59, 1.6, -2], 44, pushK(f, 746, 0.002));
const S5b = (f: number) => dolly([60.7, 1.35, 3.4], [60.6, 1.15, -1.2], pushK(f, 841, 0.002), { fov: 38 });
const S5c = (f: number) => dolly([61.3, 1.55, 1.6], [61.25, 1.45, -0.7], pushK(f, 885, 0.0025, 0.006, 30), { fov: 36, roll: 0.045 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 72, dur: 30, s: S1b }],
  2: [{ f: 167, s: S2a }, { f: 262, cut: true, s: S2b }],
  3: [{ f: 360, s: S3a }, { f: 468, cut: true, s: S3b }],
  4: [{ f: 530, s: S4a }, { f: 622, dur: 30, s: S4b }],
  5: [{ f: 740, s: S5a }, { f: 841, cut: true, s: S5b }, { f: 872, dur: 28, s: S5c }],
};
const KICKS: [number, number][] = [[12.06, 0.6], [29.49, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 13, focus: () => [0, 0.4, 0] },
  { f: 167, cInf: 0 },
  { f: 262, cInf: 8, focus: (f) => { const p = farmerWalk(f).pos; return [p[0], 1.5, p[2]]; } },
  { f: 360, cInf: 10, focus: () => [0.2, 0.8, -0.5] },
  { f: 468, cInf: 15, focus: () => [-0.5, 0.25, 0.9] },
  { f: 537, cInf: 10, focus: () => [-6.6, 1.0, -3.9] },
  { f: 622, dur: 30, cInf: 14, focus: () => [-7, 0.85, -4] },
  { f: 746, cInf: 0 },
  { f: 841, cInf: 11, focus: () => [61.25, 1.5, -0.7] },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
