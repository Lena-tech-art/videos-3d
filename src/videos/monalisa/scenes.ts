// Escenarios de la Mona Lisa: 0 sala del Louvre, 1 depósito de escobas (noche), 2 despacho en Florencia.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { rep, ctex, planksHD } from "../bridge/paint";
import { flatQuad, tm, hh } from "../epoca/scenes";
import { NOINK } from "../bridge/ink";
import { pintar } from "./pintura";

const C = (hex: string) => lam("c" + hex, () => ({ color: hex }));
const T = (key: string, t: () => THREE.Texture, color?: string) => lam(key, () => ({ map: t(), ...(color ? { color } : {}) }));
const wall = (x0: number, x1: number, y0: number, y1: number, z: number, u = 1, v = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
const damask = (key: string, base: string, fig: string) => () => ctex("damask" + key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.fillStyle = fig;
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) { const cx = x * 128 + (y % 2) * 64, cy = y * 128; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx + Math.cos(k * 1.571) * 18, cy + Math.sin(k * 1.571) * 18, 18, 8, k * 1.571, 0, 7); g.fill(); } }
});
const parquet = () => ctex("parquet", 512, 512, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const h = (x + y) % 2; for (let k = 0; k < 4; k++) { g.fillStyle = ["#b07f4e", "#a5754a", "#bb8a57", "#9c6d43"][Math.floor(r() * 4)]; if (h) g.fillRect(x * 64 + k * 16, y * 64, 15, 63); else g.fillRect(x * 64, y * 64 + k * 16, 63, 15); } }
});
const paisaje = (n: number) => ctex("paisaje" + n, 256, 200, (g, r) => {
  g.fillStyle = ["#a9c0c8", "#d8b98a", "#8fa8a0"][n % 3]; g.fillRect(0, 0, 256, 200);
  for (const [c, y] of [["#6f8a5c", 110], ["#5a6e45", 145], ["#7a6038", 175]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + (r() - 0.5) * 30); g.lineTo(256, 200); g.fill(); }
});
const pic = (G: THREE.Group, x: number, y: number, z: number, w: number, h: number, tex: THREE.Texture) => {
  const g = new THREE.Group(), gold = C("#d9a93f");
  const box = (bw: number, bh: number, d: number, m: THREE.Material, px: number, py: number, pz: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, d), m); o.position.set(px, py, pz); g.add(o); };
  const f = 0.1;
  box(w + 2 * f, f, 0.12, gold, 0, h / 2 + f / 2, 0); box(w + 2 * f, f, 0.12, gold, 0, -h / 2 - f / 2, 0);
  box(f, h, 0.12, gold, -w / 2 - f / 2, 0, 0); box(f, h, 0.12, gold, w / 2 + f / 2, 0, 0);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) box(0.15, 0.15, 0.15, C("#f0c75a"), sx * (w / 2 + f / 2), sy * (h / 2 + f / 2), 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.95, 0.95) })); m.layers.set(NOINK); m.position.z = 0.07; g.add(m);
  g.position.set(x, y, z); G.add(g); return g;
};

// 0. sala del Louvre
export const MONA = { y: 1.95, z: -3.9, w: 0.82, h: 1.2 };
const louvre = (G: THREE.Group) => {
  const b = new Batch(), gold = C("#d9a93f");
  b.add(flatQuad(-8, 8, -4, 10, 5, 5, 0), T("parquet", () => rep(parquet(), 1, 1)));
  b.add(wall(-8, 8, 0, 7, -4, 8, 3.5), T("damRojo", damask("r", "#8e3b3b", "#9c4a46")));
  for (const s of [-1, 1]) { const g = wall(-7, 7, 0, 7, 0, 7, 3.5); g.rotateY(-s * Math.PI / 2); g.translate(s * 6.5, 0, 3); b.add(g, T("damRojo", damask("r", "#8e3b3b", "#9c4a46"))); }
  b.add(boxGeo(V(-8, 0, -3.99), V(8, 0.75, -3.9)), C("#6b4430")); b.add(boxGeo(V(-8, 0.75, -3.99), V(8, 0.84, -3.86)), gold);
  b.add(boxGeo(V(-8, 4.5, -3.99), V(8, 4.75, -3.8)), C("#efe2c4")); b.add(wall(-8, 8, 4.75, 7, -3.97), C("#e8d9b8"));
  // cordón rojo bajo, pegado a la pared
  for (const x of [-1.15, 1.15]) { b.add(new THREE.CylinderGeometry(0.035, 0.05, 0.8, 8), gold, tm(x, 0.4, -3.15)); b.add(new THREE.SphereGeometry(0.07, 10, 8), gold, tm(x, 0.84, -3.15)); }
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.15, 0.78, -3.15), V(0, 0.58, -3.15), V(1.15, 0.78, -3.15)]), 20, 0.025, 8), C("#c22f35"));
  b.build(G);
  // otros cuadros
  ([[-1.65, 2.5, 0.85, 0.65], [-1.65, 1.45, 0.6, 0.6], [1.65, 2.35, 0.8, 0.95], [-3.3, 2.2, 1.4, 1.6], [3.3, 2.1, 1.4, 1.3], [0, 3.75, 1.5, 0.7], [1.65, 1.28, 0.65, 0.45]] as const)
    .forEach(([x, y, w, h], i) => pic(G, x, y, -3.92, w, h, paisaje(i)));
  const mona = pic(G, 0, MONA.y, MONA.z, MONA.w, MONA.h, ctex("monaLisa", 600, 880, (g) => pintar(g))); mona.name = "cuadro";
  // el hueco: marca clara en la pared y cuatro ganchos
  const hueco = new THREE.Group(); hueco.name = "hueco";
  const m = new THREE.Mesh(wall(-0.52, 0.52, MONA.y - 0.71, MONA.y + 0.71, -3.975), new THREE.MeshBasicMaterial({ color: "#d69a8c" })); hueco.add(m);
  for (const x of [-0.25, 0.25]) for (const y of [0.4, -0.35]) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 14, Math.PI * 1.4), C("#3a3436")); k.position.set(x, MONA.y + y, -3.93); hueco.add(k); }
  G.add(hueco);
};

// 1. depósito de escobas, de noche
export const ARMARIO = { x: 0.1, z: -2.2 };
const deposito = (G: THREE.Group) => {
  const b = new Batch(), wood = T("armWood", () => rep(planksHD(), 1, 1), "#a9774c"), dark = C("#54382a");
  b.add(flatQuad(-5, 5, -3.2, 8, 3, 3, 0), T("pisoDep", () => rep(planksHD(), 1, 1), "#7d6455"));
  b.add(wall(-5, 5, 0, 5, -3, 5, 2.5), T("damGris", damask("g", "#6d7488", "#757c90")));
  const { x, z } = ARMARIO;
  b.add(boxGeo(V(x - 0.75, 0, z - 0.6), V(x + 0.75, 2.45, z - 0.5)), C("#2c1e1a"));
  for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 0.75 - 0.07, 0, z - 0.6), V(x + s * 0.75 + 0.07, 2.45, z + 0.1)), wood);
  b.add(boxGeo(V(x - 0.9, 2.45, z - 0.65), V(x + 0.9, 2.65, z + 0.18)), wood);
  b.add(boxGeo(V(x - 0.82, 0, z - 0.6), V(x + 0.82, 0.08, z + 0.12)), dark);
  // escobas, trapero y baldes
  ([[-1.35, -2.75, 0.12], [-1.6, -2.7, -0.08], [1.35, -2.75, -0.14]] as const).forEach(([bx, bz, a], i) => {
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8), C("#b9894f"), tm(bx, 0.95, bz, 0, 0, a));
    b.add(new THREE.CylinderGeometry(0.07, 0.22, 0.38, 9), C(i === 1 ? "#cfc9bd" : "#d9a845"), tm(bx + Math.sin(a) * 0.9, 0.2, bz));
  });
  for (const [bx, bz] of [[1.15, -1.9], [-1.25, -1.7]]) { b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 14), C("#8b949e"), tm(bx, 0.17, bz)); b.add(new THREE.TorusGeometry(0.2, 0.012, 6, 20, Math.PI), C("#4a4f57"), tm(bx, 0.34, bz)); }
  b.add(boxGeo(V(1.5, 1.9, -2.98), V(2.6, 1.98, -2.7)), wood); for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 10), C(["#7a8f5a", "#a0603a", "#4a6a8a"][i]), tm(1.7 + i * 0.32, 2.12, -2.84));
  for (const [bx, a] of [[-0.42, 0.1], [0.5, -0.07]]) { b.add(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 8), C("#b9894f"), tm(x + bx, 1.05, z - 0.4, 0, 0, a)); b.add(new THREE.CylinderGeometry(0.06, 0.17, 0.32, 9), C("#d9a845"), tm(x + bx + Math.sin(a) * 0.9, 0.24, z - 0.35)); }
  b.add(boxGeo(V(1.2, 2.55, -2.99), V(2.1, 3.55, -2.95)), wood);
  b.build(G);
  const luna = new THREE.Mesh(wall(1.27, 2.03, 2.62, 3.48, -2.94), new THREE.MeshBasicMaterial({ map: ctex("ventLuna", 256, 288, (g) => { g.fillStyle = "#17244f"; g.fillRect(0, 0, 256, 288); g.fillStyle = "#fff6cf"; g.beginPath(); g.arc(150, 95, 44, 0, 7); g.fill(); for (let i = 0; i < 18; i++) g.fillRect((i * 97) % 250, (i * 53) % 280, 4, 4); g.fillStyle = "#54382a"; g.fillRect(122, 0, 12, 288); g.fillRect(0, 138, 256, 12); }) })); G.add(luna);
  // puerta del armario abierta de par en par hacia la izquierda
  const door = new THREE.Group(); const d = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.34, 0.07), wood); d.position.set(-0.36, 1.22, 0); door.add(d);
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), C("#e0b84a")); k.position.set(-0.62, 1.2, 0.07); door.add(k);
  door.position.set(x - 0.75, 0, z + 0.12); door.rotation.y = 2.25; G.add(door);
};

// 2. despacho en Florencia, con la cúpula por la ventana
const vista = () => ctex("florencia", 768, 768, (g, r) => {
  const s = g.createLinearGradient(0, 0, 0, 600); s.addColorStop(0, "#8fc0e8"); s.addColorStop(1, "#ffe0b0"); g.fillStyle = s; g.fillRect(0, 0, 768, 768);
  const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(240, 380, 300, 250, "#ead9c0"); g.fillStyle = "#c05a38"; g.beginPath(); g.moveTo(240, 385); g.bezierCurveTo(245, 190, 350, 150, 390, 140); g.bezierCurveTo(430, 150, 535, 190, 540, 385); g.fill();
  g.strokeStyle = "#f2e6d2"; g.lineWidth = 9; for (const k of [-1, -0.5, 0, 0.5, 1]) { g.beginPath(); g.moveTo(390 + k * 148, 383); g.quadraticCurveTo(390 + k * 130, 200, 390, 142); g.stroke(); }
  R(367, 90, 46, 55, "#f2e6d2"); g.fillStyle = "#c9a040"; g.beginPath(); g.arc(390, 76, 17, 0, 7); g.fill();
  for (let x = 270; x < 520; x += 62) { g.fillStyle = "#6a5044"; g.beginPath(); g.arc(x + 12, 450, 18, 0, 7); g.fill(); }
  R(590, 220, 75, 420, "#e8d4b8"); R(580, 195, 95, 30, "#c05a38"); for (let y = 270; y < 600; y += 80) R(612, y, 30, 45, "#6a5044");
  for (let i = 0; i < 40; i++) { const x = r() * 760 - 30, y = 560 + r() * 160, w = 60 + r() * 80; R(x, y, w, 120, ["#e8c8a0", "#d9a878", "#f0dcb8"][i % 3]); g.fillStyle = "#b65536"; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + w / 2, y - 38); g.lineTo(x + w + 8, y); g.fill(); R(x + 14, y + 20, 14, 24, "#6a5044"); }
});
const florencia = (G: THREE.Group) => {
  const b = new Batch(), wood = T("flWood", () => rep(planksHD(), 1, 1), "#8a5c3a");
  b.add(flatQuad(-5, 5, -3.6, 8, 3, 3, 0), T("pisoFl", () => rep(parquet(), 1, 1), "#e0c0a0"));
  b.add(wall(-5, 5, 0, 5, -3.5, 5, 2.5), T("damOcre", damask("o", "#d9a860", "#d19e55")));
  b.add(boxGeo(V(-5, 0, -3.49), V(5, 0.7, -3.4)), wood);
  b.add(boxGeo(V(-1.15, 1.05, -3.5), V(1.15, 1.18, -3.25)), wood); b.add(boxGeo(V(-1.15, 3.55, -3.5), V(1.15, 3.7, -3.3)), wood);
  for (const x of [-1.15, -0.04, 1.07]) b.add(boxGeo(V(x, 1.18, -3.44), V(x + 0.08, 3.55, -3.34)), wood);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.45 - 0.22, 0.9, -3.42), V(s * 1.45 + 0.22, 3.8, -3.28)), C("#8e2f38"));
  // mesa a un lado con lupa, libros y monedas
  b.add(boxGeo(V(0.95, 0.74, -2.7), V(2.2, 0.82, -1.9)), wood); for (const x of [1.0, 2.1]) for (const z of [-2.65, -2.0]) b.add(boxGeo(V(x, 0, z), V(x + 0.08, 0.74, z + 0.08)), wood);
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(1.55, 0.82 + i * 0.08, -2.5), V(2.0, 0.89 + i * 0.08, -2.15)), C(["#7a2f2f", "#2f4a76", "#3f6a48"][i]));
  for (let i = 0; i < 7; i++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), C("#e8c04a"), tm(1.12 + hh(i) * 0.3, 0.835 + i * 0.006, -2.15 + hh(i, 3) * 0.15));
  b.build(G);
  const v = new THREE.Mesh(wall(-1.1, 1.1, 1.18, 3.55, -3.46), new THREE.MeshBasicMaterial({ map: vista() })); G.add(v);
};
export const ESCENAS = [louvre, deposito, florencia];
