// "La Guerra del Cerdo" (1859): timeline, positions, cameras and lens, timed to voice.mp3 (37.49 s).
export const FPS = 30;
export const TOTAL = 1125;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 160, light: "day" },      // hook: the pig munching a potato
  { id: 2, a: 160, b: 400, light: "day" },    // San Juan Island 1859, the farmer with the rifle
  { id: 3, a: 400, b: 474, light: "day" },    // the pig was British: Griffin by the Union flag
  { id: 4, a: 474, b: 540, light: "day" },    // US soldiers land on the beach
  { id: 5, a: 540, b: 611, light: "day" },    // British warships
  { id: 6, a: 611, b: 825, light: "day" },    // standoff: soldiers + cannons vs the fleet
  { id: 7, a: 825, b: 970, light: "day" },   // the admiral says no
  { id: 8, a: 970, b: 1043, light: "golden" },// two camps, 12 years
  { id: 9, a: 1043, b: TOTAL, light: "golden" },// the pig: the only loser
];
export const XFADE: Record<number, number> = {};
export const FLASHES = [160, 365, 970];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- places ----------------
export const HBC: V3 = [-40, 0, 0];
export const BEACH: V3 = [30, 0, 22];
export const DECK: V3 = [120, 2.2, 60];
export const CAMP: V3 = [-26, 0, -30];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const farmerWalk = (f: number) => { const k = clamp01((f - 262) / 75); return { pos: lerp3([0, 0, -6.6], [0.3, 0, -3.4], k), walking: k > 0 && k < 1 }; };
export const marchK = (f: number) => clamp01((f - 474) / 66);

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

const S1a = (f: number) => dolly([0.75, 0.55, 3.5], [0.28, 0.36, 0], pushK(f, 0, 0.0025), { fov: 36 });
const S1b = (f: number) => dolly([-0.7, 0.34, 3.1], [0.3, 0.38, 0], pushK(f, 69, 0.003), { fov: 36, roll: -0.04 });
const S2a = (f: number) => zoom([10, 5.5, 12], [-0.5, 1.2, -6], 44, pushK(f, 160, 0.002));
const S2b = (f: number) => dolly([-0.35, 0.6, 2.4], [0.3, 1.05, -3.6], pushK(f, 262, 0.0018), { fov: 40 });
const S2c = (f: number) => dolly([-0.5, 1.0, -0.4], [0.3, 1.2, -3.4], pushK(f, 350, 0.003, 0.006, 20), { fov: 38, roll: 0.03 });
const S3 = (f: number) => dolly([-39.5, 1.45, 3.4], [-40.25, 1.6, -0.6], pushK(f, 400, 0.0025, 0.006, 25), { fov: 40 });
const S4 = (f: number) => dolly([31.0, 1.25, 16.0], [30.1, 1.0, 22.0], pushK(f, 474, 0.003), { fov: 40 });
const S5 = (f: number) => { const x = 64 - (f - 540) * 0.06; return { pos: [x, 6, 30] as V3, look: [27, 3, 74] as V3, fov: 42 }; };
const S6a = (f: number) => dolly([11.5, 1.5, 17.5], [19.5, 1.0, 13.2], pushK(f, 611, 0.0022), { fov: 40 });
const S6b = (f: number) => zoom([8, 10, 2], [30, 0, 66], 44, pushK(f, 726, 0.0015));
const S7a = (f: number) => dolly([120.35, 3.25, 63.6], [120, 3.15, 60], pushK(f, 825, 0.0022), { fov: 40 });
const S7b = (f: number) => dolly([120.6, 3.85, 62.3], [120, 3.7, 60], pushK(f, 943, 0.0035), { fov: 36, roll: 0.04 });
const S8 = (f: number) => dolly([-26, 2.2, -18], [-26, 1.5, -30], pushK(f, 970, 0.0022), { fov: 40 });
const S9a = (f: number) => dolly([1.6, 1.3, 4.2], [0.1, 0.2, -0.6], pushK(f, 1043, 0.0025), { fov: 38 });
const S9b = (f: number) => dolly([0.8, 0.8, 2.4], [0.05, 0.1, -0.2], pushK(f, 1097, 0.004), { fov: 36, roll: 0.035 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 69, dur: 30, s: S1b }],
  2: [{ f: 160, s: S2a }, { f: 262, cut: true, s: S2b }, { f: 350, cut: true, s: S2c }],
  3: [{ f: 400, s: S3 }],
  4: [{ f: 474, s: S4 }],
  5: [{ f: 540, s: S5 }],
  6: [{ f: 611, s: S6a }, { f: 722, dur: 40, s: S6b }],
  7: [{ f: 825, s: S7a }, { f: 943, cut: true, s: S7b }],
  8: [{ f: 970, s: S8 }],
  9: [{ f: 1043, s: S9a }, { f: 1097, cut: true, s: S9b }],
};
const KICKS: [number, number][] = [[4.0, 0.6], [12.16, 1.0], [24.21, 0.6], [31.45, 0.8], [36.57, 0.7]];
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
  { f: 0, cInf: 13, focus: () => [0.05, 0.33, 0] },
  { f: 160, cInf: 0 },
  { f: 262, cInf: 8, focus: (f) => { const p = farmerWalk(f).pos; return [p[0], 1.3, p[2]]; } },
  { f: 350, cInf: 11, focus: () => [0.3, 1.3, -3.4] },
  { f: 400, cInf: 10, focus: () => [-40, 1.4, 0] },
  { f: 474, cInf: 8, focus: () => [30.2, 1.2, 22.5] },
  { f: 540, cInf: 0 },
  { f: 611, cInf: 7, focus: () => [17, 1.1, 13.5] },
  { f: 722, dur: 30, cInf: 0 },
  { f: 825, cInf: 10, focus: () => [120, 3.2, 60] },
  { f: 943, cInf: 14, focus: () => [120, 3.4, 60] },
  { f: 970, cInf: 5, focus: () => [-26, 1.2, -28] },
  { f: 1043, cInf: 9, focus: () => [0.1, 0.2, -0.6] },
  { f: 1097, cInf: 11, focus: () => [0.05, 0.1, -0.2] },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
