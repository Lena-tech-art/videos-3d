// The pig: flat cartoon card in the cast's 600 x 1000 design space (soles at y = 975), facing canvas-right.
import { Pen, INK, mul } from "../bridge/toon";
type P2 = [number, number];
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
export type PigOpts = { chew?: number; potato?: boolean; mood?: "happy" | "shock" | "sad"; light?: number; blink?: number };
export const drawPig = (p: Pen, o: PigOpts) => {
  const { chew = 0, potato = false, mood = "happy", light = -2.3, blink = 0 } = o;
  const pink = "#f6a9b8", sh = mul(pink, [0.78, 0.72, 0.86]), dark = "#e0849a";
  p.rot = null;
  // legs
  for (const [x, back] of [[205, 1], [255, 0], [375, 1], [420, 0]] as const) {
    const c = back ? sh : pink;
    p.stroke([[x, 880], [x, 966]], 34, INK); p.stroke([[x, 880], [x, 964]], 26, c);
    p.stroke([[x - 13, 968], [x + 13, 968]], 10, INK);
  }
  // curly tail
  const tl: P2[] = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 3.2, r = 26 - i * 0.7; tl.push([138 - Math.cos(a) * r - i * 1.2, 812 - Math.sin(a) * r * 0.9]); }
  p.stroke(tl, 13, INK); p.stroke(tl, 7, dark);
  // body
  const bp = smoothPts([[140, 840], [175, 775], [270, 748], [380, 752], [450, 790], [470, 860], [420, 922], [300, 936], [190, 920], [145, 885]], 8);
  p.gradFill(bp, pink, sh, light); p.inkRing(bp, 11, Math.PI * 0.35);
  // head
  const by = chew ? 4 * Math.sin(chew * Math.PI * 2) : 0;
  const hp = smoothPts([[395, 760], [440, 715], [505, 722], [540, 770], [535, 840], [490, 872], [425, 862], [392, 815]], 8);
  p.gradFill(hp, pink, sh, light); p.poly(hp, null, 10);
  // ears
  p.poly([[420, 742], [432, 676], [470, 724]], dark, 8);
  p.poly([[468, 724], [500, 670], [512, 732]], pink, 8);
  // snout
  p.ell(546, 808 + by * 0.5, 34, 30, "#f7bccb", 9);
  p.ell(536, 806 + by * 0.5, 6, 9, INK, 0); p.ell(556, 806 + by * 0.5, 6, 9, INK, 0);
  // eye
  if (mood === "shock") { p.ell(488, 768, 15, 18, "#ffffff", 6); p.dot(492, 770, 7); }
  else if (blink > 0.5 || mood === "happy") p.arc(488, 776, 14, 10, 200, 340, 6);
  else p.dot(488, 772, 8);
  if (mood === "sad") p.stroke([[470, 748], [500, 756]], 6, INK);
  // mouth
  const my = 846 + by;
  if (mood === "happy") p.arc(520, my - 14, 22, 14, 20, 160, 6);
  else if (mood === "sad") p.arc(520, my + 2, 18, 10, 200, 340, 6);
  else p.ell(522, my, 9, 11, "#7a2b3a", 5);
  // cheek
  if (mood === "happy") p.ell(470, 812, 16, 10, "#f08aa2", 0);
  if (potato) {
    const px = 560, py = 862 + by;
    p.ell(px, py, 30, 22, "#c99357", 7, 0, 360, -15);
    p.dot(px - 8, py - 4, 3, "#8a5a2c"); p.dot(px + 10, py + 5, 3, "#8a5a2c");
  }
};
