# Agrega la luz "night" (noche de luna) al motor: lights.ts y grade.ts. Uso: python3 noche_patch.py src/videos/bridge
import sys, os
d = sys.argv[1] if len(sys.argv) > 1 else 'src/videos/bridge'
def patch(fn, pairs):
    p = os.path.join(d, fn); s = open(p).read()
    if '"night"' in s: return
    for a, b in pairs:
        assert a in s, (fn, a[:60]); s = s.replace(a, b, 1)
    open(p, 'w').write(s)

patch('lights.ts', [
 ('export const LIGHTS: Record<"day" | "golden", LightPreset> = {', '''export const LIGHTS: Record<"day" | "golden" | "night", LightPreset> = {
  night: {
    az: 12, el: 16,
    lit: [0.62, 0.74, 1.15], shade: [0.1, 0.12, 0.26], lift: [0.03, 0.05, 0.13], lambert: 0.4, sideK: 0.8, term: 0.12,
    charTint: [0.66, 0.74, 0.98], charShade: 0.84, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.75, 0.8, 1.0],
    blob: [0.5, 0.52, 0.7], actorShadow: false,
    top: "#0d1430", hor: "#2a3a66", skyCurve: [0.0, 0.5, 0.8], fog: "#1c2a50", fogNear: 12, fogFar: 140, sunDisc: "#f4f1dc",
    sunCol: "#a9c0ff", sunI: 1.6, sky: "#3a4c80", ground: "#1a1a2a", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02,
  },'''),
 ('export const LOOK: Record<"day" | "golden", WorldLook> = {', '''export const LOOK: Record<"day" | "golden" | "night", WorldLook> = {
  night: {
    sky: { c: ["#2a3a66", "#22315a", "#18244a", "#111a3a", "#0a1028"], e: [0, 4, 10, 20, 40] },
    water: { near: "#16294f", mid: "#1d3462", far: "#2a3a66", crest: "#8fa6d8", trough: "#0b1530", glint: "#f4f1dc", shade: [0.4, 0.45, 0.7] },
    cloud: { lit: "#5a6a96", mid: "#3f4d78", shade: "#2a3560" },
    bounce: [0, 0, 0.02],
    sat: 1.0,
  },'''),
])
patch('grade.ts', [
 ('export const GRADES: Record<"day" | "golden", GradeParams> = { day: GRADE_DAY2, golden: GRADE_GOLDEN2 };',
  '''export const GRADE_NIGHT: GradeParams = { ky: [0, 0.1, 0.27, 0.56, 0.8, 0.93, 1], sat: [0.95, 1.0, 1.0], tintS: [0.03, -0.005], tintM: [0.012, 0], tintH: [0, 0], vig: [0.28, 0.38] };
export const GRADES: Record<"day" | "golden" | "night", GradeParams> = { day: GRADE_DAY2, golden: GRADE_GOLDEN2, night: GRADE_NIGHT };'''),
 ('export const GRADE_STRENGTH: Record<"day" | "golden", number> = { day: 1, golden: 1 };', 'export const GRADE_STRENGTH: Record<"day" | "golden" | "night", number> = { day: 1, golden: 1, night: 1 };'),
 ('export function gradeFor(fx: GradeEffect, light: "day" | "golden") {', 'export function gradeFor(fx: GradeEffect, light: "day" | "golden" | "night") {'),
])
print('ok')
