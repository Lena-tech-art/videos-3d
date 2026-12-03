// Fondos con profundidad para los videos 3D (como en la skill 2D): neblina cercana, cielo con degradado y
// resplandor del sol, capas lejanas (colinas, filas de árboles, montañas), detalles en el piso,
// sombras suaves de personajes y luz de sol de lado con rayos (solo en exteriores).
// Uso en un world.ts: ver epoca/world.ts (PROF_ON, nieblaProf, capasLejanas, detallesPiso, rayosSol).
import * as THREE from "three";
import { getInputProps } from "remotion";
import { Batch, V, lam } from "../bridge/build";
import { NOINK } from "../bridge/ink";

/** se puede apagar con --props='{"prof":false}' (para comparar antes/después) */
export const PROF_ON = (getInputProps() as { prof?: boolean }).prof !== false;

type Luz = "day" | "golden" | "night";
/** neblina cercana: [color, empieza (m), lleno (m)]; lo lejano se aclara hacia el color del horizonte */
export const NIEBLA: Record<Luz, [string, number, number]> = {
  day: ["#c9dcf0", 7, 95],
  golden: ["#f4c79a", 10, 110],
  night: ["#24335e", 5, 60],
};
/** escala: 1 para escenarios chicos (pueblo, patio); ~3 para escenarios enormes (granja con montañas, mar con barcos) */
export const nieblaProf = (fog: THREE.Fog, luz: Luz, untone: (h: string, c: THREE.Color) => void, interior = false, escala = 1) => {
  const [c, a0, b0] = NIEBLA[luz], a = a0 * escala, b = b0 * escala;
  untone(c, fog.color); fog.near = interior ? a * 1.6 : a; fog.far = interior ? b * 1.8 : b;
};

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tm = (x: number, y: number, z: number, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(s, sy, s));
const C = (hex: string) => lam("c" + hex, () => ({ color: hex }));

/** capas lejanas detrás del escenario (mirando hacia -z). tipo: "campo" (colinas + árboles), "bosque", "montana" */
export const capasLejanas = (G: THREE.Group, tipo: "campo" | "bosque" | "montana" = "campo", z0 = 30) => {
  const b = new Batch();
  // 1) fila de árboles media (z0..z0+25 m)
  const hojas = [C("#4f8a3a"), C("#5d9a44"), C("#467d36")], tronco = C("#5e4430");
  for (let i = 0; i < 46; i++) {
    const x = -70 + i * 3.1 + hh(i, 1) * 2, z = -(z0 + hh(i, 2) * 22), h = 4.5 + hh(i, 3) * 3.5;
    if (Math.abs(x) < 3 && z > -z0 - 6) continue;
    b.add(new THREE.CylinderGeometry(0.2, 0.3, h * 0.4, 6), tronco, tm(x, h * 0.2, z));
    if (tipo === "bosque" || hh(i, 7) < 0.35) b.add(new THREE.ConeGeometry(h * 0.26, h * 0.8, 7), hojas[i % 3], tm(x, h * 0.6, z));
    else for (let k = 0; k < 3; k++) b.add(new THREE.IcosahedronGeometry(h * (0.2 - k * 0.025), 1), hojas[(i + k) % 3], tm(x + (k - 1) * h * 0.13, h * (0.5 + k * 0.12), z));
  }
  // 2) colinas onduladas en dos filas (60 y 110 m)
  for (const [zz, col, n] of [[62, "#7fae5a", 9], [112, "#8db96a", 8]] as const)
    for (let i = 0; i < n; i++) {
      const r = 26 + hh(i, zz) * 22, g = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      b.add(g, C(col), new THREE.Matrix4().compose(V(-150 + i * (300 / n) + hh(i, 4) * 20, -1.5, -zz - hh(i, 5) * 15), new THREE.Quaternion(), V(r, r * (tipo === "montana" ? 0.45 : 0.28), r * 0.7)));
    }
  // 3) montañas muy lejos, ya pintadas con el color de la neblina (sin niebla encima para que no se borren)
  const mont = [lam("montLejos", () => ({ color: "#a9bcd8", fog: false })), lam("montCerca", () => ({ color: "#93a9c6", fog: false }))];
  for (let i = 0; i < 9; i++) {
    const h = 30 + hh(i, 8) * 30, g = new THREE.ConeGeometry(h * 1.8, h, 5);
    b.add(g, mont[i % 2], tm(-330 + i * 80 + hh(i, 9) * 30, h / 2 - 2, -(300 + (i % 2 ? 0 : 60))));
  }
  b.build(G);
};

/** detalles en el piso cerca de la cámara: matas de pasto, piedritas y flores (evita el camino |x| < camino) */
export const detallesPiso = (G: THREE.Group, area: [number, number, number, number] = [-9, 9, -22, 4], camino = 1.3, n = 140) => {
  const b = new Batch();
  const pasto = [C("#5fa043"), C("#7cbb55")], piedra = C("#a39d92"), flores = [C("#f2e6a0"), C("#e98fa8"), C("#ffffff")];
  for (let i = 0; i < n; i++) {
    const x = area[0] + hh(i, 11) * (area[1] - area[0]), z = area[2] + hh(i, 12) * (area[3] - area[2]);
    if (Math.abs(x) < camino) continue;
    const k = hh(i, 13);
    if (k < 0.62) for (let j = 0; j < 5; j++) b.add(new THREE.ConeGeometry(0.06, 0.22 + hh(i, j) * 0.16, 4), pasto[j % 2], tm(x + (j - 1.5) * 0.06, 0.14, z + hh(i + j, 14) * 0.08));
    else if (k < 0.82) b.add(new THREE.DodecahedronGeometry(0.12 + hh(i, 15) * 0.12, 0), piedra, tm(x, 0.04, z, 1, 0.55));
    else for (let j = 0; j < 3; j++) b.add(new THREE.SphereGeometry(0.05, 6, 4), flores[(i + j) % 3], tm(x + j * 0.09, 0.18 + j * 0.03, z));
  }
  const g0 = new THREE.Group(); b.build(g0); g0.traverse((o) => o.layers.set(NOINK)); G.add(g0);
};

/** cielo: añade al shader un resplandor del sol y una franja clara en el horizonte */
export const CIELO_FRAG = `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; uniform vec3 sunD; uniform vec3 glowC; uniform float glowK; varying vec3 vP;
  void main(){ vec3 d = normalize(vP); float el = asin(clamp(d.y, -1.0, 1.0));
    vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
    c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
    float s = max(dot(d, normalize(sunD)), 0.0);
    c += glowC * glowK * (0.55 * pow(s, 6.0) + 0.45 * pow(s, 40.0));
    c = mix(c, c0 * 1.06, 0.35 * (1.0 - smoothstep(0.0, 0.09, el)));
    gl_FragColor = vec4(c, 1.0); }`;

