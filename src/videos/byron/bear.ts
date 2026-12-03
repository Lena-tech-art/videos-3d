import { Pen, INK, mul } from "../bridge/toon";
type P2 = [number, number];
const smoothPts = (c: P2[], n = 8): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < c.length; i++) {
    const p0 = c[(i - 1 + c.length) % c.length], p1 = c[i], p2 = c[(i + 1) % c.length], p3 = c[(i + 2) % c.length];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  return out;
};
export type BearOpts = { walk?: number; mood?: "happy" | "calm" | "sly"; collar?: boolean; cap?: boolean; light?: number; blink?: number };
/** oso café de perfil (600x1000, suelas en y=975, mirando a la derecha) */
export const drawBear = (p: Pen, o: BearOpts) => {
  const { walk = 0, mood = "happy", collar = true, cap = false, light = -2.3, blink = 0 } = o;
  const fur = "#8a5a36", sh = mul(fur, [0.72, 0.7, 0.8]), muzzle = "#d7b48a";
  p.rot = null;
  p.g.save(); p.g.translate(-40, 0);
  const bob = walk ? 4 * Math.abs(Math.sin(walk * Math.PI * 2)) : 0;
  // patas
  for (const [x, back, ph] of [[175, 1, 0], [235, 0, 0.5], [385, 1, 0.5], [445, 0, 0]] as const) {
    const sw = walk ? 16 * Math.sin((walk + ph) * Math.PI * 2) : 0, c = back ? sh : fur;
    const top: P2 = [x, 820 - bob], bot: P2 = [x + sw, 958];
    p.stroke([top, bot], 62, INK); p.stroke([top, bot], 50, c);
    p.ell(bot[0] + 8, 960, 36, 16, back ? sh : mul(fur, [0.85, 0.85, 0.9]), 8);
  }
  // cuerpo
  const by = -bob;
  const bp = smoothPts([[120, 820], [150, 715], [260, 665], [390, 668], [470, 712], [492, 800], [440, 872], [300, 890], [170, 878]].map(([x, y]) => [x, y + by] as P2), 8);
  p.gradFill(bp, fur, sh, light); p.inkRing(bp, 11, Math.PI * 0.35);
  // colita
  p.ell(118, 760 + by, 20, 18, fur, 8);
  // cabeza
  const hx = 0, hy = by;
  const hp = smoothPts([[430, 700], [470, 630], [540, 622], [585, 668], [590, 730], [550, 770], [480, 772], [438, 745]].map(([x, y]) => [x + hx, y + hy] as P2), 8);
  // orejas
  p.ell(470, 628 + hy, 26, 26, sh, 8); p.ell(470, 630 + hy, 12, 12, "#c79a72", 0);
  p.ell(530, 612 + hy, 26, 26, fur, 8); p.ell(530, 614 + hy, 12, 12, "#c79a72", 0);
  p.gradFill(hp, fur, sh, light); p.poly(hp, null, 10);
  // hocico
  p.ell(570, 722 + hy, 40, 32, muzzle, 9);
  p.ell(592, 706 + hy, 16, 12, INK, 0);
  // ojo
  if (blink > 0.5 || mood === "happy") p.arc(520, 680 + hy, 13, 9, 200, 340, 6);
  else p.dot(520, 676 + hy, 9);
  if (mood === "sly") p.stroke([[504, 660 + hy], [534, 666 + hy]], 6, INK);
  // boca
  p.arc(572, 732 + hy, 20, 13, 20, 160, 6);
  if (mood === "happy") p.ell(500, 718 + hy, 15, 9, "#d98a7a", 0);
  if (cap) { // birrete
    p.poly([[478, 616 + hy], [588, 640 + hy], [586, 600 + hy], [482, 586 + hy]], "#1d1b22", 8);
    p.poly([[430, 590 + hy], [530, 560 + hy], [640, 590 + hy], [540, 620 + hy]], "#2a2732", 8);
    p.dot(535, 590 + hy, 7, "#1d1b22");
    p.stroke([[535, 590 + hy], [600, 600 + hy], [606, 650 + hy]], 5, "#1d1b22"); p.ell(606, 660 + hy, 7, 12, "#1d1b22", 3);
  }
  // collar
  if (collar) {
    p.stroke([[452, 690 + hy], [444, 772 + hy]], 26, INK); p.stroke([[452, 690 + hy], [444, 772 + hy]], 16, "#9b2f2f");
    p.ell(446, 760 + hy, 9, 9, "#e8c45a", 4);
  }
  p.g.restore();
};
