// Escenarios de "Jimmie Angel y el Salto Ángel" (cada uno en su grupo, centrado en el origen, la cámara mira hacia -z):
// 0 la selva frente al Auyantepui con el Salto Ángel, 1 la cima del tepuy (roca negra, barro), 2 sendero por la selva.
// avion(): la avioneta "El Río Caroní" (nariz hacia +x, ruedas en y = 0), con la hélice ("helice") y el asiento del piloto ("asiento").
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { ctex, rep, cloudHD } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { capasLejanas, detallesPiso } from "../fondo/profundidad";
import { CASCADA_X } from "./story";

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tm = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const flatQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
const C = (hex: string) => lam("ag" + hex, () => ({ color: hex }));
const I = new THREE.Matrix4();
/** cilindro de a hasta b */
const palo = (b: Batch, m: THREE.Material, a: THREE.Vector3, c: THREE.Vector3, r: number) => {
  const d = c.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 8);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  b.add(g, m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, V(1, 1, 1)));
};

// ---------- texturas ----------
const rocaTex = () => ctex("tepuiRoca", 512, 512, (g, r) => {
  g.fillStyle = "#8a5a44"; g.fillRect(0, 0, 512, 512);
  const cols = ["#6e4636", "#a06a4c", "#7a4e3c", "#94604a", "#5a3a30"];
  for (let x = 0; x < 512;) { const w = 8 + r() * 40; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.55; g.fillRect(x, 0, w, 512); x += w; }
  g.globalAlpha = 0.5; g.strokeStyle = "#2e2220";
  for (let i = 0; i < 46; i++) { const x = r() * 512; g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, r() * 200); g.lineTo(x + (r() - 0.5) * 14, 300 + r() * 212); g.stroke(); }
  g.globalAlpha = 0.18; g.strokeStyle = "#f0c9a0"; g.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 30); g.stroke(); }
  g.globalAlpha = 1;
});
const cimaTex = () => ctex("tepuiCima", 512, 512, (g, r) => {
  g.fillStyle = "#56535a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = ["#46434b", "#66626a", "#4d4a52", "#5f6a4a", "#7a7a52"][Math.floor(r() * 5)]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 4 + r() * 16, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.45; g.strokeStyle = "#2c2a30"; g.lineWidth = 3;
  for (let i = 0; i < 30; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
});
const barroTex = () => ctex("barroAngel", 512, 512, (g, r) => {
  g.fillStyle = "#5e4530"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = ["#4a3524", "#6e523a", "#3f2e20"][Math.floor(r() * 3)]; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 18, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.5; g.fillStyle = "#8aa0b0"; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 30, 6 + r() * 10, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const selvaPiso = () => ctex("selvaPiso", 512, 512, (g, r) => {
  g.fillStyle = "#3d5a2c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = ["#2f4a22", "#4d6b32", "#5a4a2e", "#36502a", "#6a7a38"][Math.floor(r() * 5)]; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 14, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
/** agua de la cascada: rayas verticales que se repiten (se mueve con offset.y) */
export const aguaTex = () => {
  const t = ctex("cascadaAgua", 256, 1024, (g, r) => {
    g.clearRect(0, 0, 256, 1024);
    for (let i = 0; i < 160; i++) {
      const x = 10 + r() * 236, w = 3 + r() * 14, y = r() * 1024, h = 80 + r() * 420, a = 0.35 + r() * 0.6;
      const c = r() < 0.7 ? "255,255,255" : "190,222,240";
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.3, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; for (const dy of [0, -1024, 1024]) { g.save(); g.translate(0, dy); g.fillRect(x, y, w, h); g.restore(); }
    }
    const fade = g.createLinearGradient(0, 0, 256, 0); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(0.12, "rgba(0,0,0,0)"); fade.addColorStop(0.88, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out"; g.fillStyle = fade; g.fillRect(0, 0, 256, 1024); g.globalCompositeOperation = "source-over";
  });
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; return t;
};

// ---------- árboles ----------
const HOJAS = ["#3f7a33", "#4f8a3a", "#2f6a2e", "#5d9a44", "#36702f"];
const arbol = (b: Batch, x: number, z: number, h: number, i: number, y = 0) => {
  b.add(new THREE.CylinderGeometry(h * 0.025, h * 0.04, h * 0.7, 6), C("#5e4430"), tm(x, y + h * 0.35, z));
  const r = h * 0.24;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + i, d = k ? r * 0.7 : 0;
    b.add(new THREE.IcosahedronGeometry(r * (k ? 0.75 : 1), 1), C(HOJAS[(i + k) % 5]), tm(x + Math.cos(a) * d, y + h * (0.75 + (k ? 0.05 : 0.12)), z + Math.sin(a) * d * 0.7, 0, 0, 0, 1, 0.7, 1));
  }
};
const helecho = (b: Batch, x: number, z: number, s: number, i: number) => {
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + i;
    b.add(new THREE.SphereGeometry(1, 8, 4), C(HOJAS[(i + k) % 5]), tm(x + Math.cos(a) * 0.35 * s, 0.25 * s, z + Math.sin(a) * 0.35 * s, 0, -a, 0.55, 0.55 * s, 0.07 * s, 0.17 * s));
  }
};
const nubes = (G: THREE.Group, list: [number, number, number, number][]) => {
  list.forEach(([x, y, z, w], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(i % 4), transparent: true, depthWrite: false, color: new THREE.Color(1.08, 1.08, 1.1), opacity: 0.92 }));
    s.position.set(x, y, z); s.scale.set(w, w / 2, 1); s.layers.set(NOINK); G.add(s);
  });
};

// ---------- 0: la selva frente al Auyantepui y el Salto Ángel ----------
const cascada = (G: THREE.Group) => {
  const b = new Batch(), roca = lam("agRoca", () => ({ map: rep(rocaTex(), 1, 1) }));
  b.add(flatQuad(-500, 500, -480, 80, 1, 1), C("#3f6e34"), I);
  // pared del tepuy por tramos, con la cima verde oscuro
  for (let i = 0; i < 22; i++) {
    const x0 = -230 + i * 21, x1 = x0 + 21 + hh(i, 1) * 3, cerca = x1 > CASCADA_X - 14 && x0 < CASCADA_X + 14, top = 138 + hh(i, 2) * 16 - (cerca ? 4 : 0), z1 = cerca ? -199 : -190 + hh(i, 3) * 7;
    b.add(boxGeo(V(x0, -2, -330), V(x1, top, z1), 26), roca, I);
    b.add(boxGeo(V(x0 - 0.5, top, -330), V(x1 + 0.5, top + 2.5, z1 - 0.5)), C("#355a2e"), I);
    for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry(2 + hh(i, k + 4) * 2, 0), C(HOJAS[(i + k) % 5]), tm(x0 + 4 + k * 6, top + 3, z1 - 2));
  }
  // tepuyes lejanos
  for (const [x0, x1, top, z] of [[-520, -260, 120, -560], [240, 560, 105, -620], [-160, 140, 90, -900]] as const) b.add(boxGeo(V(x0, -2, z - 160), V(x1, top, z), 40), roca, I);
  // río que sale de la cascada
  for (let k = 0; k < 18; k++) { const z0 = -186 + k * 10, x = CASCADA_X + 14 * Math.sin(k * 0.5) - k * 0.6; b.add(flatQuad(x - 4, x + 4, z0, z0 + 10.5, 1, 1, 0.05), C("#6aa3c4"), I); }
  // árboles de la selva (claro libre cerca de la cámara)
  for (let i = 0; i < 380; i++) {
    const x = -220 + hh(i, 11) * 440, z = -186 + hh(i, 12) * 200;
    if (Math.abs(x) < 30 && z > -78) continue;
    if (Math.abs(x - CASCADA_X) < 9 && z < -150) continue;
    arbol(b, x, z, 12 + hh(i, 13) * 10, i);
  }
  for (let i = 0; i < 26; i++) { const s = hh(i, 21) < 0.5 ? -1 : 1, x = s * (6 + hh(i, 22) * 22), z = -78 + hh(i, 23) * 82; arbol(b, x, z, 9 + hh(i, 24) * 8, i); }
  for (let i = 0; i < 30; i++) { const x = (hh(i, 31) - 0.5) * 24, z = -14 + hh(i, 32) * 16; if (Math.abs(x - 1) < 2.6) continue; helecho(b, x, z, 0.8 + hh(i, 33) * 0.7, i); }
  b.build(G);
  detallesPiso(G, [-10, 10, -16, -2], 1.2, 100);
  // la cascada: dos capas de agua que bajan, espuma abajo y neblina
  const agua = new THREE.MeshBasicMaterial({ map: aguaTex(), transparent: true, depthWrite: false, color: new THREE.Color(1.05, 1.08, 1.12) });
  const g1 = new THREE.PlaneGeometry(1, 1); const pos = g1.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + 0.5; pos.setX(i, pos.getX(i) * (5 + 13 * (1 - y))); pos.setY(i, y * 146); }
  const c1 = new THREE.Mesh(g1, agua); c1.name = "agua"; c1.position.set(CASCADA_X, 0, -195.5); c1.layers.set(NOINK);
  const agua2 = agua.clone(); agua2.map = aguaTex().clone(); agua2.map.needsUpdate = true; agua2.map.repeat.set(1, 1.6); agua2.opacity = 0.7;
  const c2 = new THREE.Mesh(g1, agua2); c2.name = "agua2"; c2.position.set(CASCADA_X + 0.6, 0, -195.2); c2.scale.set(0.8, 1, 1); c2.layers.set(NOINK);
  const fondo = new THREE.Mesh(g1, new THREE.MeshBasicMaterial({ color: "#d8ecf4", transparent: true, opacity: 0.55, depthWrite: false })); fondo.position.set(CASCADA_X, 0, -195.8); fondo.scale.set(0.7, 1, 1); fondo.layers.set(NOINK);
  G.add(fondo, c1, c2);
  nubes(G, [[CASCADA_X, 8, -186, 34], [CASCADA_X - 12, 14, -184, 28], [CASCADA_X + 12, 12, -183, 26], [CASCADA_X, 22, -182, 22],
    [-70, 70, -186, 60], [60, 92, -186, 70], [-120, 110, -185, 60], [130, 60, -186, 60],
    [-30, 62, -40, 22], [-14, 76, -58, 26], [4, 66, -20, 16], [22, 80, -70, 30], [40, 64, -36, 20], [-50, 82, -80, 30]]);
};

// ---------- 1: la cima del Auyantepui ----------
const cima = (G: THREE.Group) => {
  const b = new Batch(), suelo = lam("agCima", () => ({ map: rep(cimaTex(), 40, 40) })), barro = lam("agBarro", () => ({ map: rep(barroTex(), 2, 2) }));
  b.add(flatQuad(-160, 160, -170, 60, 1, 1), suelo, I);
  for (let k = 0; k < 6; k++) b.add(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), barro, tm(-1.2 + hh(k, 64) * 2.4, 0.02 + k * 0.002, -14 + k * 1.4, 0, hh(k, 65) * 3, 0, 2.6 + hh(k, 66) * 1.4, 1, 1.5 + hh(k, 67)));
  for (let i = 0; i < 7; i++) b.add(new THREE.CircleGeometry(0.5 + hh(i, 61) * 0.6, 12).rotateX(-Math.PI / 2), C("#6a7a84"), tm(-2.4 + hh(i, 62) * 4.8, 0.04, -14 + hh(i, 63) * 6, 0, 0, 0, 0.6, 1, 0.3));
  // rocas negras con formas raras, matas bajas y charcos
  const rocas = [C("#3e3c44"), C("#4c4852"), C("#5a554e"), C("#34323a")];
  for (let i = 0; i < 150; i++) {
    const x = -120 + hh(i, 41) * 240, z = -160 + hh(i, 42) * 200;
    if (Math.abs(x) < 9 && z > -70) continue;
    if (x < -2 && x > -14 && z > -14 && z < 2) continue;
    const h = 1.5 + hh(i, 43) ** 2 * 9;
    b.add(new THREE.DodecahedronGeometry(1, 0), rocas[i % 4], tm(x, h * 0.45, z, hh(i, 44), hh(i, 45) * 3, 0, 1.2 + hh(i, 46) * 2, h * 0.55, 1.2 + hh(i, 47) * 1.5));
    if (hh(i, 48) < 0.5) b.add(new THREE.DodecahedronGeometry(1, 0), rocas[(i + 1) % 4], tm(x + 1.2, h * 0.75, z + 0.4, 0, 1, 0, 0.9, h * 0.4, 0.9));
  }
  for (let i = 0; i < 140; i++) {
    const x = -40 + hh(i, 51) * 80, z = -80 + hh(i, 52) * 85;
    if (Math.abs(x) < 4.5 && z > -50) continue;
    if (x < -0.5 && z > -13) continue;
    b.add(new THREE.IcosahedronGeometry(0.35 + hh(i, 53) * 0.5, 0), C(["#5f7a3a", "#7a8a3e", "#4e6a34", "#8a6a3a"][i % 4]), tm(x, 0.2, z, 0, 0, 0, 1, 0.6, 1));
  }
  // tepuyes y selva allá abajo, con nubes
  const roca = lam("agRoca", () => ({ map: rep(rocaTex(), 1, 1) }));
  b.add(flatQuad(-1200, 1200, -1200, -170, 1, 1, -260), C("#3f6e34"), I);
  for (const [x0, x1, top, z] of [[-420, -150, 8, -420], [120, 420, -14, -380], [-90, 160, -30, -700], [-700, -420, -6, -260], [380, 700, 4, -240]] as const) b.add(boxGeo(V(x0, -260, z - 180), V(x1, top, z), 40), roca, I);
  b.build(G);
  nubes(G, [[-60, -6, -190, 90], [70, -10, -210, 110], [-180, -2, -260, 120], [0, -14, -300, 140], [200, 0, -320, 120], [-40, 30, -420, 120], [140, 40, -460, 140]]);
};

// ---------- 2: sendero por la selva ----------
const selva = (G: THREE.Group) => {
  const b = new Batch(), piso = lam("agSelvaPiso", () => ({ map: rep(selvaPiso(), 30, 30) }));
  b.add(flatQuad(-60, 60, -90, 30, 1, 1), piso, I);
  b.add(flatQuad(-0.9, 0.9, -60, 20, 1, 1, 0.02), C("#7a5e3e"), I);
  for (let i = 0; i < 120; i++) {
    const s = hh(i, 71) < 0.5 ? -1 : 1, x = s * (2.2 + hh(i, 72) ** 1.3 * 16), z = -60 + hh(i, 73) * 75, h = 14 + hh(i, 74) * 10;
    b.add(new THREE.CylinderGeometry(0.22 + hh(i, 75) * 0.3, 0.4 + hh(i, 75) * 0.4, h, 8), C(["#5e4430", "#6e5640", "#4e3a2a"][i % 3]), tm(x, h / 2, z));
    for (let k = 0; k < 4; k++) b.add(new THREE.IcosahedronGeometry(2.6 + hh(i, k) * 1.6, 1), C(HOJAS[(i + k) % 5]), tm(x + (hh(i, k + 8) - 0.5) * 4, h - 1 + k * 0.8, z + (hh(i, k + 9) - 0.5) * 4, 0, 0, 0, 1, 0.6, 1));
    if (hh(i, 76) < 0.4) palo(b, C("#5a6a30"), V(x, h * 0.7, z), V(x - s * 1.4, 0.2, z + 0.8), 0.04);
  }
  for (let i = 0; i < 90; i++) { const s = hh(i, 81) < 0.5 ? -1 : 1, x = s * (1.1 + hh(i, 82) * 7), z = -50 + hh(i, 83) * 62; helecho(b, x, z, 0.8 + hh(i, 84) * 1.1, i); }
  // hojas grandes (como de plátano) a los lados del camino
  for (let i = 0; i < 26; i++) {
    const s = hh(i, 91) < 0.5 ? -1 : 1, x = s * (1.4 + hh(i, 92) * 3), z = -40 + hh(i, 93) * 50;
    for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(1, 10, 6), C(HOJAS[(i + k + 1) % 5]), tm(x, 0.9 + k * 0.35, z, 0, k * 2.1 + i, s * 0.9, 1.1, 0.06, 0.32));
  }
  b.build(G); capasLejanas(G, "bosque", 62);
};

export const ESCENAS: ((G: THREE.Group) => void)[] = [cascada, cima, selva];

// ---------- la avioneta Flamingo "El Río Caroní" ----------
export const avion = () => {
  const root = new THREE.Group(); root.name = "avion";
  const pitch = new THREE.Group(); pitch.name = "pitch"; pitch.position.set(1.7, 0, 0); root.add(pitch);
  const body = new THREE.Group(); body.position.set(-1.7, 0, 0); pitch.add(body);
  const b = new Batch(), plata = C("#c9ced6"), rojo = C("#c23a32"), oscuro = C("#2a2a30"), llanta = C("#26262b");
  // cabina con ventanas abiertas
  b.add(boxGeo(V(-0.6, 0.9, -0.65), V(1.8, 1.62, 0.65)), plata, I);
  b.add(boxGeo(V(-0.6, 2.18, -0.65), V(1.8, 2.32, 0.65)), plata, I);
  for (const [x0, x1] of [[-0.6, -0.1], [0.62, 0.74], [1.5, 1.8]]) b.add(boxGeo(V(x0, 1.62, -0.65), V(x1, 2.18, 0.65)), plata, I);
  b.add(boxGeo(V(-0.6, 1.5, -0.66), V(1.8, 1.6, 0.66)), rojo, I);
  // cola
  const cola = new THREE.CylinderGeometry(0.22, 0.66, 4.7, 8); cola.rotateZ(Math.PI / 2); b.add(cola, plata, tm(-2.95, 1.72, 0));
  b.add(boxGeo(V(-5.3, 1.72, -1.9), V(-4.3, 1.8, 1.9)), rojo, I);
  const aleta = new THREE.Shape(); aleta.moveTo(-5.35, 1.8); aleta.lineTo(-4.3, 1.8); aleta.lineTo(-4.9, 3.05); aleta.lineTo(-5.4, 3.05); aleta.closePath();
  const ag = new THREE.ExtrudeGeometry(aleta, { depth: 0.08, bevelEnabled: false }); ag.translate(0, 0, -0.04); b.add(ag, rojo, I);
  // motor, nariz y hélice
  const cap = new THREE.CylinderGeometry(0.72, 0.66, 0.85, 14); cap.rotateZ(Math.PI / 2); b.add(cap, rojo, tm(2.22, 1.62, 0));
  const fr = new THREE.CylinderGeometry(0.6, 0.6, 0.04, 14); fr.rotateZ(Math.PI / 2); b.add(fr, oscuro, tm(2.66, 1.62, 0));
  const sp = new THREE.ConeGeometry(0.2, 0.42, 12); sp.rotateZ(-Math.PI / 2); b.add(sp, plata, tm(2.86, 1.62, 0));
  // ala alta con puntas rojas y sus palos
  b.add(boxGeo(V(0.1, 2.32, -6.2), V(1.95, 2.46, 6.2)), plata, I);
  for (const s of [-1, 1]) { b.add(boxGeo(V(0.1, 2.32, s > 0 ? 5.3 : -6.25), V(1.96, 2.47, s > 0 ? 6.25 : -5.3)), rojo, I); palo(b, oscuro, V(0.95, 2.32, s * 3.2), V(0.1, 1.0, s * 0.66), 0.035); palo(b, oscuro, V(0.25, 2.32, s * 3.0), V(-0.3, 1.0, s * 0.66), 0.035); }
  // tren de aterrizaje
  for (const s of [-1, 1]) {
    const r = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16); r.rotateX(Math.PI / 2); b.add(r, llanta, tm(1.25, 0.42, s * 1.15));
    const c = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 10); c.rotateX(Math.PI / 2); b.add(c, plata, tm(1.25, 0.42, s * 1.15));
    palo(b, oscuro, V(1.25, 0.42, s * 1.15), V(1.5, 0.95, s * 0.5), 0.05); palo(b, oscuro, V(1.25, 0.42, s * 1.15), V(0.5, 0.95, s * 0.5), 0.05);
  }
  const rc = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12); rc.rotateX(Math.PI / 2); b.add(rc, llanta, tm(-5.0, 0.14, 0));
  palo(b, oscuro, V(-5.0, 0.14, 0), V(-4.8, 1.55, 0), 0.04);
  b.build(body);
  const helice = new THREE.Group(); helice.name = "helice"; helice.position.set(2.75, 1.62, 0);
  const hb = new Batch(); hb.add(boxGeo(V(-0.04, -1.15, -0.09), V(0.04, 1.15, 0.09)), C("#3a3230"), I); hb.build(helice); body.add(helice);
  const asiento = new THREE.Object3D(); asiento.name = "asiento"; asiento.position.set(1.12, 0.3, 0.05); body.add(asiento);
  return root;
};
