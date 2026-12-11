// Escenarios de "El galeón San José" (cada uno en su grupo; la cámara mira hacia -z):
// 0 bahía de Cartagena (lancha, muelle, murallas y casas de colores al fondo)
// 1 cubierta del galeón (mástiles, velas, cofre abierto; barcos ingleses en el horizonte)
// 2 mar abierto (el galeón por fuera, que se inclina y se hunde; barco inglés; bote de los que se salvaron)
// 3 fondo del mar (restos del barco, cañones de bronce, monedas, robot con luz, peces)
// 4 barco de los cazadores de tesoros (cubierta, cabina blanca, mesa con mapa)
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { rep, ctex, planksHD, stoneHD } from "../bridge/paint";
import { NOINK } from "../bridge/ink";

export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tm = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s));
const flatQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
const C = (hex: string) => lam("g" + hex, () => ({ color: hex }));
const T = (key: string, t: () => THREE.Texture, color?: string) => lam(key, () => ({ map: t(), ...(color ? { color } : {}) }));
const glow = (r: number, g: number, b: number, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), transparent: op < 1, opacity: op, depthWrite: op >= 1, fog: false });

// ---------- texturas ----------
const seaTex = () => ctex("galeonSea", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2f8fb8"); gr.addColorStop(1, "#3a9cc4");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#9fdcf2"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const x = hh(i, 1) * 512, y = hh(i, 2) * 512; g.beginPath(); g.arc(x, y, 12 + hh(i, 3) * 8, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 30; i++) g.fillRect(hh(i, 5) * 512, hh(i, 6) * 512, 10, 3);
});
const sandTex = () => ctex("galeonSand", 512, 512, (g, r) => {
  g.fillStyle = "#4d8a8a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(30,70,75,0.35)" : "rgba(140,190,180,0.3)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 6, 1 + r() * 3, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(150,200,190,0.35)"; g.lineWidth = 4; for (let y = 20; y < 512; y += 46) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 8 * Math.sin(x / 40 + y)); g.stroke(); }
});
const flagBorgona = () => ctex("flagBorgona", 256, 160, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#c22a2e"; g.lineWidth = 22; g.lineCap = "round";
  for (const [a, b, c, d] of [[20, 14, 236, 146], [236, 14, 20, 146]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    for (let k = 1; k < 5; k++) { const x = a + (c - a) * k / 5, y = b + (d - b) * k / 5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fillStyle = "#c22a2e"; g.fill(); } }
});
const flagUnion = () => ctex("flagUnion1707", 256, 160, (g) => {
  g.fillStyle = "#24407e"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#f4f0e6"; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 160); g.moveTo(256, 0); g.lineTo(0, 160); g.stroke();
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 56, 256, 48); g.fillRect(104, 0, 48, 160);
  g.fillStyle = "#c8323a"; g.fillRect(0, 66, 256, 28); g.fillRect(114, 0, 28, 160);
});
const flagColombia = () => ctex("flagColombia", 240, 160, (g) => {
  g.fillStyle = "#f6cf1d"; g.fillRect(0, 0, 240, 80); g.fillStyle = "#2a4aa0"; g.fillRect(0, 80, 240, 40); g.fillStyle = "#cf2b36"; g.fillRect(0, 120, 240, 40);
});
const mapTex = () => ctex("galeonMapa", 512, 384, (g, r) => {
  g.fillStyle = "#e9d6a4"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#9cc7c9"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#e0c98e"; g.beginPath(); g.moveTo(240, 0); g.bezierCurveTo(300, 90, 260, 170, 380, 240); g.lineTo(512, 260); g.lineTo(512, 0); g.closePath(); g.fill();
  g.strokeStyle = "#7a5a32"; g.lineWidth = 3; g.stroke();
  g.strokeStyle = "rgba(90,60,30,0.5)"; g.lineWidth = 2; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(40, 330); g.bezierCurveTo(120, 260, 150, 220, 210, 200); g.stroke(); g.setLineDash([]);
  g.strokeStyle = "#c22a2e"; g.lineWidth = 8; g.beginPath(); g.moveTo(195, 185); g.lineTo(225, 215); g.moveTo(225, 185); g.lineTo(195, 215); g.stroke();
  g.strokeStyle = "rgba(90,60,30,0.6)"; g.lineWidth = 6; g.strokeRect(6, 6, 500, 372);
  void r;
});
const facadeCol = (col: string) => ctex("galeonCasa" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 14);
  for (const x of [40, 150]) { g.fillStyle = "#6b4a33"; g.fillRect(x, 70, 56, 90); g.fillStyle = "#3b2a22"; g.fillRect(x + 6, 76, 44, 78);
    g.fillStyle = "#7a5a3a"; g.fillRect(x - 8, 160, 72, 10); for (let k = 0; k < 6; k++) g.fillRect(x - 6 + k * 13, 160, 4, 28); }
  g.fillStyle = "#c95a3a"; g.fillRect(0, 230, 256, 26);
});

// ---------- agua compartida (se anima) ----------
export const SEA_T: THREE.Texture[] = [];
const seaMesh = (G: THREE.Group, x0: number, x1: number, z0: number, z1: number, rx: number, rz: number, y = 0) => {
  const t = rep(seaTex(), rx, rz); SEA_T.push(t);
  const m = new THREE.Mesh(flatQuad(x0, x1, z0, z1, 1, 1, y), new THREE.MeshLambertMaterial({ map: t }));
  m.receiveShadow = true; G.add(m); return m;
};

// ---------- piezas ----------
type B = Batch;
const pole = (G: THREE.Group, b: B, x: number, z: number, y0: number, h: number, tex: THREE.Texture, w = 1.1) => {
  b.add(new THREE.CylinderGeometry(0.035 * w, 0.045 * w, h, 8), C("#6b4a33"), tm(x, y0 + h / 2, z));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62, 8, 1), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  m.position.set(x + w / 2, y0 + h - w * 0.32, z); m.userData.flag = { w, ph: x + z }; G.add(m);
  return m;
};
/** barco de vela de tres palos visto de costado (proa hacia +x) */
const velero = (G: THREE.Group, b: B, x: number, z: number, s: number, flag: THREE.Texture, hullCol = "#5a3a26") => {
  const hullM = C(hullCol), stripe = C("#d9b04a"), wood = C("#6b4a33"), sail = C("#f1ead8"), iron = C("#2b2830");
  b.add(boxGeo(V(x - 7 * s, -0.8 * s, z - 2 * s), V(x + 7 * s, 2.2 * s, z + 2 * s)), hullM);
  b.add(boxGeo(V(x - 7 * s, 2.2 * s, z - 2 * s), V(x - 3.5 * s, 3.6 * s, z + 2 * s)), hullM);
  b.add(boxGeo(V(x - 7.05 * s, 1.15 * s, z - 2.05 * s), V(x + 7.05 * s, 1.45 * s, z + 2.05 * s)), stripe);
  for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) b.add(boxGeo(V(x - 5 * s + i * 1.6 * s, 0.5 * s, z + sd * 2.06 * s - 0.03), V(x - 4.6 * s + i * 1.6 * s, 0.85 * s, z + sd * 2.06 * s + 0.03)), iron);
  b.add(new THREE.ConeGeometry(2 * s, 3 * s, 4), hullM, tm(x + 8.4 * s, 0.7 * s, z, 0, Math.PI / 4, -Math.PI / 2));
  b.add(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 6 * s, 6), wood, tm(x + 10 * s, 3 * s, z, 0, 0, -1.1));
  for (const [mx, mh] of [[-4, 11], [0, 13], [4, 10]] as const) {
    b.add(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, mh * s, 8), wood, tm(x + mx * s, 2.2 * s + (mh * s) / 2, z));
    for (const [y0, y1, w] of [[0.28, 0.55, 2.8], [0.6, 0.85, 2.2]] as const)
      b.add(boxGeo(V(x + mx * s - 0.06, 2.2 * s + mh * s * y0, z - w * s), V(x + mx * s + 0.06, 2.2 * s + mh * s * y1, z + w * s)), sail);
  }
  pole(G, b, x - 6.6 * s, z, 3.6 * s, 2.6 * s, flag, 1.6 * s);
};
const palma = (b: B, x: number, z: number, h: number, y0 = 0) => {
  const trunk = C("#8a6a44"), leaf = C("#3f8a3a");
  for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.11, 0.14, h / 6, 7), trunk, tm(x + Math.sin(k * 0.4) * 0.12 * k, y0 + h * (k + 0.5) / 6, z));
  const tx = x + Math.sin(2) * 0.7;
  for (let a = 0; a < 7; a++) { const ang = (a / 7) * Math.PI * 2; b.add(new THREE.BoxGeometry(2.2, 0.06, 0.45), leaf, tm(tx + Math.cos(ang) * 1.0, y0 + h - 0.25, z + Math.sin(ang) * 1.0, 0, -ang, -0.45)); }
};
/** cofre de tesoro abierto (oro, plata y esmeraldas) */
export const cofre3D = (s = 1) => {
  const G = new THREE.Group(), b = new Batch();
  const wood = C("#7a4a2a"), band = C("#c9a23e"), dark = C("#4a2c1a");
  b.add(boxGeo(V(-0.42 * s, 0, -0.26 * s), V(0.42 * s, 0.4 * s, 0.26 * s)), wood);
  for (const x of [-0.3, 0.3]) b.add(boxGeo(V((x - 0.04) * s, -0.005, -0.27 * s), V((x + 0.04) * s, 0.41 * s, 0.27 * s)), band);
  b.add(boxGeo(V(-0.06 * s, 0.24 * s, 0.26 * s), V(0.06 * s, 0.36 * s, 0.285 * s)), dark);
  // tapa abierta hacia atrás
  const lid = new THREE.CylinderGeometry(0.26 * s, 0.26 * s, 0.84 * s, 14, 1, false, 0, Math.PI); lid.rotateZ(Math.PI / 2);
  b.add(lid, wood, tm(0, 0.4 * s + 0.2 * s, -0.42 * s, -1.6, 0, 0));
  b.build(G);
  // montón de oro, monedas de plata y esmeraldas (brillan un poco)
  const oro = new THREE.MeshLambertMaterial({ color: "#f2c33a", emissive: "#6a4a08" });
  const pila = new THREE.Mesh(new THREE.SphereGeometry(0.4 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), oro); pila.scale.set(1, 0.32, 0.6); pila.position.set(0, 0.38 * s, 0); G.add(pila);
  for (let i = 0; i < 16; i++) {
    const kind = i % 4, m = kind === 3 ? new THREE.MeshLambertMaterial({ color: "#2fbf6a", emissive: "#0a4a22" }) : kind === 2 ? new THREE.MeshLambertMaterial({ color: "#d8dde4", emissive: "#3a3f46" }) : oro;
    const geo = kind === 3 ? new THREE.OctahedronGeometry(0.055 * s) : new THREE.CylinderGeometry(0.06 * s, 0.06 * s, 0.015 * s, 12);
    const c = new THREE.Mesh(geo, m); c.position.set((hh(i, 1) - 0.5) * 0.62 * s, 0.44 * s + hh(i, 2) * 0.07 * s, (hh(i, 3) - 0.5) * 0.3 * s); c.rotation.set(hh(i, 4) * 2, hh(i, 5) * 3, 0); G.add(c);
  }
  return G;
};
/** lancha de turistas (blanca con franja azul), fondo a y = 0.12 */
const lancha = (b: B, x: number, z: number) => {
  const white = C("#f4f1ea"), blue = C("#2a6fb0"), floor = C("#b98a5a");
  b.add(boxGeo(V(x - 1.0, -0.25, z - 2.4), V(x + 1.0, 0.12, z + 1.6)), white);
  b.add(flatQuad(x - 0.9, x + 0.9, z - 2.3, z + 1.5, 1, 2, 0.125), floor);
  for (const sd of [-1, 1]) { b.add(boxGeo(V(x + sd * 1.0 - 0.06, 0.12, z - 2.4), V(x + sd * 1.0 + 0.06, 0.62, z + 1.6)), white); b.add(boxGeo(V(x + sd * 1.0 - 0.07, 0.3, z - 2.4), V(x + sd * 1.0 + 0.07, 0.42, z + 1.6)), blue); }
  b.add(boxGeo(V(x - 1.0, 0.12, z - 2.5), V(x + 1.0, 0.62, z - 2.38)), white);
  b.add(new THREE.ConeGeometry(1.0, 1.4, 4, 1), white, tm(x, 0.18, z - 3.1, -Math.PI / 2, Math.PI / 4, 0));
  b.add(boxGeo(V(x - 0.9, 0.12, z + 0.6), V(x + 0.9, 0.42, z + 1.0)), C("#e8e2d2"));
};

// ---------- 0. bahía de Cartagena ----------
const bahia = (G: THREE.Group) => {
  const b = new Batch();
  seaMesh(G, -300, 300, -200, 60, 60, 26);
  lancha(b, 0, -2.6);
  // muelle de madera a la derecha (x = 8)
  const deck = T("galeonPlanks", () => rep(planksHD(), 1, 3), "#c9a27a"), post = C("#6b4a33");
  b.add(boxGeo(V(6.4, 0.38, -12), V(9.6, 0.5, 1.5)), deck);
  for (const x of [6.5, 9.5]) for (let z = -11.5; z <= 1; z += 2.5) b.add(new THREE.CylinderGeometry(0.13, 0.15, 1.6, 8), post, tm(x, -0.2, z));
  for (const x of [6.45, 9.55]) b.add(boxGeo(V(x - 0.04, 0.5, -12), V(x + 0.04, 0.6, 1.5)), post);
  // murallas, casas de colores, iglesia y palmas al fondo
  const wall = T("galeonMuralla", () => rep(stoneHD("murallaCtg", ["#d8c49a", "#cdb98e", "#e2cfa6", "#c4af84"], "#a8946a"), 30, 1.2));
  b.add(boxGeo(V(-120, -0.5, -74), V(120, 5, -66)), wall);
  for (let x = -116; x <= 116; x += 4) b.add(boxGeo(V(x, 5, -67.2), V(x + 2, 5.9, -66)), wall);
  const cols = ["#f2b84a", "#e86a5a", "#5fb0c9", "#f4efe2", "#9ac46a", "#e98fb0", "#f2d36a"];
  for (let i = 0; i < 34; i++) { const x = -100 + i * 6 + hh(i, 1) * 2, h = 6 + hh(i, 2) * 5, z = -78 - hh(i, 3) * 8, col = cols[i % cols.length];
    b.add(boxGeo(V(x, 0, z - 6), V(x + 5.6, h, z)), T("gc" + col, () => facadeCol(col)));
    b.add(boxGeo(V(x - 0.1, h, z - 6.1), V(x + 5.7, h + 0.4, z + 0.1)), C("#b85a3a")); }
  // iglesia con cúpula y torre
  b.add(boxGeo(V(14, 0, -96), V(26, 13, -84)), C("#efe2c4"));
  b.add(new THREE.SphereGeometry(4.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), C("#d9774a"), tm(20, 13, -90));
  b.add(boxGeo(V(6, 0, -94), V(11, 24, -89)), C("#f4efe2")); b.add(new THREE.ConeGeometry(3.4, 5, 4), C("#c95a3a"), tm(8.5, 26.5, -91.5, 0, Math.PI / 4, 0));
  for (const [x, z, h] of [[-30, -70, 11], [-22, -71, 9], [34, -70, 10], [42, -71, 12], [-60, -70, 10], [66, -70, 11]] as const) palma(b, x, z, h);
  b.add(boxGeo(V(-300, -0.4, -140), V(300, 14, -120)), C("#7aa36a"));
  b.build(G);
};

// ---------- 1. cubierta del galeón ----------
const cubierta = (G: THREE.Group) => {
  const b = new Batch();
  const deck = T("galeonDeck", () => rep(planksHD(), 2, 4), "#b98a5a"), wood = C("#6b4a33"), rail = C("#5a3a26"), sail = C("#f1ead8"), gold = C("#d9b04a");
  b.add(boxGeo(V(-3.4, -0.4, -16), V(3.4, 0, 3)), deck);
  for (const sd of [-1, 1]) { b.add(boxGeo(V(sd * 3.4 - 0.12, 0, -16), V(sd * 3.4 + 0.12, 1.0, 3)), rail); b.add(boxGeo(V(sd * 3.4 - 0.16, 0.95, -16), V(sd * 3.4 + 0.16, 1.1, 3)), gold); }
  // castillo de popa al fondo con barandas
  b.add(boxGeo(V(-3.4, 0, -16), V(3.4, 2.2, -12.5)), rail); b.add(boxGeo(V(-3.4, 2.2, -16), V(3.4, 2.35, -12.5)), deck);
  for (let x = -3.2; x <= 3.2; x += 0.5) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), gold, tm(x, 2.7, -12.6));
  b.add(boxGeo(V(-0.6, 0, -12.45), V(0.6, 1.7, -12.4)), C("#3b2a22"));
  // mástiles y velas
  for (const [z, h] of [[-4.5, 18], [-10, 15]] as const) {
    b.add(new THREE.CylinderGeometry(0.22, 0.3, h, 10), wood, tm(0.4, h / 2, z));
    for (const [y0, y1, w] of [[0.3, 0.55, 4.2], [0.6, 0.85, 3.3]] as const) {
      const sg = new THREE.PlaneGeometry(w * 2, (y1 - y0) * h, 10, 4); const p = sg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * (1 - (p.getX(i) / w) ** 2));
      sg.computeVertexNormals(); b.add(sg, sail, tm(0.4, h * (y0 + y1) / 2, z + 0.35));
      b.add(new THREE.CylinderGeometry(0.07, 0.07, w * 2.1, 6), wood, tm(0.4, h * y1, z + 0.3, 0, 0, Math.PI / 2));
    }
  }
  // cuerdas, barriles y cañones a los lados
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.015, 0.015, 12, 4), C("#8a7a5a"), tm(sd * 2.0 + 0.4, 6, -4.5 + k * 0.4, 0.05, 0, sd * 0.28));
  for (const [x, z] of [[-2.6, -1.2], [-2.7, -7], [2.7, -8]] as const) { b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 12), C("#8a5a34"), tm(x, 0.425, z)); b.add(new THREE.CylinderGeometry(0.335, 0.335, 0.06, 12), C("#3a3d44"), tm(x, 0.7, z)); }
  for (const sd of [-1, 1]) for (const z of [-2.5, -6.5]) { b.add(new THREE.CylinderGeometry(0.14, 0.2, 1.6, 12), C("#a07a3a"), tm(sd * 2.85, 0.55, z, 0, 0, sd * Math.PI / 2)); b.add(boxGeo(V(sd * 2.5 - 0.3, 0, z - 0.35), V(sd * 2.5 + 0.3, 0.38, z + 0.35)), wood); }
  pole(G, b, -1.2, -15, 2.35, 4.2, flagBorgona(), 1.5);
  // el cofre del tesoro
  const cf = cofre3D(1); cf.position.set(0.55, 0, -2.75); cf.rotation.y = -0.25; cf.userData.cofre = true; G.add(cf);
  // mar alrededor y barcos ingleses en el horizonte
  seaMesh(G, -400, 400, -500, 60, 80, 70, -2.4);
  for (const [x, z, s] of [[-30, -95, 1.2], [14, -120, 1.3], [48, -100, 1.1]] as const) velero(G, b, x, z, s, flagUnion(), "#3a3540");
  b.build(G);
  G.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.position.y < -1) o.position.y += 0; });
};

// ---------- 2. mar abierto: el galeón por fuera ----------
const marAbierto = (G: THREE.Group) => {
  seaMesh(G, -400, 400, -500, 60, 80, 70);
  const gal = new THREE.Group(); gal.position.set(0, 0, -34); gal.userData.galeon = true; G.add(gal);
  const b = new Batch();
  velero(gal, b, 0, 0, 1.5, flagBorgona(), "#6a3f22");
  b.build(gal);
  // humo (esferas grises que crecen) y fuego (brilla)
  const humo = new THREE.Group(); humo.userData.humo = true; humo.position.set(0, 4, -34); G.add(humo);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: i % 3 ? "#7d7a80" : "#5c5960", transparent: true, opacity: 0.92 }));
    m.position.set((hh(i, 1) - 0.5) * 8, hh(i, 2) * 6, (hh(i, 3) - 0.5) * 3); m.userData.i = i; m.layers.set(NOINK); humo.add(m); }
  const fuego = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 2), glow(3.2, 1.6, 0.4, 0.85)); fuego.userData.fuego = true; fuego.position.set(-2, 2.5, -32); fuego.layers.set(NOINK); G.add(fuego);
  const b2 = new Batch();
  velero(G, b2, -40, -62, 1.3, flagUnion(), "#3a3540");
  velero(G, b2, 34, -80, 1.2, flagUnion(), "#3a3540");
  // bote de los que se salvaron (madera)
  const bw = C("#8a5a34"), bd = C("#6b4a33");
  b2.add(boxGeo(V(-0.95, -0.2, -6.4), V(0.95, 0.1, -2.4)), bw);
  for (const sd of [-1, 1]) b2.add(boxGeo(V(sd * 0.95 - 0.06, 0.1, -6.4), V(sd * 0.95 + 0.06, 0.55, -2.4)), bd);
  b2.add(boxGeo(V(-0.95, 0.1, -2.5), V(0.95, 0.55, -2.38)), bd);
  b2.add(new THREE.ConeGeometry(0.95, 1.2, 4, 1), bw, tm(0, 0.15, -7.0, -Math.PI / 2, Math.PI / 4, 0));
  for (const sd of [-1, 1]) b2.add(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), C("#c9a27a"), tm(sd * 1.3, 0.35, -4.6, 0, 0, sd * 1.2));
  b2.build(G);
};

// ---------- 3. fondo del mar ----------
const fondo = (G: THREE.Group) => {
  const b = new Batch();
  b.add(flatQuad(-80, 80, -120, 20, 26, 22, 0), T("galeonSandM", () => sandTex()));
  const rock = C("#3f6466"), rib = C("#4a3a2e"), bronce = C("#b58a3e"), coral = C("#d86a5a");
  for (let i = 0; i < 40; i++) { const x = (hh(i, 1) - 0.5) * 40, z = -4 - hh(i, 2) * 40; if (Math.abs(x) < 2.5 && z > -12) continue;
    b.add(new THREE.IcosahedronGeometry(0.3 + hh(i, 3) * 1.2, 0), rock, tm(x, 0, z, hh(i, 4), hh(i, 5), 0)); }
  // restos del casco: costillas curvas
  for (let k = 0; k < 9; k++) { const z = -9 - k * 1.1; for (const sd of [-1, 1]) {
    const arc = new THREE.TorusGeometry(2.6, 0.12, 6, 10, Math.PI * (0.35 + hh(k, sd + 3) * 0.25)); b.add(arc, rib, tm(sd * 0.2, 0, z, 0, Math.PI / 2, sd > 0 ? 0 : Math.PI)); } }
  b.add(boxGeo(V(-0.3, 0, -19), V(0.3, 0.4, -8.5)), rib);
  // cañones de bronce con su boca (y delfines en relieve como asas)
  for (const [x, z, a] of [[-1.3, -6.2, 0.4], [1.2, -7.4, -0.5], [-0.2, -10.5, 1.3], [2.4, -12, 0.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 14), bronce, tm(x, 0.22, z, Math.PI / 2, 0, a));
    b.add(new THREE.TorusGeometry(0.17, 0.05, 6, 12), bronce, tm(x + Math.sin(a) * 1.0, 0.22, z + Math.cos(a) * 1.0, 0, a, 0));
    for (const sd of [-1, 1]) b.add(new THREE.TorusGeometry(0.09, 0.03, 5, 8, Math.PI), bronce, tm(x + sd * 0.08, 0.42, z, 0, a + Math.PI / 2, 0));
  }
  // monedas, porcelana y corales
  const oro = new THREE.MeshLambertMaterial({ color: "#e8b83a", emissive: "#4a3206" });
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 12), oro); m.position.set((hh(i, 7) - 0.5) * 3, 0.01, -5 - hh(i, 8) * 4); m.rotation.set(hh(i, 9) * 0.4, 0, hh(i, 10) * 0.4); G.add(m); }
  for (const [x, z] of [[0.6, -5.4], [-0.8, -8.2]] as const) b.add(new THREE.LatheGeometry([V(0, 0, 0), V(0.14, 0.02, 0), V(0.2, 0.12, 0), V(0.22, 0.22, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 14), C("#eef0f4"), tm(x, 0.05, z, 0.3, 0, 0.6));
  for (let i = 0; i < 14; i++) { const x = (hh(i, 11) - 0.5) * 24, z = -6 - hh(i, 12) * 22; if (Math.abs(x) < 3) continue; for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.05, 0.08, 0.8, 5), i % 2 ? coral : C("#e8a64a"), tm(x + (k - 1.5) * 0.15, 0.4, z, 0, 0, (k - 1.5) * 0.3)); }
  b.build(G);
  // robot submarino (cuerpo de torpedo, aletas, foco de luz)
  const rob = new THREE.Group(); rob.userData.robot = true; G.add(rob);
  const rb = new Batch(), amar = C("#f2c418");
  rb.add(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 18), amar, tm(0, 0, 0, Math.PI / 2, 0, 0));
  rb.add(new THREE.SphereGeometry(0.28, 18, 10), amar, tm(0, 0, -1.1));
  rb.add(new THREE.ConeGeometry(0.28, 0.6, 18), C("#2b2830"), tm(0, 0, 1.4, Math.PI / 2, 0, 0));
  for (const r of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) rb.add(new THREE.BoxGeometry(0.03, 0.5, 0.35), C("#2b2830"), tm(Math.sin(r) * 0.35, Math.cos(r) * 0.35, 1.2, 0, 0, -r));
  rb.add(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 18), C("#2b2830"), tm(0, 0, -0.4, Math.PI / 2, 0, 0));
  rb.build(rob);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), glow(3, 3, 2.4)); lens.position.set(0, -0.18, -1.2); lens.rotation.x = Math.PI / 2 + 0.6; lens.layers.set(NOINK); rob.add(lens);
  const cono = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.15, 0.8), transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }));
  cono.position.set(0, -2.2, -2.6); cono.rotation.x = -2.2; cono.layers.set(NOINK); rob.add(cono);
  const spot = new THREE.SpotLight("#fff3c8", 40, 16, 0.55, 0.5, 1.2); spot.position.set(0, -0.2, -1.2); rob.add(spot, spot.target); spot.target.position.set(0, -4, -4.5);
  // peces
  const fishes = new THREE.Group(); fishes.userData.peces = true; G.add(fishes);
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 6), new THREE.MeshLambertMaterial({ color: ["#f2c418", "#5fb0c9", "#e8735a"][i % 3] })); f.rotation.z = Math.PI / 2; f.userData.i = i; fishes.add(f); }
};

// ---------- 4. barco de los cazadores de tesoros ----------
const cazadores = (G: THREE.Group) => {
  const b = new Batch();
  const deck = T("galeonDeck2", () => rep(planksHD(), 2, 3), "#c9a27a"), white = C("#f4f1ea"), blue = C("#2a5a8a");
  b.add(boxGeo(V(-2.6, -0.5, -9), V(2.6, 0, 3)), deck);
  for (const sd of [-1, 1]) { b.add(boxGeo(V(sd * 2.6 - 0.08, 0, -9), V(sd * 2.6 + 0.08, 0.85, 3)), white); b.add(boxGeo(V(sd * 2.6 - 0.09, 0.3, -9), V(sd * 2.6 + 0.09, 0.45, 3)), blue); }
  // cabina blanca con ventanas
  b.add(boxGeo(V(-2.2, 0, -9), V(2.2, 2.6, -5.4)), white);
  b.add(boxGeo(V(-2.35, 2.6, -9.1), V(2.35, 2.8, -5.2)), blue);
  for (const x of [-1.4, 0, 1.4]) b.add(boxGeo(V(x - 0.45, 1.4, -5.39), V(x + 0.45, 2.1, -5.36)), C("#3a5a7a"));
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 3, 6), C("#4a4a50"), tm(1.6, 4.2, -7));
  pole(G, b, -1.8, -8.5, 2.8, 2.2, flagColombia(), 1.0);
  // mesa con el mapa y cajas
  b.add(boxGeo(V(-0.9, 0, -3.6), V(0.9, 0.9, -2.6)), C("#7a5a3a"));
  b.add(flatQuad(-0.85, 0.85, -3.55, -2.65, 1, 1, 0.905), T("galeonMapaM", () => mapTex()));
  for (const [x, z] of [[1.9, -1.2], [-1.9, -4.5]] as const) b.add(boxGeo(V(x - 0.35, 0, z - 0.3), V(x + 0.35, 0.55, z + 0.3)), C("#8a6a44"));
  seaMesh(G, -400, 400, -500, 60, 80, 70, -1.2);
  b.build(G);
};

export const ESCENAS: ((g: THREE.Group) => void)[] = [bahia, cubierta, marAbierto, fondo, cazadores];

/** anima el agua, las banderas, el humo, el galeón que se hunde, el robot y los peces */
export const animar = (g: THREE.Group, t: number, hundir = 0, humoK = 0, robot?: { pos: [number, number, number] }) => {
  for (const s of SEA_T) s.offset.set(t * 0.015, t * 0.03);
  g.traverse((o) => {
    const fl = o.userData.flag as { w: number; ph: number } | undefined;
    if (fl) { const p = (o as THREE.Mesh).geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + fl.w / 2; p.setZ(i, 0.08 * fl.w * Math.sin(x * 4 / fl.w - t * 5 + fl.ph) * (x / fl.w)); } p.needsUpdate = true; }
    if (o.userData.galeon) { o.rotation.z = -0.35 * hundir; o.rotation.x = 0.12 * hundir; o.position.y = -9 * hundir * hundir; }
    if (o.userData.humo) for (const c of o.children) { const i = c.userData.i as number, k = Math.max(0, humoK - hh(i, 6) * 0.3);
      c.visible = k > 0; c.scale.setScalar(0.5 + k * (2.2 + hh(i, 4) * 1.6)); c.position.y = hh(i, 2) * 6 + k * 6; }
    if (o.userData.fuego) { const k = humoK > 0 ? Math.max(0, 1 - humoK * 1.3) : 0; o.visible = k > 0.02; o.scale.setScalar(0.4 + 1.6 * (1 - k)); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.85 * k; }
    if (o.userData.robot && robot) o.position.set(...robot.pos);
    if (o.userData.peces) for (const c of o.children) { const i = c.userData.i as number, r = 3 + hh(i, 1) * 6, sp = (0.3 + hh(i, 2) * 0.4) * (i % 2 ? 1 : -1);
      c.position.set(Math.cos(t * sp + i) * r, 1 + hh(i, 3) * 4, -8 + Math.sin(t * sp + i) * r * 0.6); c.rotation.y = -t * sp - i + (sp > 0 ? 0 : Math.PI); }
  });
};
