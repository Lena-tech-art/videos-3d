// Escenarios de Roy Sullivan (cada uno centrado en el origen, la cámara mira hacia -z):
// 0 monte con pinos y sendero, 1 torre de vigilancia, 2 carretera de montaña con camioneta, 3 jardín de la casa,
// 4 estación de guardabosques (interior), 5 río para pescar.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { ctex, grassHD, planksHD, facadeHD, roofHD, water } from "../bridge/paint";
import { flatQuad, tm, hh } from "../epoca/scenes";
import { capasLejanas, detallesPiso } from "../fondo/profundidad";
import { NOINK } from "../bridge/ink";

const C = (hex: string) => lam("r" + hex, () => ({ color: hex }));
const T = (key: string, t: () => THREE.Texture, color?: string) => lam(key, () => ({ map: t(), ...(color ? { color } : {}) }));
const pasto = () => { const t = grassHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const PINOS = [C("#2f6a45"), C("#3a7a4e"), C("#2b5e42")], TRONCO = C("#5e4430");
export const pino = (b: Batch, x: number, z: number, h: number, i = 0) => {
  b.add(new THREE.CylinderGeometry(0.12 * h / 6, 0.2 * h / 6, h * 0.3, 6), TRONCO, tm(x, h * 0.15, z));
  for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry(h * (0.3 - k * 0.07), h * (0.42 - k * 0.06), 8), PINOS[(i + k) % 3], tm(x, h * (0.38 + k * 0.2), z, 0, i));
};
const suelo = (b: Batch, x0 = -60, x1 = 60, z0 = -90, z1 = 25) => b.add(flatQuad(x0, x1, z0, z1, (x1 - x0) / 4, (z1 - z0) / 4), T("rPasto", pasto, "#cfe0b0"), new THREE.Matrix4());
/** pinos alrededor, sin tapar el centro (|x| < libre cerca de la cámara) */
const bosque = (b: Batch, libre = 2.6, n = 80, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const x = -28 + hh(i, seed) * 56, z = 6 - hh(i, seed + 1) * 55;
    if (Math.abs(x) < libre && z > -32) continue;
    if (z > 0 && Math.abs(x) < 6) continue;
    pino(b, x, z, 5 + hh(i, seed + 2) * 5, i);
  }
};
const sendero = (b: Batch) => b.add(flatQuad(-0.85, 0.85, -40, 8, 1, 12, 0.012), C("#bfa274"), new THREE.Matrix4());

const monte = (G: THREE.Group) => {
  const b = new Batch(); suelo(b); sendero(b); bosque(b);
  pino(b, 2, -20, 10.5, 3); // el pino solo del gancho
  for (let i = 0; i < 10; i++) b.add(new THREE.DodecahedronGeometry(0.3 + hh(i, 5) * 0.4, 0), C("#9a958b"), tm(-6 + hh(i, 6) * 12, 0.1, -4 - hh(i, 7) * 20, 1, i, 0, 1));
  b.build(G); capasLejanas(G, "montana", 45); detallesPiso(G, [-8, 8, -20, 3], 1.1);
};
const torre = (G: THREE.Group) => {
  const b = new Batch(); suelo(b); bosque(b, 3.2, 70, 4);
  const X = 1.4, Z = -13, H = 5, w = 1.2, madera = C("#8a6a48"), oscuro = C("#5e4632");
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(X + sx * w - 0.1, 0, Z + sz * w - 0.1), V(X + sx * w + 0.1, H, Z + sz * w + 0.1)), madera, new THREE.Matrix4());
  for (let y = 1.8; y < H; y += 1.9) for (const sz of [-1, 1]) b.add(boxGeo(V(X - w, y, Z + sz * w - 0.06), V(X + w, y + 0.12, Z + sz * w + 0.06)), oscuro, new THREE.Matrix4());
  // escalera en zigzag al frente
  for (let k = 0; k < 3; k++) { const y0 = k * 1.65, dir = k % 2 ? -1 : 1; b.add(boxGeo(V(X - 0.9, y0 + 1.75, Z + w + 0.1), V(X + 0.9, y0 + 1.85, Z + w + 0.8)), oscuro, new THREE.Matrix4());
    const g = new THREE.BoxGeometry(2.2, 0.08, 0.6); g.rotateZ(dir * 0.75); g.translate(X, y0 + 0.9, Z + w + 0.45); b.add(g, madera, new THREE.Matrix4()); }
  // cabina con ventanas y techo
  b.add(boxGeo(V(X - 1.4, H, Z - 1.4), V(X + 1.4, H + 0.9, Z + 1.4)), C("#a8875e"), new THREE.Matrix4());
  for (const sz of [-1, 1]) b.add(boxGeo(V(X - 1.4, H + 0.9, Z + sz * 1.4 - 0.05), V(X + 1.4, H + 1.8, Z + sz * 1.4 + 0.05)), C("#3d4a5c"), new THREE.Matrix4());
  for (const sx of [-1, 1]) b.add(boxGeo(V(X + sx * 1.4 - 0.05, H + 0.9, Z - 1.4), V(X + sx * 1.4 + 0.05, H + 1.8, Z + 1.4)), C("#3d4a5c"), new THREE.Matrix4());
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(X + sx * 1.4 - 0.1, H + 0.9, Z + sz * 1.4 - 0.1), V(X + sx * 1.4 + 0.1, H + 1.8, Z + sz * 1.4 + 0.1)), madera, new THREE.Matrix4());
  const techo = new THREE.ConeGeometry(2.3, 1.2, 4); techo.rotateY(Math.PI / 4); b.add(techo, C("#7a3b2e"), tm(X, H + 2.4, Z));
  b.build(G); capasLejanas(G, "montana", 45); detallesPiso(G, [-7, 7, -16, 3], 0.6);
};
/** camioneta verde del parque, mirando a +x, centrada en el origen (cabina en x 0.5..1.9) */
const camioneta = () => {
  const G = new THREE.Group(); G.name = "camioneta"; const b = new Batch(), verde = C("#3f6b4a"), oscuro = C("#2a2a2e"), cromo = C("#c9ccd0");
  b.add(boxGeo(V(-2.1, 0.45, -0.9), V(2.7, 0.62, 0.9)), oscuro, new THREE.Matrix4());
  // caja de atrás (abierta)
  b.add(boxGeo(V(-2.1, 0.62, -0.9), V(0.45, 0.7, 0.9)), verde, new THREE.Matrix4());
  for (const z of [-0.9, 0.84]) b.add(boxGeo(V(-2.1, 0.62, z), V(0.45, 1.2, z + 0.06)), verde, new THREE.Matrix4());
  b.add(boxGeo(V(-2.1, 0.62, -0.9), V(-2.04, 1.2, 0.9)), verde, new THREE.Matrix4());
  // cabina: puerta abajo, ventanas abiertas, techo
  b.add(boxGeo(V(0.5, 0.62, -0.9), V(1.95, 1.22, 0.9)), verde, new THREE.Matrix4());
  for (const x of [0.5, 1.82]) b.add(boxGeo(V(x, 1.22, -0.9), V(x + 0.13, 1.85, 0.9)), verde, new THREE.Matrix4());
  b.add(boxGeo(V(0.5, 1.85, -0.9), V(1.95, 1.95, 0.9)), verde, new THREE.Matrix4());
  // capó y parrilla
  b.add(boxGeo(V(1.95, 0.62, -0.85), V(2.75, 1.15, 0.85)), verde, new THREE.Matrix4());
  b.add(boxGeo(V(2.75, 0.55, -0.8), V(2.82, 1.1, 0.8)), cromo, new THREE.Matrix4());
  for (const z of [-0.55, 0.55]) { const f = new THREE.CylinderGeometry(0.13, 0.13, 0.06, 14); f.rotateZ(Math.PI / 2); b.add(f, lam("rFaro", () => ({ color: "#fff3c4", emissive: "#fff3c4", emissiveIntensity: 0.6 })), tm(2.84, 0.95, z)); }
  b.add(boxGeo(V(-2.2, 0.4, -0.95), V(-2.1, 0.55, 0.95)), cromo, new THREE.Matrix4());
  for (const x of [-1.3, 1.95]) for (const z of [-0.95, 0.95]) { const r = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 18); r.rotateX(Math.PI / 2); b.add(r, oscuro, tm(x, 0.4, z)); const c = new THREE.CylinderGeometry(0.18, 0.18, 0.32, 12); c.rotateX(Math.PI / 2); b.add(c, cromo, tm(x, 0.4, z)); }
  b.build(G); return G;
};
const carretera = (G: THREE.Group) => {
  const b = new Batch(); suelo(b);
  b.add(flatQuad(-80, 80, -4.4, -1.6, 20, 1, 0.015), C("#6a6766"), new THREE.Matrix4());
  for (let x = -80; x < 80; x += 3) b.add(flatQuad(x, x + 1.4, -3.05, -2.95, 1, 1, 0.02), C("#e8c64a"), new THREE.Matrix4());
  for (let i = 0; i < 90; i++) { const x = -40 + hh(i, 21) * 80, z = -6 - hh(i, 22) * 40; pino(b, x, z, 5 + hh(i, 23) * 5, i); }
  for (let i = 0; i < 14; i++) { const x = -40 + hh(i, 24) * 80, z = 4 + hh(i, 25) * 10; pino(b, x, z, 5 + hh(i, 26) * 4, i); }
  pino(b, 0.9, -6.4, 8, 2); // el pino que recibe el rayo
  b.build(G); capasLejanas(G, "montana", 50); G.add(camioneta());
};
const jardin = (G: THREE.Group) => {
  const b = new Batch(); suelo(b); bosque(b, 9, 60, 7);
  const fx = facadeHD("royCasa", 6, 3, { wall: "#f2ede0", shutter: "#4f7a5a", door: true });
  b.add(boxGeo(V(-3, 0, -11), V(3, 3, -7.5)), C("#e9e3d4"), new THREE.Matrix4());
  const fr = new THREE.PlaneGeometry(6, 3); fr.translate(0, 1.5, -7.49); b.add(fr, lam("rCasaFr", () => ({ map: fx })), new THREE.Matrix4());
  const roof = new THREE.CylinderGeometry(2.4, 2.4, 6.6, 3); roof.rotateZ(Math.PI / 2); roof.scale(1, 0.55, 1); b.add(roof, lam("rTecho", () => ({ map: roofHD("#8a4a3a") })), tm(0, 3.6, -9.25));
  // poste de luz con transformador
  b.add(new THREE.CylinderGeometry(0.1, 0.13, 7, 8), C("#6b4a33"), tm(1.9, 3.5, -6.2));
  b.add(boxGeo(V(1.1, 6.4, -6.26), V(2.7, 6.55, -6.14)), C("#6b4a33"), new THREE.Matrix4());
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 12), C("#8d949b"), tm(1.9, 5.7, -5.95));
  // flores en el jardín
  for (let i = 0; i < 24; i++) b.add(new THREE.SphereGeometry(0.1, 8, 6), C(["#e86a8a", "#f2d24a", "#ffffff"][i % 3]), tm(-3 + i * 0.26, 0.25, -7.1 + (i % 2) * 0.2));
  b.add(boxGeo(V(-3.1, 0, -7.25), V(3.1, 0.15, -6.9)), C("#8a6a48"), new THREE.Matrix4());
  b.build(G); capasLejanas(G, "bosque", 30); detallesPiso(G, [-7, 7, -6.5, 3], 0.2, 90);
};
const mapa = () => ctex("royMapa", 512, 360, (g, r) => {
  g.fillStyle = "#efe3c2"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "#6b8a5a"; g.lineWidth = 3;
  for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(0, 40 + k * 36); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 40 + k * 36 + Math.sin(x / 60 + k) * 14 + r() * 4); g.stroke(); }
  g.strokeStyle = "#c23a2a"; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(60, 300); g.bezierCurveTo(180, 120, 320, 260, 460, 60); g.stroke();
  g.setLineDash([]); g.strokeStyle = "#4a3426"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 348);
});
const estacion = (G: THREE.Group) => {
  const b = new Batch(), tabla = T("rTabla", planksHD), tabla2 = T("rTabla2", planksHD, "#d9c7a8");
  b.add(flatQuad(-3, 3, -3.2, 3, 3, 3), tabla, new THREE.Matrix4());
  const pared = (x0: number, x1: number, y0: number, y1: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, -3); b.add(g, tabla2, new THREE.Matrix4()); };
  pared(-3, 3, 0, 1.0); pared(-3, 3, 2.1, 3.2); pared(-3, -1.6, 1.0, 2.1); pared(-0.2, 3, 1.0, 2.1);
  for (const x of [-3, 3]) { const g = new THREE.PlaneGeometry(6.2, 3.2); g.rotateY(x < 0 ? Math.PI / 2 : -Math.PI / 2); g.translate(x, 1.6, 0); b.add(g, tabla2, new THREE.Matrix4()); }
  // marco de la ventana
  for (const [a, c] of [[V(-1.7, 0.95, -3.05), V(-0.1, 1.05, -2.85)], [V(-1.7, 2.05, -3.05), V(-0.1, 2.15, -2.95)], [V(-1.7, 0.95, -3.05), V(-1.6, 2.15, -2.95)], [V(-0.2, 0.95, -3.05), V(-0.1, 2.15, -2.95)], [V(-0.95, 1.0, -3.05), V(-0.85, 2.1, -2.95)]] as const) b.add(boxGeo(a, c), C("#f1efe6"), new THREE.Matrix4());
  // escritorio con papeles, lámpara y radio
  const mad = C("#7a5534");
  b.add(boxGeo(V(-0.9, 0.72, -2.2), V(0.9, 0.8, -1.5)), mad, new THREE.Matrix4());
  b.add(boxGeo(V(-0.9, 0, -2.2), V(0.9, 0.72, -2.1)), mad, new THREE.Matrix4());
  for (const x of [-0.9, 0.8]) b.add(boxGeo(V(x, 0, -2.2), V(x + 0.1, 0.72, -1.5)), mad, new THREE.Matrix4());
  b.add(boxGeo(V(-0.5, 0.8, -1.9), V(-0.1, 0.81, -1.6)), C("#fbf6e6"), new THREE.Matrix4());
  b.add(boxGeo(V(0.35, 0.8, -2.15), V(0.8, 1.05, -1.95)), C("#4a4f45"), new THREE.Matrix4());
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), C("#2a2a2e"), tm(-0.7, 0.98, -2.05));
  b.add(new THREE.ConeGeometry(0.14, 0.14, 12, 1, true), C("#3f6b4a"), tm(-0.7, 1.18, -2.05));
  // mapa en la pared y perchero
  const mp = new THREE.PlaneGeometry(1.4, 1.0); mp.translate(1.3, 1.6, -2.98); b.add(mp, lam("rMapa", () => ({ map: mapa() })), new THREE.Matrix4());
  b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 8), mad, tm(2.4, 0.9, -2.4));
  b.build(G);
  // afuera: pinos detrás de la ventana
  const bf = new Batch(); for (let i = 0; i < 14; i++) pino(bf, -6 + i * 1.2, -8 - hh(i, 31) * 6, 5 + hh(i, 32) * 3, i); suelo(bf, -20, 20, -40, -3.05); bf.build(G);
};
const rio = (G: THREE.Group) => {
  const b = new Batch(); suelo(b, -60, 0.7, -90, 25); suelo(b, 7.5, 60, -90, 25);
  b.add(flatQuad(0.5, 7.7, -90, 25, 1, 1, -0.35), C("#7a6a52"), new THREE.Matrix4());
  for (const x of [0.6, 7.6]) { const g = new THREE.BoxGeometry(0.4, 0.4, 115); g.translate(x, -0.2, -32); b.add(g, C("#8a7a62"), new THREE.Matrix4()); }
  for (let i = 0; i < 18; i++) b.add(new THREE.DodecahedronGeometry(0.2 + hh(i, 41) * 0.35, 0), C("#8f8a80"), tm(1 + hh(i, 42) * 6, -0.1, 2 - hh(i, 43) * 40, 1, i, 0, 1));
  for (let i = 0; i < 70; i++) { const right = i % 3 === 0, x = right ? 9 + hh(i, 44) * 25 : -3 - hh(i, 44) * 25, z = 6 - hh(i, 45) * 55; if (!right && x > -4 && z > -6) continue; pino(b, x, z, 5 + hh(i, 46) * 5, i); }
  // canasta con truchas
  b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.26, 12), C("#b8915a"), tm(0.05, 0.13, -1.9));
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.07, 8, 6), C("#9fb3b8"), new THREE.Matrix4().compose(V(-0.05 + k * 0.1, 0.3, -1.9), new THREE.Quaternion(), V(2.2, 0.8, 1)));
  b.build(G);
  const agua = new THREE.Mesh(flatQuad(0.5, 7.7, -90, 25, 2, 30, -0.12), lam("rAgua", () => { const t = water(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map: t, color: "#9cc7dc" }; }));
  agua.name = "agua"; G.add(agua);
  capasLejanas(G, "montana", 45); detallesPiso(G, [-7, 0.3, -12, -0.8], 0, 80);
};
export const ESCENAS = [monte, torre, carretera, jardin, estacion, rio];
export { NOINK };
