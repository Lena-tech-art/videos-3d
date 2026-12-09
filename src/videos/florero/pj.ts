// Personajes de "El florero de Llorente" (diseño plano, versión de Bosco)
import { conSello, Outfit, SKINS, EPOCA } from "../bridge/toon";
const H = { limpio: true, sinMecha: true, nucaPropia: true, hairStyle: "short" };
const M = (o: object): Outfit => conSello(o as Outfit);
/** José González Llorente, comerciante español (canoso, chaqueta café, chaleco crema) */
export const LLORENTE = M({ ...EPOCA.caballero1800, jacket: "#6a4a32", vest: "#efe1bd", pants: "#3a3340", hat: "hair", hair: "#a7a7ae", moustache: "#a7a7ae", build: "stout", skin: SKINS[0], ...H });
/** Antonio Morales, criollo joven (casaca azul, chaleco dorado) */
export const ANTONIO = M({ ...EPOCA.caballero1800, jacket: "#2c3a66", vest: "#c9a23e", pants: "#d8c79a", hat: "hair", hair: "#3a2a20", moustache: undefined, skin: SKINS[1], ...H });
/** Francisco Morales, su papá (casaca vino tinto, pelo entrecano) */
export const FRANCISCO = M({ ...EPOCA.caballero1800, jacket: "#7a2f34", vest: "#efe1bd", pants: "#3a3340", hat: "hair", hair: "#6e6460", moustache: "#6e6460", build: "stout", skin: SKINS[1], ...H });
/** Francisco José de Caldas (sombrero de copa, casaca oscura) */
export const CALDAS = M({ ...EPOCA.caballero1800, jacket: "#3b3f4a", vest: "#efe1bd", pants: "#cdbb90", hat: "tophat", hair: "#2e231c", moustache: undefined, skin: SKINS[1] });
/** virrey Antonio Amar y Borbón (peluca blanca, casaca roja con dorado) */
export const VIRREY = M({ ...EPOCA.noble1700, jacket: "#a8282e", trim: "#e8c45a", vest: "#f2e3b5", buttons: "#e8c45a", build: "stout", skin: SKINS[0] });
/** gente del mercado */
export const PUEBLO: Outfit[] = [
  M({ ...EPOCA.campesino, skin: SKINS[2] }),
  M({ ...EPOCA.campesina, fem: true, sinPanuelo: true, talle: 0.85, skin: SKINS[1] }),
  M({ ...EPOCA.campesino, jacket: "#5f7a8f", hat: "hair", hair: "#2a2220", beard: undefined, skin: SKINS[2], ...H }),
  M({ ...EPOCA.campesina, jacket: "#4f7f5f", dress: "#6a4a3a", fem: true, sinPanuelo: true, talle: 0.85, skin: SKINS[2] }),
  M({ ...EPOCA.caballero1800, jacket: "#4a5f3f", vest: "#e8d9b0", hat: "tophat", skin: SKINS[1], moustache: undefined }),
];

type G = CanvasRenderingContext2D;
const INK = "#1E1E24";
const sh = (g: G, path: Path2D, fill: string, lw = 9) => { g.fillStyle = fill; g.fill(path); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(path); };
const mano = (g: G, x: number, y: number, piel = "#f5c9a0") => { const c = new Path2D(); c.arc(x, y, 21, 0, 7); sh(g, c, piel, 8); };
/** el florero de porcelana en las dos manos, ofreciéndolo (diseño 600x1000) */
export const floreroManos = (g: G, piel = "#f2c7a5") => {
  g.save(); g.translate(300, 640);
  sh(g, new Path2D("M-48 -120 Q-70 -60 -62 -10 Q-56 40 -30 62 L30 62 Q56 40 62 -10 Q70 -60 48 -120 Z"), "#f6f3ec");
  sh(g, new Path2D("M-58 -136 L58 -136 L50 -116 L-50 -116 Z"), "#e2b84a", 7);
  sh(g, new Path2D("M-36 62 L36 62 L44 82 L-44 82 Z"), "#e2b84a", 7);
  g.strokeStyle = "#3d6fb0"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(0, -80); g.quadraticCurveTo(-20, -40, 0, 0); g.stroke();
  for (const [x, y] of [[-14, -60], [12, -36], [-10, -12]]) { const c = new Path2D(); c.ellipse(x, y, 11, 6, x < 0 ? -0.6 : 0.6, 0, 7); g.fillStyle = "#3d6fb0"; g.fill(c); }
  g.restore();
  mano(g, 238, 660, piel); mano(g, 362, 660, piel);
};
