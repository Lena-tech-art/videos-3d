// Fase 1 de personajes 3D de verdad: Lord Byron completo (figuras simples + cara dibujada en canvas sobre la cabeza).
import * as THREE from "three";

export type Piernas = "fina" | "gruesa";
export type Cara3D = "sly" | "neutral" | "grin" | "shock" | "angry" | "scared";
export type Byron3DOpts = { piernas?: Piernas; cara?: Cara3D };

const INK = "#241726";
const toonGrad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const M = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad });
const INKM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const S = new THREE.SphereGeometry(1, 64, 44), Cy = new THREE.CylinderGeometry(1, 1, 1, 28), Cap = new THREE.CapsuleGeometry(1, 1, 8, 20), Bx = new THREE.BoxGeometry(1, 1, 1);

type V = [number, number, number];
const part = (g: THREE.Object3D, geo: THREE.BufferGeometry, col: string, p: V, s: V, r: V = [0, 0, 0], ink = 0.035) => {
  const m = new THREE.Mesh(geo, M(col)); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); g.add(m);
  if (ink) { const o = new THREE.Mesh(geo, INKM); o.position.copy(m.position); o.rotation.copy(m.rotation); const t = ink * 0.4; o.scale.set(s[0] + t, s[1] + t, s[2] + t); g.add(o); }
  return m;
};

// ---------- cara dibujada (textura equirrectangular: el centro de la cara queda en x = 1/4, y = 1/2) ----------
const faceCache = new Map<string, THREE.CanvasTexture>();
export const drawFace3D = (g: CanvasRenderingContext2D, cara: Cara3D) => {
  const cx = 256, ey = 238, dx = 50;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = INK;
  const line = (pts: number[][], w = 6) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const quad = (a: number[], c: number[], b: number[], w = 6) => { g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, w = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.stroke(); } g.fillStyle = INK; };
  // mejillas
  for (const s of [-1, 1]) ell(cx + s * 92, ey + 50, 22, 11, "rgba(230,120,110,0.28)");
  // nariz
  quad([cx - 6, ey + 40], [cx + 4, ey + 50], [cx + 9, ey + 36], 4.5);
  const dot = (x: number, y: number, rx = 9.5, ry = 13) => { ell(x, y, rx, ry, INK); ell(x - 3, y - 4, 2.6, 3.2, "#ffffff"); };
  const roundEye = (x: number, y: number, r: number, pupil: number) => { ell(x, y, r, r * 1.12, "#ffffff", 5); ell(x, y + 1, pupil, pupil * 1.1, INK); ell(x - 2, y - 3, 2.4, 2.8, "#ffffff"); };
  const brow = (s: number, inner: number, outer: number, w = 11) => line([[cx + s * (dx - 20), ey - inner], [cx + s * (dx + 20), ey - outer]], w);
  if (cara === "sly") {
    for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(cx + s * dx - 20, ey - 3, 40, 40); g.clip(); dot(cx + s * dx, ey + 2, 11, 13); g.restore(); line([[cx + s * dx - 14, ey - 3], [cx + s * dx + 14, ey - 3]], 5.5); }
    brow(-1, 22, 24); line([[cx + dx - 20, ey - 26], [cx + dx + 2, ey - 34], [cx + dx + 20, ey - 30]], 11);
    quad([cx - 22, ey + 74], [cx + 8, ey + 84], [cx + 30, ey + 64], 6);
  } else if (cara === "neutral") {
    for (const s of [-1, 1]) { dot(cx + s * dx, ey); brow(s, 24, 25); }
    line([[cx - 16, ey + 74], [cx + 16, ey + 74]], 6);
  } else if (cara === "grin") {
    for (const s of [-1, 1]) { quad([cx + s * dx - 14, ey + 4], [cx + s * dx, ey - 14], [cx + s * dx + 14, ey + 4], 6); brow(s, 30, 32); }
    g.beginPath(); g.moveTo(cx - 36, ey + 62); g.quadraticCurveTo(cx, ey + 64, cx + 36, ey + 62); g.quadraticCurveTo(cx, ey + 112, cx - 36, ey + 62); g.closePath();
    g.fillStyle = "#7a2a35"; g.fill(); g.lineWidth = 6; g.stroke(); ell(cx, ey + 86, 14, 6, "#e0707a"); g.fillStyle = INK;
  } else if (cara === "shock") {
    for (const s of [-1, 1]) { roundEye(cx + s * dx, ey, 17, 6); line([[cx + s * (dx - 18), ey - 36], [cx + s * dx, ey - 44], [cx + s * (dx + 18), ey - 38]], 10); }
    ell(cx, ey + 82, 13, 17, "#7a2a35", 6);
  } else if (cara === "angry") {
    for (const s of [-1, 1]) { dot(cx + s * dx, ey + 3); brow(s, 12, 30, 12); }
    quad([cx - 22, ey + 82], [cx, ey + 66], [cx + 22, ey + 82], 6);
    // venita
    g.save(); g.translate(cx + 84, ey - 38); g.strokeStyle = "#d2453b"; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); quad([5, -16], [5, -5], [16, -5], 5); } g.restore(); g.strokeStyle = INK;
  } else if (cara === "scared") {
    for (const s of [-1, 1]) { roundEye(cx + s * dx, ey, 15, 5); brow(s, 36, 24, 9); }
    line([[cx - 26, ey + 80], [cx - 13, ey + 72], [cx, ey + 80], [cx + 13, ey + 72], [cx + 26, ey + 80]], 5);
    g.beginPath(); g.moveTo(cx + 96, ey - 34); g.quadraticCurveTo(cx + 84, ey - 8, cx + 96, ey - 2); g.quadraticCurveTo(cx + 108, ey - 8, cx + 96, ey - 34); g.fillStyle = "#9fd4ef"; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = INK;
  }
};
const faceTex = (cara: Cara3D) => {
  let t = faceCache.get(cara);
  if (!t) {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
    const g = c.getContext("2d")!; g.scale(2, 2); drawFace3D(g, cara);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(cara, t);
  }
  return t;
};

// ---------- el personaje ----------
export const byron3DFull = (o: Byron3DOpts = {}) => {
  const fina = (o.piernas ?? "gruesa") === "fina";
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = "#f5c9a0", coat = "#232838", coatHi = "#2a3044", hair = "#2a1d18", pants = "#e6dcc4", boot = "#1d1b22", white = "#f1efe6";
  // piernas: cada una cuelga de la cadera para poder caminar
  const legR = fina ? 0.028 : 0.078, hipY = 0.78, legs: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * (fina ? 0.1 : 0.12), hipY, 0); body.add(L); legs.push(L);
    part(L, Cy, pants, [0, -0.36, 0], [legR, 0.72, legR], [0, 0, 0], fina ? 0.025 : 0.035);
    part(L, S, boot, [0, -0.73, 0.045], fina ? [0.065, 0.05, 0.12] : [0.095, 0.065, 0.15]);
  }
  // chaqueta (torso torneado, más ancho abajo, aplanado de frente)
  const prof = [[0, 0.7], [0.2, 0.705], [0.255, 0.75], [0.27, 0.88], [0.265, 1.05], [0.245, 1.2], [0.2, 1.32], [0.12, 1.39], [0, 1.41]].map(([r, y]) => new THREE.Vector2(r, y));
  part(body, new THREE.LatheGeometry(prof, 32), coat, [0, 0, 0], [1, 1, 0.78]);
  // chaleco blanco, botones dorados y solapas
  part(body, S, white, [0, 1.04, 0.125], [0.13, 0.27, 0.095], [0, 0, 0], 0.02);
  for (const y of [0.92, 1.02, 1.12]) part(body, S, "#e8c45a", [0, y, 0.218], [0.019, 0.019, 0.012], [0, 0, 0], 0);
  for (const s of [-1, 1]) part(body, Bx, coatHi, [s * 0.14, 1.2, 0.178], [0.05, 0.24, 0.018], [-0.25, s * 0.35, s * 0.32], 0.02);
  // cola de la chaqueta (dos faldones atrás hasta la rodilla)
  for (const s of [-1, 1]) part(body, Bx, coat, [s * 0.1, 0.55, -0.15], [0.2, 0.46, 0.06], [0.07, s * 0.15, s * 0.04], 0.03);
  // cuello alto, puntas de la camisa y corbatín
  part(body, new THREE.CylinderGeometry(0.15, 0.19, 0.13, 28, 1, true), coat, [0, 1.39, -0.01], [1, 1, 0.85], [0, 0, 0], 0);
  for (const s of [-1, 1]) part(body, new THREE.ConeGeometry(1, 1, 12), "#ffffff", [s * 0.07, 1.42, 0.13], [0.04, 0.1, 0.02], [0.3, 0, s * 0.5], 0.015);
  part(body, S, "#ffffff", [0, 1.35, 0.17], [0.035, 0.035, 0.03], [0, 0, 0], 0.015);
  for (const s of [-1, 1]) part(body, S, "#ffffff", [s * 0.065, 1.35, 0.165], [0.06, 0.04, 0.03], [0, 0, s * 0.25], 0.015);
  // brazos (cuelgan del hombro)
  const arms: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const A = new THREE.Group(); A.position.set(s * 0.265, 1.26, 0); A.rotation.z = s * 0.1; body.add(A); arms.push(A);
    part(A, Cap, coat, [0, -0.24, 0], [0.058, 0.3, 0.058]);
    part(A, Cy, white, [0, -0.48, 0], [0.05, 0.04, 0.05], [0, 0, 0], 0.02);
    part(A, S, skin, [0, -0.54, 0], [0.055, 0.06, 0.055]);
  }
  // cabeza grande con orejas
  const head = new THREE.Group(); head.position.set(0, 1.78, 0); body.add(head);
  const HS: V = [0.44, 0.42, 0.4];
  part(head, S, skin, [0, 0, 0], HS);
  for (const s of [-1, 1]) part(head, S, skin, [s * 0.425, -0.02, 0.02], [0.05, 0.085, 0.055], [0, 0, 0], 0.025);
  // cara dibujada sobre la cabeza
  const face = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshBasicMaterial({ map: faceTex(o.cara ?? "sly"), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.set(HS[0] * 1.003, HS[1] * 1.003, HS[2] * 1.003); face.userData.face = true; head.add(face);
  // pelo: casquete, nuca, flequillo de mechones y patillas
  part(head, new THREE.SphereGeometry(1, 96, 32, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, [0, 0.01, -0.01], [0.46, 0.45, 0.43], [-0.25, 0, 0]);
  part(head, S, hair, [0, 0.05, -0.05], [0.45, 0.38, 0.4], [0, 0, 0], 0.03);
  for (const [x, y, z, rz] of [[-0.2, 0.27, 0.25, 0.5], [-0.05, 0.31, 0.26, 0.25], [0.11, 0.3, 0.255, -0.1], [0.25, 0.25, 0.23, -0.45]])
    part(head, S, hair, [x, y, z], [0.12, 0.065, 0.075], [0.4, 0, rz], 0.025);
  for (const s of [-1, 1]) part(head, S, hair, [s * 0.4, 0.06, 0.1], [0.05, 0.13, 0.07], [0, 0, 0], 0.02);
  g.userData = { legs, arms, body, head, setCara: (c: Cara3D) => { (face.material as THREE.MeshBasicMaterial).map = faceTex(c); (face.material as THREE.MeshBasicMaterial).needsUpdate = true; } };
  return g;
};

/** pose: t en segundos; walk 0 = parado, 1 = caminando */
export const poseByron3D = (g: THREE.Group, t: number, walk = 0) => {
  const { legs, arms, body, head } = g.userData as { legs: THREE.Group[]; arms: THREE.Group[]; body: THREE.Group; head: THREE.Group };
  const ph = t * Math.PI * 2 * 1.6, sw = Math.sin(ph);
  legs[0].rotation.x = 0.42 * sw * walk; legs[1].rotation.x = -0.42 * sw * walk;
  arms[0].rotation.x = -0.35 * sw * walk; arms[1].rotation.x = 0.35 * sw * walk;
  body.position.y = walk * 0.03 * Math.abs(Math.cos(ph));
  head.rotation.z = walk * 0.04 * sw + (1 - walk) * 0.02 * Math.sin(t * 2);
};
