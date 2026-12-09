// Escenarios de época (cada uno en su propio grupo, centrado en el origen; la cámara mira hacia -z):
// 1 palacio, 2 cuarto antiguo, 3 mercado, 4 campo de batalla, 5 aldea, 6 castillo, 7 bosque de noche.
// Para usarlos en otra historia: copiar este archivo y llamar ESCENAS[n](grupo).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { rep, ctex, planksHD, grassHD, roofHD, cobbleHD, stoneHD, beam } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { capasLejanas } from "../fondo/profundidad";

export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const tm = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s));
export const flatQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
/** pared vertical de frente (plano XY) */
const wallQuad = (x0: number, x1: number, y0: number, y1: number, z: number, u = 1, v = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
const C = (hex: string) => lam("c" + hex, () => ({ color: hex }));
const T = (key: string, t: () => THREE.Texture, color?: string) => lam(key, () => ({ map: t(), ...(color ? { color } : {}) }));

// ---------- texturas pintadas ----------
const marble = () => ctex("marbleChecker", 512, 512, (g, r) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? "#7a2c2c" : "#efe6d6"; g.fillRect(x * 256, y * 256, 256, 256); }
  g.globalAlpha = 0.15; g.strokeStyle = "#8a7a6a"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 120; y += r() * 60; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = "#5a4a3a"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
});
const banner = (col: string, emblem: string) => ctex("banner" + col + emblem, 256, 640, (g) => {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 560); g.lineTo(128, 640); g.lineTo(0, 560); g.closePath(); g.fill();
  g.fillStyle = "#e8c45a"; g.fillRect(0, 0, 256, 26); g.fillRect(16, 26, 12, 520); g.fillRect(228, 26, 12, 520);
  g.fillStyle = emblem; g.beginPath(); // escudo con corona sencilla
  g.moveTo(78, 200); g.lineTo(178, 200); g.lineTo(178, 300); g.quadraticCurveTo(178, 360, 128, 390); g.quadraticCurveTo(78, 360, 78, 300); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(90, 180); g.lineTo(98, 140); g.lineTo(113, 165); g.lineTo(128, 130); g.lineTo(143, 165); g.lineTo(158, 140); g.lineTo(166, 180); g.closePath(); g.fill();
});
const stripes = (a: string, b: string) => ctex("stripes" + a + b, 256, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 230, 256, 26);
});
const flagTex = (col: string, cross: string) => ctex("flag" + col + cross, 256, 160, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 160); g.fillStyle = cross; g.fillRect(100, 0, 40, 160); g.fillRect(0, 60, 256, 40);
});
const thatch = () => ctex("thatch", 512, 512, (g, r) => {
  g.fillStyle = "#c9a45a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = r() < 0.5 ? "#a8863f" : "#e0c27a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 24 + r() * 20); g.stroke(); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(90,60,20,0.25)"; g.fillRect(0, y + 56, 512, 8); }
});
const plaster = (key: string, base: string) => ctex("plaster" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,90,60,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
});

// ---------- piezas ----------
type B = Batch;
const gable = (b: B, x0: number, x1: number, z0: number, z1: number, h: number, ridge: number, wall: THREE.Material, roof: THREE.Material) => {
  b.add(boxGeo(V(x0, 0, z0), V(x1, h, z1), 2), wall);
  const g = new THREE.BufferGeometry(), xm = (x0 + x1) / 2;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, h, z1, x1, h, z1, xm, ridge, z1, x1, h, z0, x0, h, z0, xm, ridge, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.5, 0, 0, 1, 0, 0.5, 0.5], 2));
  b.add(g, wall);
  const hw = (x1 - x0) / 2, len = Math.hypot(hw + 0.4, ridge - h), ang = Math.atan2(ridge - h, hw);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(len, 0.18, z1 - z0 + 0.8), roof, tm(xm + (s * hw) / 2, (h + ridge) / 2 + 0.06, (z0 + z1) / 2, 0, 0, s * -ang));
};
const tree = (b: B, x: number, z: number, h: number, leaf: THREE.Material, trunk: THREE.Material, round = true) => {
  b.add(new THREE.CylinderGeometry(0.16 * h / 5, 0.24 * h / 5, h * 0.5, 7), trunk, tm(x, h * 0.25, z));
  if (round) for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry(h * (0.24 - k * 0.03), 1), leaf, tm(x + (k - 1) * h * 0.12, h * (0.55 + k * 0.12), z + (k % 2) * 0.3));
  else b.add(new THREE.ConeGeometry(h * 0.28, h * 0.8, 7), leaf, tm(x, h * 0.62, z));
};
const barrel = (b: B, x: number, z: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.85 * s, 12), C("#8a5a34"), tm(x, 0.425 * s, z));
  for (const y of [0.15, 0.7]) b.add(new THREE.CylinderGeometry(0.315 * s, 0.315 * s, 0.06 * s, 12), C("#3a3d44"), tm(x, y * s, z));
};
const pole = (g: THREE.Group, b: B, x: number, z: number, h: number, tex: THREE.Texture, w = 1.1, y0 = 0) => {
  b.add(new THREE.CylinderGeometry(0.035, 0.045, h, 8), C("#6b4a33"), tm(x, y0 + h / 2, z));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  m.position.set(x + w / 2, y0 + h - w * 0.32, z); m.rotation.y = -0.25; g.add(m);
};
const hills = (b: B, mat: THREE.Material, far = 1) => {
  for (const [x, z, r] of [[-60, -110, 40], [30, -130, 55], [110, -90, 45], [-140, -60, 50]] as const) {
    const g = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.3, 1); b.add(g, mat, tm(x * far, -2, z * far));
  }
};

// ---------- 1. palacio: salón del trono ----------
const palacio = (G: THREE.Group) => {
  const b = new Batch();
  const gold = C("#e0b84a"), red = C("#a8282e"), wallM = T("plasterPal", () => plaster("pal", "#efe2c4"));
  b.add(flatQuad(-9, 9, -7, 9, 4.5, 4, 0), T("marble", () => rep(marble(), 1, 1)));
  b.add(wallQuad(-9, 9, 0, 8, -6.5, 3, 1.3), wallM);
  for (const s of [-1, 1]) { const g = wallQuad(-7, 9, 0, 8, 0, 2.5, 1.3); g.rotateY(s * Math.PI / 2); g.translate(-s * 8.5, 0, 0); b.add(g, wallM); }
  b.add(boxGeo(V(-9, 7.4, -6.6), V(9, 7.8, -6.3)), gold);
  // columnas
  for (const x of [-5.6, -3, 3, 5.6]) for (const z of [-4.8, 0.5]) {
    b.add(new THREE.CylinderGeometry(0.32, 0.36, 6.6, 16), C("#f3ece0"), tm(x, 3.5, z));
    b.add(boxGeo(V(x - 0.48, 0, z - 0.48), V(x + 0.48, 0.3, z + 0.48)), gold);
    b.add(boxGeo(V(x - 0.5, 6.7, z - 0.5), V(x + 0.5, 7.0, z + 0.5)), gold);
  }
  // tarima con escalones, alfombra y trono
  b.add(boxGeo(V(-2.6, 0, -6.5), V(2.6, 0.2, -3.0)), C("#c9b48a"));
  b.add(boxGeo(V(-2.0, 0.2, -6.5), V(2.0, 0.42, -3.6)), C("#d9c49a"));
  b.add(flatQuad(-0.85, 0.85, -3.0, 9, 1, 1, 0.012), red);
  for (const x of [-0.92, 0.85]) b.add(flatQuad(x, x + 0.07, -3.0, 9, 1, 1, 0.014), gold);
  b.add(flatQuad(-0.85, 0.85, -3.6, -3.0, 1, 1, 0.205), red);
  b.add(boxGeo(V(-0.75, 0.42, -5.3), V(0.75, 1.0, -4.5)), red); // asiento
  b.add(boxGeo(V(-0.8, 0.42, -5.6), V(0.8, 2.7, -5.3)), gold); // respaldo
  b.add(boxGeo(V(-0.55, 2.7, -5.6), V(0.55, 3.0, -5.3)), gold); b.add(new THREE.SphereGeometry(0.16, 12, 8), C("#d2453b"), tm(0, 3.15, -5.45));
  b.add(boxGeo(V(-0.6, 1.0, -5.32), V(0.6, 2.5, -5.28)), red);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 0.75 - 0.12, 0.42, -5.3), V(s * 0.75 + 0.12, 1.4, -4.5)), gold);
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.13, 12, 8), gold, tm(s * 0.75, 1.45, -4.55));
  // estandartes en la pared
  for (const x of [-4.3, 4.3]) b.add(wallQuad(x - 0.65, x + 0.65, 2.6, 6.0, -6.45), T("bannerPal", () => banner("#a8282e", "#e0b84a")));
  for (const x of [-1.9, 1.9]) b.add(wallQuad(x - 0.45, x + 0.45, 3.2, 5.6, -6.45), T("bannerPal2", () => banner("#2f4a86", "#e0b84a")));
  // ventanas altas
  for (const x of [-7.3, 7.3]) b.add(wallQuad(x - 0.6, x + 0.6, 3, 6.2, -6.45), C("#9fc4e8"));
  // candelabros de pie
  for (const x of [-2.4, 2.4]) {
    b.add(new THREE.CylinderGeometry(0.05, 0.12, 1.7, 8), gold, tm(x, 0.85 + 0.2, -5.6));
    b.add(new THREE.CylinderGeometry(0.18, 0.06, 0.12, 10), gold, tm(x, 1.95, -5.6));
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8), C("#f6f1e4"), tm(x, 2.12, -5.6));
  }
  b.build(G);
};

// ---------- 2. cuarto antiguo con estantes ----------
const cuarto = (G: THREE.Group) => {
  const b = new Batch();
  const wood = T("planksRoom", () => rep(planksHD(), 2, 2), "#c49a6e"), dark = C("#6b4a33"), wallM = T("plasterRoom", () => plaster("room", "#dcc8a0"));
  b.add(flatQuad(-4, 4, -4, 5, 2, 2, 0), wood);
  b.add(wallQuad(-4, 4, 0, 3.6, -3.6, 2, 1), wallM);
  for (const s of [-1, 1]) { const g = wallQuad(-3.6, 5, 0, 3.6, 0, 2, 1); g.rotateY(s * Math.PI / 2); g.translate(-s * 3.6, 0, 0); b.add(g, wallM); }
  b.add(boxGeo(V(-4, 3.3, -3.6), V(4, 3.6, -3.3)), dark); // viga
  b.add(boxGeo(V(-4, 0, -3.58), V(4, 0.18, -3.52)), dark); // zócalo
  const bookCols = ["#8e2a2a", "#2f4a86", "#3f7a4a", "#b8902f", "#5a3b6a", "#a0603a", "#2a5a5a"];
  const shelf = (x0: number, x1: number, books: boolean) => {
    b.add(boxGeo(V(x0, 0, -3.55), V(x1, 2.9, -3.5)), C("#4a3426"));
    for (const x of [x0, x1 - 0.08]) b.add(boxGeo(V(x, 0, -3.55), V(x + 0.08, 2.9, -3.1)), dark);
    b.add(boxGeo(V(x0, 2.82, -3.55), V(x1, 2.95, -3.05)), dark);
    for (let k = 0; k < 4; k++) {
      const y = 0.15 + k * 0.7;
      b.add(boxGeo(V(x0, y, -3.55), V(x1, y + 0.05, -3.1)), dark);
      let x = x0 + 0.12, i = 0;
      while (x < x1 - 0.2) {
        const seed = Math.round(x * 100) + k * 31;
        if (books || hh(seed, 4) < 0.55) {
          const w = 0.05 + hh(seed, 1) * 0.05, h = 0.38 + hh(seed, 2) * 0.22, lean = hh(seed, 5) < 0.12 ? 0.25 : 0;
          b.add(new THREE.BoxGeometry(w, h, 0.3), C(bookCols[(seed + i) % bookCols.length]), tm(x + w / 2, y + 0.05 + h / 2, -3.3, 0, 0, lean));
          x += w + 0.005;
        } else { // frascos, rollos y velas
          const kind = Math.floor(hh(seed, 6) * 3);
          if (kind === 0) b.add(new THREE.CylinderGeometry(0.08, 0.1, 0.26, 10), C("#7fa8a0"), tm(x + 0.1, y + 0.18, -3.3));
          else if (kind === 1) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8), C("#efe2bc"), tm(x + 0.1, y + 0.1, -3.3, Math.PI / 2, 0, 0));
          else b.add(new THREE.SphereGeometry(0.11, 10, 8), C("#b8703a"), tm(x + 0.1, y + 0.16, -3.3));
          x += 0.22;
        }
        i++;
      }
    }
  };
  shelf(-3.4, -0.7, true);
  shelf(1.3, 3.4, false);
  // ventana
  b.add(wallQuad(-0.4, 1.0, 1.3, 2.7, -3.58), C("#a8cbe8"));
  b.add(boxGeo(V(-0.48, 1.22, -3.6), V(1.08, 1.3, -3.4)), dark); b.add(boxGeo(V(-0.48, 2.7, -3.6), V(1.08, 2.78, -3.45)), dark);
  b.add(boxGeo(V(0.27, 1.3, -3.6), V(0.33, 2.7, -3.5)), dark); b.add(boxGeo(V(-0.4, 1.97, -3.6), V(1.0, 2.03, -3.5)), dark);
  // escritorio con libro abierto, vela, tintero y globo terráqueo
  const dx = 1.5, dz = -1.9;
  b.add(boxGeo(V(dx - 0.9, 0.78, dz - 0.45), V(dx + 0.9, 0.86, dz + 0.45)), C("#8a5a34"));
  for (const [x, z] of [[-0.82, -0.38], [0.76, -0.38], [-0.82, 0.32], [0.76, 0.32]]) b.add(boxGeo(V(dx + x, 0, dz + z), V(dx + x + 0.07, 0.78, dz + z + 0.07)), dark);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.34, 0.03, 0.42), C("#f3ead2"), tm(dx - 0.3 + s * 0.17, 0.89, dz + 0.05, 0, 0, s * -0.08));
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 10), C("#3a3d44"), tm(dx + 0.15, 0.9, dz - 0.1));
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), C("#f6f1e4"), tm(dx + 0.55, 0.96, dz - 0.2));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8), fog: false }));
  flame.position.set(dx + 0.55, 1.1, dz - 0.2); flame.layers.set(NOINK); G.add(flame);
  b.add(new THREE.SphereGeometry(0.2, 18, 12), C("#5a8fb8"), tm(dx + 0.55, 1.12 + 0.1, dz + 0.2));
  b.add(new THREE.CylinderGeometry(0.03, 0.09, 0.18, 8), C("#b8902f"), tm(dx + 0.55, 0.95, dz + 0.2));
  // baúl y alfombra
  b.add(boxGeo(V(-3.2, 0, -2.4), V(-2.2, 0.55, -1.8)), C("#7a4b2a"));
  b.add(boxGeo(V(-3.22, 0.5, -2.42), V(-2.18, 0.6, -1.78)), C("#3a3d44"));
  b.add(flatQuad(-1.6, 1.0, -2.6, 0.6, 1, 1, 0.01), T("rug", () => stripes("#8e2a2a", "#a8463a")));
  b.build(G);
};

// ---------- 3. mercado ----------
const mercado = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-30, 30, -40, 12, 15, 13, 0), T("cobbleM", () => rep(cobbleHD(), 1, 1)));
  const fruits = ["#d2453b", "#f08a2c", "#7fb26a", "#e8c45a", "#8e3a6a"];
  const stall = (x: number, z: number, a: string, bb: string, ry: number, seed: number) => {
    const M = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1));
    const add = (g: THREE.BufferGeometry, m: THREE.Material, l: THREE.Matrix4 = new THREE.Matrix4()) => b.add(g, m, new THREE.Matrix4().multiplyMatrices(M, l));
    for (const [px, pz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) add(new THREE.CylinderGeometry(0.05, 0.05, pz < 0 ? 2.5 : 2.1, 6), C("#7a4b2a"), tm(px, pz < 0 ? 1.25 : 1.05, pz));
    add(new THREE.BoxGeometry(2.4, 0.08, 1.5), T("awn" + a + bb, () => stripes(a, bb)), tm(0, 2.3, 0, -0.27, 0, 0));
    add(new THREE.BoxGeometry(2.2, 0.85, 0.9), C("#9a6a40"), tm(0, 0.425, 0.15));
    for (let i = 0; i < 3; i++) {
      const cx = -0.7 + i * 0.7;
      add(new THREE.BoxGeometry(0.55, 0.14, 0.5), C("#c49a63"), tm(cx, 0.92, 0.15));
      for (let k = 0; k < 7; k++) add(new THREE.SphereGeometry(0.075, 8, 6), C(fruits[(seed + i) % fruits.length]), tm(cx - 0.18 + (k % 4) * 0.12, 1.04 + (k > 3 ? 0.06 : 0), 0.05 + (k % 2) * 0.16));
    }
    add(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 12), C("#b48c45"), tm(1.4, 0.15, 0.7));
    add(new THREE.SphereGeometry(0.2, 12, 8), C("#b8703a"), tm(-1.45, 0.2, 0.75));
  };
  stall(-2.3, -3.2, "#c8322e", "#f6f1e4", 0.35, 0);
  stall(2.5, -4.6, "#2f6f8f", "#f6f1e4", -0.35, 2);
  stall(-2.6, -8.5, "#3f7a4a", "#f1e2b8", 0.2, 1);
  stall(2.8, -9.5, "#e0a030", "#8e2a2a", -0.25, 3);
  for (const [x, z] of [[-3.6, -1.4], [-3.9, -2.0], [3.8, -2.2], [1.6, -7]]) barrel(b, x, z, 0.9);
  for (const [x, z] of [[3.4, -1.6], [-1.2, -6.4]]) b.add(boxGeo(V(x - 0.3, 0, z - 0.3), V(x + 0.3, 0.55, z + 0.3)), C("#b48c55"));
  // casas al fondo
  const walls = ["#efe8da", "#e8c9a0", "#d9e0c8", "#f0d8c8"], roofs = ["#a0453a", "#6a4b46", "#8a5a3a"];
  for (let i = 0; i < 6; i++) {
    const x0 = -12 + i * 4.1, h = 3.6 + hh(i, 3) * 1.6;
    gable(b, x0, x0 + 3.8, -18, -13.5, h, h + 2, C(walls[i % 4]), T("roofM" + (i % 3), () => roofHD(roofs[i % 3])));
    b.add(boxGeo(V(x0 + 1.4, 0, -13.5), V(x0 + 2.3, 2, -13.44)), C("#5a3b2a"));
    for (const wx of [0.5, 2.8]) b.add(boxGeo(V(x0 + wx, 2.4, -13.5), V(x0 + wx + 0.6, 3.1, -13.44)), C("#2e3e5a"));
  }
  b.build(G);
};

// ---------- 4. campo de batalla ----------
const batalla = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-300, 300, -300, 30, 150, 82, 0), T("grassBat", () => grassHD()));
  for (let i = 0; i < 14; i++) { const x = (hh(i, 1) - 0.5) * 24, z = -2 - hh(i, 2) * 18, r = 0.8 + hh(i, 3) * 1.6;
    const g = new THREE.CircleGeometry(r, 10); g.rotateX(-Math.PI / 2); b.add(g, C("#8a6a48"), tm(x, 0.008 + i * 0.0005, z)); }
  hills(b, C("#7fae5a"));
  // empalizada al fondo
  for (let i = 0; i < 46; i++) { const x = -23 + i, z = -20 - Math.sin(i * 0.4) * 0.6;
    b.add(new THREE.CylinderGeometry(0.16, 0.18, 2.6, 6), C("#8a5a34"), tm(x, 1.3, z)); b.add(new THREE.ConeGeometry(0.17, 0.4, 6), C("#8a5a34"), tm(x, 2.8, z)); }
  // tiendas de campaña a rayas
  const tents: [number, number, string][] = [[-6, -12, "#c8322e"], [-2.5, -14, "#2f4a86"], [5, -13, "#c8322e"], [8.5, -15, "#e0b84a"]];
  for (const [x, z, c] of tents) {
    b.add(new THREE.CylinderGeometry(1.3, 1.3, 1.4, 12), T("tent" + c, () => stripes(c, "#f6f1e4")), tm(x, 0.7, z));
    b.add(new THREE.ConeGeometry(1.5, 1.4, 12), C(c), tm(x, 2.1, z));
  }
  // catapulta
  const cx = 4, cz = -7;
  b.add(boxGeo(V(cx - 0.9, 0.3, cz - 0.6), V(cx + 0.9, 0.5, cz + 0.6)), C("#8a5a34"));
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.62, 0.62]) b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), C("#6b4a33"), tm(cx + sx, 0.32, cz + sz, Math.PI / 2, 0, 0));
  for (const sz of [-0.45, 0.45]) b.add(new THREE.BoxGeometry(0.12, 1.4, 0.12), C("#7a4b2a"), tm(cx - 0.1, 1.1, cz + sz, 0, 0, 0.25));
  b.add(new THREE.BoxGeometry(2.4, 0.12, 0.14), C("#7a4b2a"), tm(cx + 0.1, 1.2, cz, 0, 0, 0.6));
  b.add(new THREE.CylinderGeometry(0.25, 0.15, 0.2, 10), C("#6b4a33"), tm(cx + 1.05, 1.95, cz));
  // lanzas clavadas, escudos en el suelo, piedras
  for (let i = 0; i < 6; i++) { const x = -4.5 + i * 0.35 + hh(i, 7), z = -5 - hh(i, 8) * 2;
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), C("#8a5a34"), tm(x, 1.0, z, 0.1 * (hh(i, 9) - 0.5), 0, 0.2 * (hh(i, 10) - 0.5)));
    b.add(new THREE.ConeGeometry(0.06, 0.2, 4), C("#b9c0c8"), tm(x, 2.2, z)); }
  for (const [x, z, c] of [[-1.6, -3.4, "#2f4a86"], [2.2, -2.6, "#c8322e"]] as const) b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16), C(c), tm(x, 0.06, z, 0.12, 0, 0.1));
  for (let i = 0; i < 8; i++) b.add(new THREE.DodecahedronGeometry(0.2 + hh(i, 11) * 0.3), C("#8c88a3"), tm((hh(i, 12) - 0.5) * 16, 0.1, -3 - hh(i, 13) * 12));
  b.build(G);
  for (const [x, z, c] of [[-7.5, -11, "#c8322e"], [-0.8, -13.5, "#2f4a86"], [6.8, -12, "#c8322e"]] as const) { const bb = new Batch(); pole(G, bb, x, z, 4.2, flagTex(c, "#f6f1e4")); bb.build(G); }
};

// ---------- 5. aldea ----------
const aldea = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-300, 300, -300, 30, 150, 82, 0), T("grassAld", () => grassHD()));
  b.add(flatQuad(-1.1, 1.1, -30, 8, 1, 10, 0.01), C("#b08a5a"));
  hills(b, C("#7fae5a"));
  const thatchM = T("thatchM", () => rep(thatch(), 1, 1));
  const walls = [T("aldW1", () => plaster("aw1", "#efe6d2")), T("aldW2", () => plaster("aw2", "#e6d2b0"))];
  const house = (x: number, z: number, w: number, d: number, i: number) => {
    gable(b, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 2.4, 4.2, walls[i % 2], thatchM);
    b.add(boxGeo(V(x - 0.4, 0, z + d / 2), V(x + 0.4, 1.8, z + d / 2 + 0.05)), C("#5a3b2a"));
    b.add(boxGeo(V(x + 0.8, 1.0, z + d / 2), V(x + 1.4, 1.6, z + d / 2 + 0.05)), C("#2e3e5a"));
    for (const s of [-1, 1]) b.add(boxGeo(V(x + s * w / 2 - 0.08, 0, z + d / 2), V(x + s * w / 2 + 0.08, 2.4, z + d / 2 + 0.08)), C("#6b4a33")); // vigas
    b.add(boxGeo(V(x - w / 2, 2.3, z + d / 2), V(x + w / 2, 2.4, z + d / 2 + 0.08)), C("#6b4a33"));
  };
  house(-4.2, -6, 4, 3.2, 0); house(4.5, -8.5, 4.4, 3.4, 1); house(-5, -15, 4.2, 3.2, 1); house(3.6, -18, 3.8, 3, 0); house(-1, -24, 4, 3, 0);
  // pozo
  const wx = 2.2, wz = -3.4;
  b.add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 16, 1, true), T("wellStone", () => rep(stoneHD("wellStoneHD", ["#b8b0a0", "#a8a090", "#c4bcac", "#9c9484"], "#6a6458"), 1, 1)), tm(wx, 0.4, wz));
  b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 16), C("#1e2a44"), tm(wx, 0.55, wz));
  for (const s of [-1, 1]) b.add(boxGeo(V(wx + s * 0.7 - 0.06, 0, wz - 0.06), V(wx + s * 0.7 + 0.06, 1.9, wz + 0.06)), C("#6b4a33"));
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), C("#6b4a33"), tm(wx, 1.6, wz, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(1.0, 0.06, 1.8), thatchM, tm(wx + s * 0.4, 2.15, wz, 0, 0, -s * 0.6));
  b.add(new THREE.CylinderGeometry(0.15, 0.12, 0.22, 10), C("#8a5a34"), tm(wx, 1.15, wz));
  // pajares, carreta, árboles, cerca lejana
  for (const [x, z] of [[-2.6, -9.5], [-1.8, -10.4], [6, -4]] as const) b.add(new THREE.SphereGeometry(0.85, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), C("#e2c06a"), tm(x, 0, z));
  b.add(boxGeo(V(-3.6, 0.5, -3.6), V(-2.0, 0.85, -2.7)), C("#8a5a34"));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14), C("#6b4a33"), tm(-2.8, 0.42, -3.15 + s * 0.5, Math.PI / 2, 0, 0));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), C("#6b4a33"), tm(-1.5, 0.45, -3.15, 0, 0, 1.3));
  for (let i = 0; i < 16; i++) { const x = (hh(i, 1) < 0.5 ? -1 : 1) * (7 + hh(i, 2) * 12), z = -4 - hh(i, 3) * 26; tree(b, x, z, 5 + hh(i, 4) * 3, C("#5f9a3e"), C("#6b4a33")); }
  for (let i = 0; i < 9; i++) { const x = 5 + i * 1.2; b.add(boxGeo(V(x, 0, -12.05), V(x + 0.1, 1.0, -11.95)), C("#8a6a48")); }
  b.add(boxGeo(V(5, 0.75, -12.03), V(15.8, 0.85, -11.97)), C("#8a6a48"));
  b.build(G);
};

// ---------- 6. castillo ----------
const castillo = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-300, 300, -300, 30, 150, 82, 0), T("grassCas", () => grassHD()));
  hills(b, C("#7fae5a"), 1.3);
  const st = T("castleStone", () => rep(stoneHD("castleStoneHD", ["#c9c2b2", "#bdb6a6", "#d4cdbd", "#b2ab9b"], "#8a8476"), 1, 1));
  const Z = -34, W = 11;
  // foso y puente levadizo
  const moat = new THREE.RingGeometry(14, 17.5, 48); moat.rotateX(-Math.PI / 2); b.add(moat, C("#3f7fae"), tm(0, 0.02, Z));
  b.add(flatQuad(-1.6, 1.6, Z + 12, Z + 19, 1, 3, 0.18), T("bridgeP", () => rep(planksHD(), 1, 2), "#b08a5a"));
  b.add(flatQuad(-1.3, 1.3, Z + 19, 6, 1, 8, 0.012), C("#b08a5a"));
  // muralla con almenas
  const crenel = (x0: number, x1: number, z0: number, z1: number, y: number) => {
    const n = Math.round(Math.max(x1 - x0, z1 - z0) / 1.1);
    for (let i = 0; i < n; i += 2) { const t0 = i / n, t1 = (i + 1) / n;
      b.add(boxGeo(V(x0 + (x1 - x0) * t0, y, z0 + (z1 - z0) * t0), V(x0 + (x1 - x0) * t1 + (x1 === x0 ? 1 : 0), y + 0.9, z0 + (z1 - z0) * t1 + (z1 === z0 ? 1 : 0)), 1), st); }
  };
  b.add(boxGeo(V(-W, 0, Z + W - 1), V(W, 7, Z + W), 2), st); crenel(-W, W, Z + W - 1, Z + W - 1, 7);
  b.add(boxGeo(V(-W, 0, Z - W), V(W, 7, Z - W + 1), 2), st);
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? W - 1 : -W, 0, Z - W), V(s > 0 ? W : -W + 1, 7, Z + W), 2), st);
  // puerta con rastrillo
  b.add(boxGeo(V(-1.6, 0, Z + W - 0.02), V(1.6, 3.6, Z + W + 0.06)), C("#2a2430"));
  b.add(new THREE.CylinderGeometry(1.6, 1.6, 0.08, 20, 1, false, 0, Math.PI), C("#2a2430"), tm(0, 3.6, Z + W + 0.02, Math.PI / 2, 0, Math.PI / 2));
  for (let i = -3; i <= 3; i++) b.add(boxGeo(V(i * 0.42 - 0.04, 0.4, Z + W + 0.07), V(i * 0.42 + 0.04, 3.9, Z + W + 0.12)), C("#3a3d44"));
  for (let k = 1; k < 5; k++) b.add(boxGeo(V(-1.5, k * 0.8, Z + W + 0.07), V(1.5, k * 0.8 + 0.08, Z + W + 0.12)), C("#3a3d44"));
  // torres
  const tower = (x: number, z: number, r: number, h: number) => {
    b.add(new THREE.CylinderGeometry(r, r * 1.05, h, 20), st, tm(x, h / 2, z));
    b.add(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.6, 20), st, tm(x, h + 0.3, z));
    b.add(new THREE.ConeGeometry(r * 1.25, r * 2.6, 20), C("#2f4a86"), tm(x, h + 0.6 + r * 1.3, z));
    for (let k = 0; k < 3; k++) b.add(boxGeo(V(x - 0.18, h * (0.35 + k * 0.2), z + r - 0.05), V(x + 0.18, h * (0.35 + k * 0.2) + 0.7, z + r + 0.05)), C("#1e1a24"));
  };
  for (const [x, z] of [[-W, Z + W], [W, Z + W], [-W, Z - W], [W, Z - W]] as const) tower(x, z, 2.2, 10);
  for (const s of [-1, 1]) tower(s * 2.4, Z + W, 1.4, 8.5);
  // torre del homenaje
  b.add(boxGeo(V(-4, 0, Z - 5), V(4, 14, Z + 2), 2), st); crenel(-4, 4, Z + 2, Z + 2, 14);
  tower(0, Z - 1.5, 1.6, 18);
  b.build(G);
  for (const [x, z, h] of [[-W, Z + W, 14.8], [W, Z + W, 14.8], [0, Z - 1.5, 21.6]] as const) { const bb = new Batch(); pole(G, bb, x, z, 2.4, flagTex("#c8322e", "#e8c45a"), 1.6, h); bb.build(G); }
  const bb = new Batch(); for (let i = 0; i < 12; i++) { const x = (hh(i, 1) < 0.5 ? -1 : 1) * (20 + hh(i, 2) * 30), z = -10 - hh(i, 3) * 40; tree(bb, x, z, 6 + hh(i, 4) * 3, C("#5f9a3e"), C("#6b4a33")); } bb.build(G);
};

// ---------- 7. bosque de noche ----------
const bosque = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-200, 200, -200, 30, 100, 57, 0), T("grassNight", () => grassHD(), "#6a8a6a"));
  b.add(flatQuad(-0.9, 0.9, -40, 8, 1, 10, 0.01), C("#7a6a58"));
  const trunk = C("#4a3a33"), leafA = C("#2f5a44"), leafB = C("#3a6a4a");
  for (let i = 0; i < 70; i++) {
    const side = hh(i, 1) < 0.5 ? -1 : 1, x = side * (1.6 + hh(i, 2) * 16), z = -2.5 - hh(i, 3) * 40;
    if (z > -7 && Math.abs(x) < 4) continue;
    tree(b, x, z, 5 + hh(i, 4) * 3, i % 2 ? leafA : leafB, trunk, hh(i, 5) < 0.5);
  }
  for (let i = 0; i < 10; i++) { const x = (hh(i, 7) < 0.5 ? -1 : 1) * (1.3 + hh(i, 8) * 2), z = -1 - hh(i, 9) * 8; // hongos
    b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 8), C("#efe6d2"), tm(x, 0.07, z));
    b.add(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), C("#c8322e"), tm(x, 0.13, z)); }
  for (let i = 0; i < 8; i++) b.add(new THREE.DodecahedronGeometry(0.25 + hh(i, 11) * 0.3), C("#6a6a80"), tm((hh(i, 12) < 0.5 ? -1 : 1) * (1.4 + hh(i, 13) * 3), 0.12, -2 - hh(i, 14) * 10));
  b.add(new THREE.CylinderGeometry(0.35, 0.4, 0.5, 12), trunk, tm(-1.7, 0.25, -2.6)); // tocón
  b.build(G);
  // luciérnagas
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.6, 1.2), fog: false });
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), fm);
    m.position.set((hh(i, 21) - 0.5) * 7, 0.4 + hh(i, 22) * 2.2, -0.5 - hh(i, 23) * 9); m.layers.set(NOINK); m.userData.fly = i; m.userData.x0 = m.position.x; G.add(m); }
};


// ---------- tienda de Llorente (Santafé, 1810) ----------
/** florero de porcelana blanca con bordes dorados y flores azules (alto ~0,34 m) */
export const florero3D = () => {
  const pts = [[0, 0], [0.06, 0], [0.065, 0.02], [0.05, 0.04], [0.075, 0.1], [0.09, 0.17], [0.085, 0.23], [0.06, 0.28], [0.055, 0.31], [0.075, 0.34], [0.07, 0.345]].map(([x, y]) => new THREE.Vector2(x, y));
  const tex = ctex("florPorc", 512, 256, (g) => {
    g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#e2b84a"; g.fillRect(0, 0, 512, 22); g.fillRect(0, 232, 512, 24); g.fillRect(0, 70, 512, 8);
    g.strokeStyle = "#3d6fb0"; g.fillStyle = "#3d6fb0"; g.lineWidth = 5;
    for (let k = 0; k < 4; k++) { const x = 64 + k * 128; g.beginPath(); g.moveTo(x, 210); g.quadraticCurveTo(x - 24, 160, x, 110); g.stroke();
      for (const [dx, dy] of [[-16, 180], [14, 150], [-12, 126]]) { g.beginPath(); g.ellipse(x + dx, dy, 13, 7, dx < 0 ? -0.6 : 0.6, 0, 7); g.fill(); }
      g.beginPath(); g.arc(x, 104, 10, 0, 7); g.fill(); }
  });
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), lam("florPorcM", () => ({ map: tex })));
  m.name = "florero"; return m;
};
const tienda = (G: THREE.Group) => {
  const b = new Batch();
  const wood = T("planksShop", () => rep(planksHD(), 2, 2), "#c49a6e"), dark = C("#5e3f2b"), wallM = T("plasterShop", () => plaster("shop", "#f0e4c8"));
  b.add(flatQuad(-3.6, 3.6, -3.6, 3.6, 2, 2, 0), wood);
  b.add(wallQuad(-3.6, 3.6, 0, 3.4, -3.6, 2, 1), wallM);
  for (const s of [-1, 1]) { const g = wallQuad(-3.6, 3.6, 0, 3.4, 0, 2, 1); g.rotateY(s * Math.PI / 2); g.translate(-s * 3.6, 0, 0); b.add(g, wallM); }
  // pared del frente (z = 3.6) con puerta abierta a la calle (x 0.3..1.5)
  const fw = (x0: number, x1: number, y0: number, y1: number, z: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.rotateY(Math.PI); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); return g; };
  for (const [x0, x1] of [[-3.6, 0.3], [1.5, 3.6]]) b.add(fw(x0, x1, 0, 3.4, 3.6), wallM);
  b.add(fw(0.3, 1.5, 2.5, 3.4, 3.6), wallM);
  for (const x of [0.22, 1.5]) b.add(boxGeo(V(x, 0, 3.5), V(x + 0.08, 2.55, 3.7)), dark);
  b.add(boxGeo(V(0.22, 2.48, 3.5), V(1.58, 2.58, 3.7)), dark);
  // ventana del frente con barrotes
  b.add(boxGeo(V(-2.4, 1.1, 3.55), V(-1.0, 2.3, 3.62)), C("#b9d6ee"));
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(-2.35 + k * 0.32, 1.1, 3.5), V(-2.31 + k * 0.32, 2.3, 3.54)), dark);
  // calle de afuera: empedrado y casa blanca con balcón de madera enfrente
  b.add(flatQuad(-6, 8, 3.6, 12, 4, 3, -0.01), T("cobbleShop", () => rep(cobbleHD(), 1, 1)));
  b.add(fw(-6, 8, 0, 6, 9), C("#f3eee2"));
  b.add(boxGeo(V(-2, 3.0, 8.3), V(4, 3.12, 9)), C("#6b3f22"));
  for (let k = 0; k < 13; k++) b.add(boxGeo(V(-2 + k * 0.5, 3.12, 8.3), V(-1.95 + k * 0.5, 3.8, 8.36)), C("#6b3f22"));
  b.add(boxGeo(V(-2, 3.8, 8.28), V(4, 3.88, 8.4)), C("#6b3f22"));
  b.add(boxGeo(V(0.4, 0, 8.9), V(1.4, 2.2, 8.98)), C("#2f6a3f"));
  // viga y zócalo
  b.add(boxGeo(V(-3.6, 3.15, -3.6), V(3.6, 3.4, -3.35)), dark);
  b.add(boxGeo(V(-3.6, 0, -3.58), V(3.6, 0.18, -3.52)), dark);
  // estantes del fondo: rollos de tela, platos y jarras de porcelana
  const telas = ["#b33a3a", "#2f4a86", "#e8d9b0", "#3f7a4a", "#c98a2f", "#7a3f6a", "#f3eee2"];
  for (const [x0, x1] of [[-3.3, -0.2], [0.4, 3.3]] as const) {
    b.add(boxGeo(V(x0, 0, -3.55), V(x1, 2.9, -3.5)), C("#4a3426"));
    for (const x of [x0, x1 - 0.08]) b.add(boxGeo(V(x, 0, -3.55), V(x + 0.08, 2.9, -3.1)), dark);
    for (let k = 0; k < 4; k++) {
      const y = 0.25 + k * 0.68;
      b.add(boxGeo(V(x0, y, -3.55), V(x1, y + 0.05, -3.1)), dark);
      for (let x = x0 + 0.2, i = 0; x < x1 - 0.2; i++) {
        const seed = Math.round(x * 100) + k * 31;
        if (x0 < 0 && k < 3) { b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 12), C(telas[(seed + i) % telas.length]), tm(x + 0.1, y + 0.16, -3.3, 0, 0, Math.PI / 2)); x += 0.25; }
        else if (hh(seed, 3) < 0.5) { b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20), C("#f6f3ec"), tm(x + 0.16, y + 0.2, -3.45, Math.PI / 2 - 0.15, 0, 0)); x += 0.36; }
        else { b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.26, 12), C(hh(seed, 7) < 0.5 ? "#f6f3ec" : "#3d6fb0"), tm(x + 0.1, y + 0.18, -3.3)); x += 0.26; }
      }
    }
  }
  // mostrador
  b.add(boxGeo(V(-2.4, 0, -1.95), V(2.4, 0.95, -1.35)), C("#8a5a34"));
  b.add(boxGeo(V(-2.5, 0.95, -2.0), V(2.5, 1.02, -1.3)), C("#6b4428"));
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(-2.2 + k * 0.8, 0.15, -1.33), V(-1.75 + k * 0.8, 0.8, -1.3)), C("#7a4d2d"));
  // balanza y telas sobre el mostrador
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.45, 8), C("#b8902f"), tm(-1.7, 1.24, -1.7));
  b.add(boxGeo(V(-1.98, 1.44, -1.72), V(-1.42, 1.47, -1.68)), C("#b8902f"));
  for (const x of [-1.95, -1.45]) b.add(new THREE.CylinderGeometry(0.1, 0.06, 0.04, 12), C("#b8902f"), tm(x, 1.3, -1.7));
  b.add(boxGeo(V(1.3, 1.02, -1.9), V(2.1, 1.14, -1.45)), C("#b33a3a"));
  b.add(boxGeo(V(1.35, 1.14, -1.85), V(2.0, 1.24, -1.5)), C("#2f4a86"));
  b.build(G);
  const fl = florero3D(); fl.position.set(0.2, 1.02, -1.65); G.add(fl);
};
const techo = (G: THREE.Group, x0: number, x1: number, z0: number, z1: number, y: number) => {
  const b = new Batch(), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  b.add(g, C("#7a5236"));
  for (let z = z0 + 0.4; z < z1; z += 1.1) b.add(boxGeo(V(x0, y - 0.18, z), V(x1, y, z + 0.16)), C("#4e3322"));
  b.build(G);
};
const noche = (b: Batch, x0: number, x1: number, y0: number, y1: number, z: number) => b.add(wallQuad(x0, x1, y0, y1, z), C("#1d2a4e"));
const tiendaT = (G: THREE.Group) => { tienda(G); techo(G, -3.6, 3.6, -3.6, 3.6, 3.4); };
const cuartoNoche = (G: THREE.Group) => { cuarto(G); techo(G, -3.6, 3.6, -3.6, 5, 3.6); const b = new Batch(); noche(b, -0.4, 1.0, 1.3, 2.7, -3.575); b.build(G);
  const luna = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.1), fog: false })); luna.position.set(0.65, 2.4, -3.57); luna.layers.set(NOINK); G.add(luna); };
const plaza = (G: THREE.Group) => { mercado(G); capasLejanas(G, "montana", 26); };
const palacioNoche = (G: THREE.Group) => {
  palacio(G);
  for (const x of [-2.4, 2.4]) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8), fog: false })); fl.position.set(x, 2.3, -5.6); fl.layers.set(NOINK); G.add(fl); }
  // mesa con papel y tintero frente al trono
  const b = new Batch();
  b.add(boxGeo(V(-0.9, 0.78, -2.3), V(0.9, 0.86, -1.5)), C("#8a5a34"));
  for (const [x, z] of [[-0.85, -2.25], [0.78, -2.25], [-0.85, -1.58], [0.78, -1.58]]) b.add(boxGeo(V(x, 0, z), V(x + 0.07, 0.78, z + 0.07)), C("#5e3f2b"));
  b.add(new THREE.BoxGeometry(0.5, 0.01, 0.36), C("#f3ead2"), tm(-0.1, 0.87, -1.85, 0, 0.15, 0));
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.07, 10), C("#3a3d44"), tm(0.45, 0.9, -1.9));
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), C("#f6f1e4"), tm(-0.6, 0.96, -2.05));
  for (const x of [-7.3, 7.3]) noche(b, x - 0.6, x + 0.6, 3, 6.2, -6.44);
  b.build(G);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8), fog: false })); fl.position.set(-0.6, 1.1, -2.05); fl.layers.set(NOINK); G.add(fl);
};
export const ESCENAS: ((g: THREE.Group) => void)[] = [tiendaT, plaza, palacioNoche, cuartoNoche];
/** mueve las luciérnagas de un grupo */
export const animar = (g: THREE.Group, t: number) => {
  for (const c of g.children) if (c.userData.fly !== undefined) { const i = c.userData.fly as number;
    c.position.y = 0.4 + hh(i, 22) * 2.2 + 0.15 * Math.sin(t * 1.7 + i); c.position.x = (c.userData.x0 as number) + 0.12 * Math.sin(t * 1.3 + i * 2); }
};
void beam;
