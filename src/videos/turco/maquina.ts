// Piezas nuevas de "La máquina que le ganó a Napoleón" (el Turco de ajedrez, 1770-1809).
// maquina3D(): mueble de madera con tablero, puertas que se abren, engranajes, fichas, el muñeco del Turco
// sentado detrás y el señor escondido adentro (con vela). Medidas en metros del mundo (el mueble no se escala).
// sentar(): pose sentada para cualquier persona3D. turbante(): sombrero nuevo. vela3D(): vela con llama.
import * as THREE from "three";
import { part, M, S, Cy, Bx } from "../personajes3d/byron3d";
import { persona3D, PIELES } from "../personajes3d/piezas";
import { NOINK } from "../bridge/ink";

type V = [number, number, number];
export const MW = 1.2, MD = 0.62, MH = 0.72, SQ = 0.5 / 8;
const WOOD = "#7a4a2a", WOOD2 = "#5e3820", GOLD = "#d9ad4a", DARK = "#2a1a12", BRASS = "#c9a24a";

export const llama = (h = 0.06) => {
  const f = new THREE.Mesh(new THREE.ConeGeometry(h * 0.36, h, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 0.8), fog: false }));
  f.layers.set(NOINK); f.userData.flame = true; return f;
};
export const vela3D = () => {
  const g = new THREE.Group();
  part(g, Cy, BRASS, [0, 0, 0], [0.05, 0.015, 0.05], [0, 0, 0], 0.01);
  part(g, Cy, "#f4eedd", [0, 0.06, 0], [0.018, 0.11, 0.018], [0, 0, 0], 0.01);
  const f = llama(0.045); f.position.set(0, 0.14, 0); g.add(f);
  return g;
};

// ---------- turbante blanco con joya roja y pluma ----------
export const turbante = (head: THREE.Object3D, HS: V) => {
  const q = HS[0] / 0.44, W = "#f3eee2", W2 = "#ddd3bd";
  part(head, S, W, [0, 0.42 * q, -0.03 * q], [0.53 * q, 0.34 * q, 0.51 * q]);
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 10, 40), M(i % 2 ? W2 : W));
    t.rotation.x = Math.PI / 2 + 0.12 - i * 0.06; t.position.set(0, (0.3 + i * 0.09) * q, -0.03 * q);
    const r = (0.46 - i * 0.05) * q; t.scale.set(r, r * 0.96, 0.7 * q); head.add(t);
  }
  part(head, S, "#c8322e", [0, 0.42 * q, 0.47 * q], [0.06 * q, 0.07 * q, 0.035 * q], [0, 0, 0], 0.012);
  part(head, S, GOLD, [0, 0.42 * q, 0.44 * q], [0.085 * q, 0.095 * q, 0.03 * q], [0, 0, 0], 0);
  part(head, new THREE.ConeGeometry(1, 1, 10), "#f6f2ea", [0, 0.64 * q, 0.4 * q], [0.05 * q, 0.3 * q, 0.03 * q], [-0.35, 0, 0], 0.012);
};

// ---------- personas ----------
export const TURCO = () => {
  const g = persona3D({ cuerpo: "hombre", ropa: "tunica", color: "#a8282e", detalle: GOLD, pantalon: "#a8282e", barba: "completa", pelo: "#1d1715", piel: "#c99067", cara: "stern" });
  turbante(g.userData.head, [0.44, 0.42, 0.4]);
  // capa de piel sobre los hombros
  part(g.userData.torso.children[0], S, "#5a3a24", [0, 1.3, -0.02], [0.33, 0.12, 0.26], [0, 0, 0], 0.02);
  for (const L of g.userData.legs as THREE.Group[]) L.visible = false;
  for (const K of (g.userData.skirts ?? []) as THREE.Group[]) K.visible = false;
  return g;
};

// ---------- pose sentada (seat = alto del asiento en metros; sc = escala del personaje) ----------
export const sentar = (g: THREE.Group, t: number, o: { seat: number; sc?: number; lean?: number; look?: number; tilt?: number }) => {
  const u = g.userData, sc = o.sc ?? 0.8, hip = (u.legs[0] as THREE.Group).position.y;
  u.body.position.set(0, o.seat / sc - hip, 0);
  (u.legs as THREE.Group[]).forEach((L, i) => L.rotation.set(-1.5, 0, (i ? 1 : -1) * 0.07));
  (u.knees as THREE.Group[]).forEach((K) => (K.rotation.x = 1.5));
  (u.ankles as THREE.Group[]).forEach((A) => (A.rotation.x = 0));
  u.torso.rotation.set((o.lean ?? 0.05) + 0.012 * Math.sin(t * 2.4), 0, 0);
  for (let i = 0; i < 2; i++) { u.arms[i].rotation.set(-0.45, 0, (i ? 1 : -1) * 0.12); u.elbows[i].rotation.x = -0.9; }
  u.head.rotation.set(o.tilt ?? 0, o.look ?? 0, 0.02 * Math.sin(t * 1.3));
  for (const K of (u.skirts ?? []) as THREE.Group[]) { K.rotation.x = -1.0 * ((K.userData.amp as number) ?? 1); K.rotation.z = 0; }
  for (let i = 0; i < (u.tails ?? []).length; i++) { u.tails[i].rotation.x = 0.9; u.tails[i].rotation.z = 0; }
};
/** brazo i (0 = derecho, 1 = izquierdo): x = cuánto sube hacia adelante (negativo), z = abre hacia afuera, codo = doblez */
export const brazo = (g: THREE.Group, i: number, x: number, z: number, codo: number) => {
  const u = g.userData; u.arms[i].rotation.set(x, 0, (i ? 1 : -1) * z); u.elbows[i].rotation.x = -codo;
};

export const silla3D = (seat = 0.42) => {
  const g = new THREE.Group();
  part(g, Bx, "#8a5a34", [0, seat - 0.03, 0], [0.46, 0.06, 0.44], [0, 0, 0], 0.02);
  part(g, Bx, "#a8282e", [0, seat + 0.005, 0], [0.4, 0.03, 0.38], [0, 0, 0], 0.01);
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) part(g, Bx, "#6b4a33", [x, (seat - 0.06) / 2, z], [0.05, seat - 0.06, 0.05], [0, 0, 0], 0.015);
  part(g, Bx, "#8a5a34", [0, seat + 0.4, 0.2], [0.46, 0.66, 0.05], [0, 0, 0], 0.02);
  part(g, Bx, "#a8282e", [0, seat + 0.4, 0.17], [0.36, 0.5, 0.02], [0, 0, 0], 0.01);
  return g;
};

// ---------- fichas ----------
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 20);
const PEON = lathe([[0, 0], [0.021, 0], [0.021, 0.007], [0.012, 0.014], [0.008, 0.03], [0.013, 0.034], [0.006, 0.038], [0.0105, 0.044], [0.011, 0.052], [0.006, 0.058], [0, 0.059]]);
const REY = lathe([[0, 0], [0.025, 0], [0.025, 0.008], [0.015, 0.016], [0.01, 0.055], [0.017, 0.06], [0.009, 0.066], [0.016, 0.076], [0.012, 0.084], [0, 0.085]]);
const TORRE = lathe([[0, 0], [0.023, 0], [0.023, 0.008], [0.015, 0.014], [0.014, 0.045], [0.019, 0.048], [0.019, 0.062], [0, 0.062]]);
export type Ficha = { m: THREE.Mesh; c: number; r: number; tipo: "peon" | "rey" | "torre"; blanca: boolean };
/** casilla (columna c, fila r) a posición local sobre el tablero. fila 0 = lado del Turco (-z) */
export const casilla = (c: number, r: number): V => [-0.25 + SQ * (c + 0.5), MH + 0.012, -0.25 + SQ * (r + 0.5)];
const PARTIDA: [number, number, Ficha["tipo"], boolean][] = [
  [4, 0, "rey", true], [0, 0, "torre", true], [7, 0, "torre", true], [1, 1, "peon", true], [2, 1, "peon", true], [5, 1, "peon", true], [6, 2, "peon", true], [4, 3, "peon", true], [3, 2, "peon", true],
  [4, 7, "rey", false], [7, 7, "torre", false], [0, 6, "peon", false], [1, 6, "peon", false], [3, 6, "peon", false], [5, 6, "peon", false], [6, 5, "peon", false], [2, 4, "peon", false], [5, 7, "torre", false],
];

// ---------- engranaje ----------
const engranaje = (r: number, col = BRASS) => {
  const g = new THREE.Group();
  part(g, Cy, col, [0, 0, 0], [r, 0.025, r], [Math.PI / 2, 0, 0], 0.012);
  part(g, Cy, "#8a6a2a", [0, 0, 0.012], [r * 0.3, 0.02, r * 0.3], [Math.PI / 2, 0, 0], 0);
  const n = Math.round(r * 90);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; part(g, Bx, col, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.022, 0.022, 0.025], [0, 0, a], 0); }
  for (let i = 0; i < 4; i++) part(g, Bx, "#a8852f", [0, 0, 0.01], [r * 1.6, 0.018, 0.02], [0, 0, (i * Math.PI) / 4], 0);
  return g;
};

// ---------- la máquina completa ----------
export const maquina3D = () => {
  const G = new THREE.Group();
  const panel = (p: V, s: V, col = WOOD, ink = 0.02) => part(G, Bx, col, p, s, [0, 0, 0], ink);
  // fondo, tapa, piso, lados (el derecho se puede esconder para ver adentro)
  panel([0, MH / 2, -MD / 2 + 0.015], [MW, MH, 0.03]);
  panel([0, MH / 2, -MD / 2 + 0.035], [MW - 0.06, MH - 0.08, 0.01], DARK, 0);
  panel([0, MH - 0.02, 0], [MW + 0.04, 0.04, MD + 0.04], WOOD2);
  panel([0, 0.06, 0], [MW, 0.04, MD]);
  panel([-MW / 2 + 0.015, MH / 2, 0], [0.03, MH, MD]);
  const ladoDer = new THREE.Group(); G.add(ladoDer);
  part(ladoDer, Bx, WOOD, [MW / 2 - 0.015, MH / 2, 0], [0.03, MH, MD], [0, 0, 0], 0.02);
  part(ladoDer, Bx, GOLD, [MW / 2 + 0.003, MH / 2, 0], [0.01, MH - 0.16, MD - 0.12], [0, 0, 0], 0);
  part(ladoDer, Bx, WOOD2, [MW / 2 + 0.006, MH / 2, 0], [0.01, MH - 0.2, MD - 0.16], [0, 0, 0], 0);
  // patas con ruedas
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(G, S, BRASS, [x * (MW / 2 - 0.06), 0.035, z * (MD / 2 - 0.06)], [0.04, 0.035, 0.04], [0, 0, 0], 0.01);
  // marco de adelante y cajón de abajo
  panel([0, 0.12, MD / 2 - 0.015], [MW, 0.12, 0.03], WOOD2);
  part(G, S, GOLD, [0, 0.12, MD / 2 + 0.005], [0.03, 0.02, 0.012], [0, 0, 0], 0);
  panel([0, MH - 0.07, MD / 2 - 0.015], [MW, 0.06, 0.03], WOOD2);
  panel([0.05, MH / 2 + 0.06, MD / 2 - 0.015], [0.04, MH - 0.26, 0.03], WOOD2);
  // adentro: tabique y engranajes
  const gears: THREE.Group[] = [];
  const addGear = (r: number, p: V, dir: number) => { const e = engranaje(r); e.position.set(...p); e.userData.dir = dir / r; e.userData.der = p[0] > 0.1; G.add(e); gears.push(e); };
  addGear(0.13, [-0.36, 0.36, -0.1], 1); addGear(0.085, [-0.16, 0.48, -0.05], -1); addGear(0.1, [-0.2, 0.24, 0.02], -1); addGear(0.06, [-0.48, 0.55, 0.05], -1);
  addGear(0.09, [0.3, 0.5, -0.2], 1); addGear(0.07, [0.47, 0.22, 0.06], -1); addGear(0.05, [0.47, 0.36, 0.08], 1); addGear(0.08, [0.18, 0.2, -0.15], 1);
  part(G, Cy, BRASS, [-0.25, 0.36, -0.1], [0.012, 0.5, 0.012], [0, 0, Math.PI / 2], 0);
  // puertas (bisagra a los lados)
  const puerta = (side: -1 | 1, w: number) => {
    const P = new THREE.Group(); P.position.set(side * (MW / 2), MH / 2 + 0.06, MD / 2); G.add(P);
    const cx = -side * w / 2;
    part(P, Bx, WOOD, [cx, 0, 0.01], [w - 0.01, MH - 0.26, 0.025], [0, 0, 0], 0.02);
    part(P, Bx, GOLD, [cx, 0, 0.025], [w - 0.09, MH - 0.34, 0.006], [0, 0, 0], 0);
    part(P, Bx, WOOD2, [cx, 0, 0.028], [w - 0.13, MH - 0.38, 0.006], [0, 0, 0], 0);
    part(P, S, GOLD, [cx - side * (w / 2 - 0.05), 0, 0.04], [0.016, 0.016, 0.016], [0, 0, 0], 0.008);
    return P;
  };
  const puertaIzq = puerta(-1, MW / 2 + 0.05), puertaDer = puerta(1, MW / 2 - 0.05);
  // tablero
  const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#6b3e22" : "#ead7b0"; x.fillRect(i * 32, j * 32, 32, 32); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; })();
  part(G, Bx, GOLD, [0, MH + 0.003, 0], [0.54, 0.012, 0.54], [0, 0, 0], 0.01);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshToonMaterial({ map: tex, gradientMap: (M("#fff") as THREE.MeshToonMaterial).gradientMap }));
  board.rotation.x = -Math.PI / 2; board.position.set(0, MH + 0.0105, 0); G.add(board);
  const fichas: Ficha[] = PARTIDA.map(([c, r, tipo, blanca]) => {
    const m = new THREE.Mesh(tipo === "rey" ? REY : tipo === "torre" ? TORRE : PEON, M(blanca ? "#f4efe4" : "#2c2428"));
    m.position.set(...casilla(c, r)); G.add(m); return { m, c, r, tipo, blanca };
  });
  // el Turco: sentado en su banco detrás del mueble
  part(G, Bx, WOOD2, [0, MH / 2 + 0.02, -MD / 2 - 0.2], [0.5, MH + 0.04, 0.36], [0, 0, 0], 0.02);
  const turco = TURCO(); turco.scale.setScalar(0.8); turco.position.set(0, 0, -MD / 2 - 0.13); G.add(turco);
  // el señor escondido adentro (se ve solo en las tomas del secreto)
  const escondido = persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#4a3a2a", color2: "#e9e0c8", pantalon: "#3a3028", peinado: "corto", pelo: "#3a2a20", piel: PIELES[1], cara: "neutral" });
  escondido.scale.setScalar(0.5); escondido.visible = false; G.add(escondido);
  const velaDentro = vela3D(); velaDentro.visible = false; G.add(velaDentro);
  G.userData = { puertaIzq, puertaDer, ladoDer, gears, fichas, turco, escondido, velaDentro };
  return G;
};

/** puertas abiertas 0..1, engranajes girando */
export const animarMaquina = (G: THREE.Group, t: number, abreIzq: number, abreDer: number) => {
  const u = G.userData;
  u.puertaIzq.rotation.y = -1.9 * abreIzq; u.puertaDer.rotation.y = 1.9 * abreDer;
  for (const e of u.gears as THREE.Group[]) { e.rotation.z = t * 0.12 * e.userData.dir; e.visible = !(e.userData.der && G.userData.corte); }
  G.traverse((o) => { if (o.userData.flame) o.scale.set(1, 1 + 0.12 * Math.sin(t * 17 + o.id), 1); });
};
