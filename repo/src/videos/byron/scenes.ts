// Escenarios de "Lord Byron y su oso": 0 patio del colegio (inspirado en el Great Court de Trinity), 1 cuarto antiguo (de epoca).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { rep, ctex, grassHD, cobbleHD } from "../bridge/paint";
import { ESCENAS as EP, tm, flatQuad, hh } from "../epoca/scenes";

const C = (hex: string) => lam("c" + hex, () => ({ color: hex }));
const T = (key: string, t: () => THREE.Texture, color?: string) => lam(key, () => ({ map: t(), ...(color ? { color } : {}) }));

/** fachada de piedra clara con ventanas góticas (una ventana por módulo de 512 px) */
const facade = () => ctex("byronFacade", 512, 1024, (g, r) => {
  g.fillStyle = "#e0d3b6"; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 32) for (let x = (y / 32) % 2 ? -40 : 0; x < 512; x += 80) {
    g.fillStyle = `rgba(150,120,80,${0.05 + r() * 0.08})`; g.fillRect(x + 2, y + 2, 76, 28); }
  g.strokeStyle = "rgba(140,115,85,0.35)"; g.lineWidth = 2;
  for (let y = 0; y < 1024; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const win = (cx: number, y0: number, w: number, h: number) => {
    g.fillStyle = "#c9b994"; g.fillRect(cx - w / 2 - 14, y0 - 14, w + 28, h + 30);
    g.fillStyle = "#3d4a63"; g.beginPath(); g.moveTo(cx - w / 2, y0 + h); g.lineTo(cx - w / 2, y0 + w * 0.5);
    g.quadraticCurveTo(cx - w / 2, y0, cx, y0 - 10); g.quadraticCurveTo(cx + w / 2, y0, cx + w / 2, y0 + w * 0.5); g.lineTo(cx + w / 2, y0 + h); g.closePath(); g.fill();
    g.strokeStyle = "#cdbd98"; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y0 + h); g.moveTo(cx - w / 2, y0 + h * 0.45); g.lineTo(cx + w / 2, y0 + h * 0.45); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(cx - w / 2 + 6, y0 + w * 0.4, w * 0.2, h * 0.5);
  };
  win(256, 200, 170, 250); win(256, 640, 170, 250);
  g.fillStyle = "#cbbb96"; g.fillRect(0, 548, 512, 20);
});
const lawn = () => rep(grassHD(), 1, 1);
/** letrero: perro tachado */
export const signTex = () => ctex("byronSign", 512, 512, (g) => {
  g.fillStyle = "#f4ead2"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#6b4a33"; g.lineWidth = 26; g.strokeRect(13, 13, 486, 486);
  // perro de perfil
  g.fillStyle = "#3a2a20";
  g.beginPath(); g.ellipse(250, 290, 120, 62, 0, 0, 7); g.fill();               // cuerpo
  g.beginPath(); g.ellipse(375, 220, 58, 50, 0, 0, 7); g.fill();                // cabeza
  g.beginPath(); g.ellipse(425, 240, 40, 26, 0.2, 0, 7); g.fill();              // hocico
  g.beginPath(); g.ellipse(352, 190, 22, 48, -0.5, 0, 7); g.fill();             // oreja
  for (const x of [165, 205, 300, 340]) g.fillRect(x - 13, 320, 26, 100);       // patas
  g.lineWidth = 20; g.strokeStyle = "#3a2a20"; g.beginPath(); g.moveTo(135, 270); g.quadraticCurveTo(90, 200, 110, 170); g.stroke(); // cola
  // círculo rojo tachado
  g.strokeStyle = "#c8322e"; g.lineWidth = 40; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(115, 115); g.lineTo(397, 397); g.stroke();
});

const patio = (G: THREE.Group) => {
  const b = new Batch();
  const stone = C("#e3cfa4"), stoneD = C("#c2b28e"), slate = C("#5d6070"), dark = C("#2a2430");
  const fac = T("byronFacadeM", () => rep(facade(), 1, 1));
  // suelo: grava, caminos y céspedes
  b.add(flatQuad(-40, 40, -40, 30, 20, 17, 0), T("byronCobble", () => rep(cobbleHD(), 1, 1), "#e6d8b8"));
  for (const [x0, x1, z0, z1] of [[-13, -1.6, -17, -4.2], [1.6, 13, -17, -4.2], [-13, -1.6, -2.4, 9], [1.6, 13, -2.4, 9]] as const)
    if (!(x0 > 0 && z0 > -3)) b.add(flatQuad(x0, x1, z0, z1, (x1 - x0) / 3, (z1 - z0) / 3, 0.015), T("byronLawn", lawn, "#9fca6e"));
  // edificios alrededor del patio
  const range = (x0: number, x1: number, z0: number, z1: number, h: number) => {
    b.add(boxGeo(V(x0, 0, z0), V(x1, h, z1), 2), stone);
    b.add(boxGeo(V(x0 - 0.2, h, z0 - 0.2), V(x1 + 0.2, h + 0.3, z1 + 0.2)), stoneD);
    const n = Math.round(Math.max(x1 - x0, z1 - z0) / 1.2);
    for (let i = 0; i < n; i += 2) { const t0 = i / n, t1 = (i + 1) / n; // almenas
      if (x1 - x0 > z1 - z0) b.add(boxGeo(V(x0 + (x1 - x0) * t0, h + 0.3, z1 - 0.5), V(x0 + (x1 - x0) * t1, h + 0.9, z1)), stoneD);
      else for (const xs of [x0, x1 - 0.5]) b.add(boxGeo(V(xs, h + 0.3, z0 + (z1 - z0) * t0), V(xs + 0.5, h + 0.9, z0 + (z1 - z0) * t1)), stoneD); }
  };
  const BZ = -18, H = 8;
  range(-20, -3.2, BZ - 6, BZ, H); range(3.2, 20, BZ - 6, BZ, H);
  range(-20, -14, BZ, 12, H); range(14, 20, BZ, 12, H);
  // fachadas con ventanas
  for (const [x0, x1] of [[-14, -3.2], [3.2, 14]] as const) { const g = new THREE.PlaneGeometry(x1 - x0, H); g.translate((x0 + x1) / 2, H / 2, BZ + 0.02);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (x1 - x0) / 3.2); b.add(g, fac); }
  for (const s of [-1, 1]) { const len = 12 - BZ, g = new THREE.PlaneGeometry(len, H); g.rotateY(-s * Math.PI / 2); g.translate(s * 13.98, H / 2, (BZ + 12) / 2);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 3.2); b.add(g, fac); }
  // portón: torre de entrada con cuatro torrecillas
  b.add(boxGeo(V(-3.2, 0, BZ - 6.5), V(3.2, 12, BZ + 0.6), 2), stone);
  b.add(boxGeo(V(-1.3, 0, BZ + 0.58), V(1.3, 3.6, BZ + 0.66)), dark);
  for (const x of [-1, 1]) for (const y of [6.2, 9.2]) b.add(boxGeo(V(x * 1.4 - 0.4, y, BZ + 0.58), V(x * 1.4 + 0.4, y + 1.6, BZ + 0.66)), C("#3d4a63"));
  for (const [x, z] of [[-3.2, BZ + 0.6], [3.2, BZ + 0.6], [-3.2, BZ - 6.5], [3.2, BZ - 6.5]] as const) {
    b.add(new THREE.CylinderGeometry(0.9, 0.95, 14, 8), stone, tm(x, 7, z));
    b.add(new THREE.CylinderGeometry(1.05, 1.05, 0.4, 8), stoneD, tm(x, 14.2, z));
    b.add(new THREE.ConeGeometry(0.75, 1.8, 8), slate, tm(x, 15.3, z));
  }
  // fuente con techito sobre columnas
  const FX = -6.5, FZ = -10;
  b.add(new THREE.CylinderGeometry(2.2, 2.3, 0.7, 8), stoneD, tm(FX, 0.35, FZ));
  b.add(new THREE.CylinderGeometry(2.0, 2.0, 0.06, 8), C("#5fa3c8"), tm(FX, 0.62, FZ));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.add(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 8), stone, tm(FX + Math.cos(a) * 1.5, 2.2, FZ + Math.sin(a) * 1.5)); }
  b.add(new THREE.CylinderGeometry(1.9, 1.9, 0.35, 8), stoneD, tm(FX, 3.9, FZ));
  b.add(new THREE.ConeGeometry(1.9, 1.6, 8), slate, tm(FX, 4.9, FZ));
  b.add(new THREE.CylinderGeometry(0.35, 0.45, 1.4, 8), stone, tm(FX, 1.2, FZ));
  // árboles detrás de los edificios
  for (let i = 0; i < 10; i++) { const x = (hh(i, 1) - 0.5) * 60, z = BZ - 12 - hh(i, 2) * 20;
    b.add(new THREE.CylinderGeometry(0.3, 0.4, 5, 7), C("#6b4a33"), tm(x, 2.5, z));
    for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry(3 - k * 0.4, 1), C(k % 2 ? "#5f9a3e" : "#6aa846"), tm(x + (k - 1) * 1.5, 7 + k * 1.2, z)); }
  b.build(G);
  // letrero de "no perros" (solo se ve en la toma 1)
  const sg = new THREE.Group(); sg.name = "letrero";
  const sb = new Batch();
  for (const x of [-0.38, 0.38]) sb.add(new THREE.CylinderGeometry(0.035, 0.04, 1.7, 8), C("#6b4a33"), tm(x, 0.85, 0));
  sb.build(sg);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshLambertMaterial({ map: signTex() }));
  sm.position.set(0, 1.55, 0.05); sg.add(sm);
  sg.position.set(0.7, 0, -2.6); sg.rotation.y = -0.15; G.add(sg);
};

export const ESCENAS: ((g: THREE.Group) => void)[] = [patio, EP[1]];
