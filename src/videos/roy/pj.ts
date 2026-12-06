// Roy Sullivan, guardabosques (diseño nuevo de personajes planos)
import { conSello, Outfit, SKINS } from "../bridge/toon";
export const ROY: Outfit = conSello({ jacket: "#6f7d4e", camisa: "#cdc5a5", manga: "#cdc5a5", pants: "#4d5638", boots: "#5a3b2a",
  hat: "hair", hair: "#4a3528", build: "stout", skin: SKINS[1], limpio: true, sinMecha: true, nucaPropia: true, hairStyle: "short" } as Outfit);

type G = CanvasRenderingContext2D;
const INK = "#1E1E24";
const sh = (g: G, path: Path2D, fill: string, lw = 9) => { g.fillStyle = fill; g.fill(path); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(path); };
const mano = (g: G, x: number, y: number) => { const c = new Path2D(); c.arc(x, y, 21, 0, 7); sh(g, c, "#f5c9a0", 8); };
/** sombrero de guardabosques (ala ancha y copa con 4 pellizcos) */
/** y (en el diseño 600x1000) de lo más alto de la cabeza en la columna x, leyendo lo ya dibujado */
export const coronilla = (g: G, x = 300) => {
  const m = g.getTransform(), X = Math.round(m.a * x + m.e), H = g.canvas.height;
  const d = g.getImageData(X, 0, 1, H).data;
  for (let y = 0; y < H; y++) if (d[y * 4 + 3] > 128) return (y - m.f) / m.d;
  return 185;
};
export const REF_CORONILLA = { front: 178.3, side: 180.6 };
export const sombrero = (g: G, dx = 0) => {
  const dy = coronilla(g, 300 + dx) - (dx ? REF_CORONILLA.side : REF_CORONILLA.front);
  g.save(); g.translate(dx, dy);
  sh(g, new Path2D("M300 92 Q262 96 238 140 Q226 170 222 200 L378 200 Q374 170 362 140 Q338 96 300 92Z M300 96 L300 150"), "#b08a52");
  g.strokeStyle = "#8a6a3c"; g.lineWidth = 6; g.beginPath(); g.moveTo(300, 100); g.lineTo(300, 160); g.moveTo(262, 132); g.lineTo(282, 172); g.moveTo(338, 132); g.lineTo(318, 172); g.stroke();
  sh(g, new Path2D("M224 176 L376 176 L378 202 L222 202Z"), "#5a3b2a", 7);
  sh(g, new Path2D("M300 192 C410 190 488 200 488 214 C488 230 400 234 300 234 C200 234 112 230 112 214 C112 200 190 190 300 192Z"), "#b9935a");
  g.restore();
};
/** llamas en la cabeza (t = segundos, cuantizado) */
export const fuego = (g: G, t: number, dx = 0, esc = 1) => {
  const k = Math.floor(t * 10);
  g.save(); g.translate(300 + dx, 215); g.scale(esc, esc);
  const lengua = (x: number, h: number, w: number, lean: number) => `M${x - w} 0 C${x - w} ${-h * 0.45} ${x + lean - w * 0.4} ${-h * 0.6} ${x + lean} ${-h} C${x + lean * 0.3 + w * 0.5} ${-h * 0.62} ${x + w} ${-h * 0.4} ${x + w} 0Z `;
  const T: [number, number, number][] = [[-95, 120, 0], [-45, 175, 1], [5, 205, 2], [55, 165, 3], [100, 115, 4]];
  for (const [col, f, lw] of [["#e5401f", 1, 9], ["#ff9a1f", 0.72, 0], ["#ffe14a", 0.42, 0]] as const) {
    let d = "";
    T.forEach(([x, h, i]) => { const j = Math.sin(k * 1.9 + i * 2.3), hh = h * f * (1 + 0.12 * j); d += lengua(x * (0.6 + 0.4 * f), hh, 38 * f + 6, 18 * Math.sin(k * 1.3 + i)); });
    const pth = new Path2D(d); g.fillStyle = col; g.fill(pth);
    if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(pth); g.fill(pth); }
  }
  g.restore();
};
/** humo gris (x, y = de dónde sale) */
export const humo = (g: G, t: number, x: number, y: number, n = 4, esc = 1) => {
  const k = Math.floor(t * 8);
  for (let i = 0; i < n; i++) {
    const u = ((k * 0.09 + i / n) % 1), r = (16 + 26 * u) * esc;
    g.globalAlpha = 0.85 * (1 - u); const c = new Path2D(); c.arc(x + Math.sin(u * 6 + i) * 22 * esc + i * 6, y - u * 170 * esc, r, 0, 7);
    sh(g, c, "#a7a7b0", 5);
  }
  g.globalAlpha = 1;
};
/** hueco quemado en el zapato derecho */
export const hueco = (g: G) => { const c = new Path2D(); c.ellipse(372, 952, 14, 9, 0, 0, 7); g.fillStyle = INK; g.fill(c); };
/** regadera verde en la mano derecha (en reposo) */
export const regadera = (g: G) => {
  sh(g, new Path2D("M420 690 L500 690 L494 790 L426 790Z"), "#4f9a6a");
  sh(g, new Path2D("M494 712 L570 668 L578 680 L500 734Z"), "#4f9a6a", 7);
  sh(g, new Path2D("M410 672 Q460 630 510 672"), "rgba(0,0,0,0)", 8);
  mano(g, 429, 672);
};
/** lata de agua levantada sobre la cabeza, echando agua */
export const lata = (g: G, t: number) => {
  const k = Math.floor(t * 12);
  g.save(); g.translate(476, 300); g.rotate(-2.2);
  sh(g, new Path2D("M-40 -30 L40 -30 L40 60 L-40 60Z"), "#9aa4ad");
  g.restore();
  g.strokeStyle = "#7fc4ef"; g.lineCap = "round";
  for (let i = 0; i < 4; i++) { g.lineWidth = 16 - i * 3; g.beginPath(); g.moveTo(420 - i * 10, 250); g.quadraticCurveTo(360 - i * 12, 230 + (k % 3) * 4, 330 - i * 30, 190 + i * 8); g.stroke(); }
  g.fillStyle = "#a9dcf8"; for (let i = 0; i < 6; i++) { const c = new Path2D(); c.arc(220 + i * 32 + (k % 2) * 8, 210 + ((i * 37 + k * 9) % 40), 9, 0, 7); g.fill(c); }
  mano(g, 476, 329);
};
/** rama levantada en la mano derecha (con wave) */
export const rama = (g: G) => {
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(470, 360); g.lineTo(560, 70); g.stroke();
  g.strokeStyle = "#7a5534"; g.lineWidth = 16; g.stroke();
  for (const [x, y, a] of [[548, 110, -0.6], [530, 170, 0.7], [560, 60, 0.2], [515, 230, -0.8]] as const) { g.save(); g.translate(x, y); g.rotate(a); sh(g, new Path2D("M0 0 Q28 -26 58 0 Q28 26 0 0Z"), "#5f9a3e", 6); g.restore(); }
  mano(g, 476, 329);
};
/** certificado del récord con las dos manos */
export const certificado = (g: G) => {
  sh(g, new Path2D("M180 500 L420 500 L420 780 L180 780Z"), "#d9a93f");
  sh(g, new Path2D("M200 520 L400 520 L400 760 L200 760Z"), "#fbf4dd", 6);
  g.fillStyle = INK; g.textAlign = "center"; g.font = "bold 34px serif"; g.fillText("RÉCORD", 300, 572); g.fillText("MUNDIAL", 300, 610);
  g.font = "bold 92px serif"; g.fillStyle = "#c23a2a"; g.fillText("7", 300, 700);
  g.fillStyle = "#e9c04a"; g.beginPath(); g.moveTo(300, 715); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; g.lineTo(300 + Math.cos(a) * r, 735 + Math.sin(a) * r); } g.fill();
  g.fillStyle = INK; g.font = "bold 22px sans-serif"; g.fillText("RAYOS", 360, 700);
  mano(g, 182, 690); mano(g, 418, 690);
};
