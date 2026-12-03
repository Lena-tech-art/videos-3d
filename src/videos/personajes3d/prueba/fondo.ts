// Fondo para el lado sur del patio de Byron (hacia +z), que en byron/scenes.ts quedó vacío.
// "edificio": cierra el patio con otro edificio de piedra con ventanas góticas y almenas, como los otros lados.
// "muro": muro bajo de piedra con almenas y árboles detrás.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../../bridge/build";
import { rep, ctex } from "../../bridge/paint";
import { tm, hh } from "../../epoca/scenes";

export type Fondo = "edificio" | "muro";
const C = (hex: string) => lam("c" + hex, () => ({ color: hex }));
const facade = () => ctex("byronFacadeSur", 512, 1024, (g, r) => {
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

export const fondoSur = (G: THREE.Group, tipo: Fondo) => {
  const b = new Batch();
  const stone = C("#e3cfa4"), stoneD = C("#c2b28e");
  const almenas = (x0: number, x1: number, z: number, y: number, paso = 1.2, alto = 0.6) => {
    for (let x = x0; x < x1 - 0.1; x += paso * 2) b.add(boxGeo(V(x, y, z - 0.25), V(Math.min(x + paso, x1), y + alto, z + 0.25)), stoneD);
  };
  if (tipo === "edificio") {
    const Z = 12, H = 8;
    b.add(boxGeo(V(-20, 0, Z), V(20, H, Z + 6), 2), stone);
    b.add(boxGeo(V(-20.2, H, Z - 0.2), V(20.2, H + 0.3, Z + 6.2)), stoneD);
    almenas(-20, 20, Z + 0.25, H + 0.3);
    const g = new THREE.PlaneGeometry(28, H); g.rotateY(Math.PI); g.translate(0, H / 2, Z - 0.02);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * 28) / 3.2);
    b.add(g, lam("byronFacadeSurM", () => ({ map: rep(facade(), 1, 1) })));
    // puerta grande en el centro, con arco de piedra
    b.add(boxGeo(V(-1.4, 0, Z - 0.1), V(1.4, 3.8, Z - 0.04)), C("#2a2430"));
    b.add(boxGeo(V(-1.75, 0, Z - 0.18), V(-1.4, 4.2, Z - 0.04)), stoneD);
    b.add(boxGeo(V(1.4, 0, Z - 0.18), V(1.75, 4.2, Z - 0.04)), stoneD);
    b.add(boxGeo(V(-1.75, 3.8, Z - 0.18), V(1.75, 4.3, Z - 0.04)), stoneD);
  } else {
    const Z = 9, H = 2.6;
    b.add(boxGeo(V(-14, 0, Z), V(14, H, Z + 0.7), 2), stone);
    b.add(boxGeo(V(-14.1, H, Z - 0.1), V(14.1, H + 0.2, Z + 0.8)), stoneD);
    almenas(-14, 14, Z + 0.35, H + 0.2, 0.8, 0.45);
    for (let x = -13; x <= 13; x += 4.33) b.add(boxGeo(V(x - 0.35, 0, Z - 0.15), V(x + 0.35, H + 0.2, Z + 0.85)), stoneD);
    // árboles detrás del muro
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4 + (hh(i, 4) - 0.5) * 1.6, z = Z + 3.5 + hh(i, 5) * 3, s = 0.85 + hh(i, 6) * 0.35;
      b.add(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 4 * s, 7), C("#6b4a33"), tm(x, 2 * s, z));
      for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry((2.4 - k * 0.35) * s, 1), C(k % 2 ? "#5f9a3e" : "#6aa846"), tm(x + (k - 1) * 1.2 * s, (5 + k * 1.0) * s, z)); }
  }
  b.build(G);
};
