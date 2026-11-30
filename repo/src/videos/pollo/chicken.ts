// Mike, the headless Wyandotte: a flat cartoon card in the same 600 x 1000 design space as the cast (soles at y = 975),
// drawn facing canvas-right. No blood: the neck ends in a small white bandage.
import { Pen, INK, mul } from "../bridge/toon";
type P2 = [number, number];
/** smooth closed shape through control points (Catmull-Rom) */
const smoothPts = (c: P2[], n = 8): P2[] => {
  const out: P2[] = [], L = c.length;
  for (let i = 0; i < L; i++) {
    const p0 = c[(i - 1 + L) % L], p1 = c[i], p2 = c[(i + 1) % L], p3 = c[(i + 2) % L];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)) as P2);
    }
  }
  return out;
};

export type ChickOpts = { phase?: number; peck?: number; light?: number; proud?: number };
export const drawChicken = (p: Pen, o: ChickOpts) => {
  const { phase = 0, peck = 0, light = -2.3, proud = 0 } = o;
  const two = Math.PI * 2, walk = phase !== 0;
  const body = "#f8f4ec", shade = mul(body, [0.76, 0.76, 0.86]), lace = "#554d55", leg = "#f2b33d";
  p.rot = null;
  for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    const up = walk ? Math.max(0, Math.sin(two * (phase + ph))) * 22 : 0;
    const hx = 300 + side * 14, fx = 302 + side * 14 + (walk ? Math.cos(two * (phase + ph)) * 16 : 0), fy = 968 - up;
    p.stroke([[hx, 900], [fx, fy]], 14, INK); p.stroke([[hx, 900], [fx, fy]], 8, leg);
    for (const [dx, dy] of [[28, 3], [17, -7], [-13, 1]] as const) { p.stroke([[fx, fy], [fx + dx, fy + dy]], 11, INK); p.stroke([[fx, fy], [fx + dx, fy + dy]], 5, leg); }
  }
  const bob = walk ? 5 * Math.cos(2 * two * phase) : 0;
  p.rot = [peck * 0.7 - proud * 0.1, 300, 960, 0, bob];
  // tail: three rounded dark feathers sweeping up and back
  for (const [x1, y1, w] of [[214, 742, 26], [196, 770, 24], [208, 800, 22]] as const) {
    const f = smoothPts([[250, 850], [x1 + 10, y1 + 30], [x1, y1], [x1 - 10, y1 + 12], [238, 862]], 6);
    p.poly(f, "#3b3437", 8);
    p.stroke([[246, 846], [x1 + 4, y1 + 16]], 3, "#6c6470");
    void w;
  }
  // body: plump egg, fuller chest on the right, rising into the neck
  const bp = smoothPts([[220, 852], [252, 812], [312, 806], [356, 800], [388, 838], [394, 880], [362, 922], [298, 934], [240, 918], [214, 886]], 8);
  const neck = smoothPts([[338, 830], [344, 756], [362, 744], [384, 752], [392, 836]], 6);
  p.gradFill(neck, body, shade, light); p.poly(neck, null, 10);
  p.gradFill(bp, body, shade, light);
  p.inkRing(bp, 11, Math.PI * 0.35);
  // bandage on the stump
  const band = smoothPts([[340, 776], [362, 770], [388, 776], [388, 760], [364, 748], [342, 758]], 5);
  p.poly(band, "#ffffff", 7);
  p.stroke([[350, 766], [378, 768]], 4, "#d7d2ca");
  // folded wing toward the tail, laced edge
  const wp = smoothPts([[262, 858], [300, 840], [346, 852], [336, 884], [290, 900], [252, 890]], 7);
  p.gradFill(wp, "#efe9dd", mul("#efe9dd", [0.74, 0.74, 0.84]), light);
  p.poly(wp, null, 7);
  for (const [x, y] of [[270, 884], [292, 890], [314, 884], [334, 872]] as const) p.arc(x, y - 8, 11, 9, 20, 160, 5, lace);
};
