// Fase 1 de personajes 3D de verdad: Lord Byron completo (figuras simples + cara dibujada en canvas sobre la cabeza).
import * as THREE from "three";

export type Piernas = "fina" | "gruesa";
export type Cara3D = "sly" | "neutral" | "grin" | "shock" | "angry" | "scared" | "stern";
export type Byron3DOpts = { piernas?: Piernas; cara?: Cara3D };
export type Objeto3D = null | "pergamino" | "cadena" | "libro";

export const INK = "#241726";
const toonGrad = (() => { const d = new Uint8Array([150, 205, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const M = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad });
const INKM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export const S = new THREE.SphereGeometry(1, 64, 44), Cy = new THREE.CylinderGeometry(1, 1, 1, 28), Cap = new THREE.CapsuleGeometry(1, 1, 8, 20), Bx = new THREE.BoxGeometry(1, 1, 1);

type V = [number, number, number];
export const part = (g: THREE.Object3D, geo: THREE.BufferGeometry, col: string, p: V, s: V, r: V = [0, 0, 0], ink = 0.035) => {
  const m = new THREE.Mesh(geo, M(col)); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); g.add(m);
  if (ink) { const o = new THREE.Mesh(geo, INKM); o.position.copy(m.position); o.rotation.copy(m.rotation); const t = ink * 0.4; o.scale.set(s[0] + t, s[1] + t, s[2] + t); g.add(o); }
  return m;
};

// ---------- cara dibujada (textura equirrectangular: el centro de la cara queda en x = 1/4, y = 1/2) ----------
const faceCache = new Map<string, THREE.CanvasTexture>();
export const drawFace3D = (g: CanvasRenderingContext2D, cara: Cara3D, blink = false) => {
  const cx = 256, ey = 238, dx = 50;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = INK;
  const line = (pts: number[][], w = 6) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const quad = (a: number[], c: number[], b: number[], w = 6) => { g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, w = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.stroke(); } g.fillStyle = INK; };
  // mejillas
  for (const s of [-1, 1]) ell(cx + s * 92, ey + 50, 22, 11, "rgba(230,120,110,0.28)");
  // nariz
  quad([cx - 6, ey + 40], [cx + 4, ey + 50], [cx + 9, ey + 36], 4.5);
  const shut = (x: number, y: number, w = 14) => quad([x - w, y], [x, y + 9], [x + w, y], 6);
  const dot = (x: number, y: number, rx = 9.5, ry = 13) => { if (blink) return shut(x, y + 2); ell(x, y, rx, ry, INK); ell(x - 3, y - 4, 2.6, 3.2, "#ffffff"); };
  const roundEye = (x: number, y: number, r: number, pupil: number) => { if (blink) return shut(x, y, r); ell(x, y, r, r * 1.12, "#ffffff", 5); ell(x, y + 1, pupil, pupil * 1.1, INK); ell(x - 2, y - 3, 2.4, 2.8, "#ffffff"); };
  const brow = (s: number, inner: number, outer: number, w = 11) => line([[cx + s * (dx - 20), ey - inner], [cx + s * (dx + 20), ey - outer]], w);
  if (cara === "sly") {
    for (const s of [-1, 1]) { if (blink) { shut(cx + s * dx, ey + 4); continue; } g.save(); g.beginPath(); g.rect(cx + s * dx - 20, ey - 3, 40, 40); g.clip(); dot(cx + s * dx, ey + 2, 11, 13); g.restore(); line([[cx + s * dx - 14, ey - 3], [cx + s * dx + 14, ey - 3]], 5.5); }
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
  } else if (cara === "stern") {
    for (const s of [-1, 1]) { dot(cx + s * dx, ey + 2); brow(s, 16, 27, 12); }
    quad([cx - 18, ey + 78], [cx, ey + 72], [cx + 18, ey + 78], 6);
  } else if (cara === "scared") {
    for (const s of [-1, 1]) { roundEye(cx + s * dx, ey, 15, 5); brow(s, 36, 24, 9); }
    line([[cx - 26, ey + 80], [cx - 13, ey + 72], [cx, ey + 80], [cx + 13, ey + 72], [cx + 26, ey + 80]], 5);
    g.beginPath(); g.moveTo(cx + 96, ey - 34); g.quadraticCurveTo(cx + 84, ey - 8, cx + 96, ey - 2); g.quadraticCurveTo(cx + 108, ey - 8, cx + 96, ey - 34); g.fillStyle = "#9fd4ef"; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = INK;
  }
};
export const faceTex = (cara: Cara3D, blink = false) => {
  const key = cara + (blink ? "|b" : "");
  let t = faceCache.get(key);
  if (!t) {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
    const g = c.getContext("2d")!; g.scale(2, 2); drawFace3D(g, cara, blink);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(key, t);
  }
  return t;
};

// ---------- el personaje ----------
export const byron3DFull = (o: Byron3DOpts = {}) => {
  const fina = (o.piernas ?? "gruesa") === "fina";
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = "#f5c9a0", coat = "#232838", coatHi = "#2a3044", hair = "#2a1d18", pants = "#e6dcc4", boot = "#1d1b22", white = "#f1efe6";
  // piernas: cada una cuelga de la cadera para poder caminar
  const legR = fina ? 0.028 : 0.078, hipY = 0.78, legs: THREE.Group[] = [], knees: THREE.Group[] = [], ankles: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * (fina ? 0.1 : 0.12), hipY, 0); body.add(L); legs.push(L);
    part(L, Cy, pants, [0, -0.18, 0], [legR, 0.36, legR], [0, 0, 0], fina ? 0.025 : 0.035);
    const K = new THREE.Group(); K.position.set(0, -0.36, 0); L.add(K); knees.push(K);
    part(K, S, pants, [0, 0, 0], [legR, legR, legR], [0, 0, 0], 0);
    part(K, Cy, pants, [0, -0.17, 0], [legR * 0.95, 0.34, legR * 0.95], [0, 0, 0], fina ? 0.025 : 0.035);
    const F = new THREE.Group(); F.position.set(0, -0.36, 0); K.add(F); ankles.push(F);
    part(F, S, boot, [0, -0.01, 0.045], fina ? [0.065, 0.05, 0.12] : [0.095, 0.065, 0.15]);
  }
  // parte de arriba: gira e inclina desde la cadera
  const torso = new THREE.Group(); torso.position.set(0, hipY, 0); body.add(torso);
  const up = new THREE.Group(); up.position.set(0, -hipY, 0); torso.add(up);
  // chaqueta (torso torneado, más ancho abajo, aplanado de frente)
  const prof = [[0, 0.7], [0.2, 0.705], [0.255, 0.75], [0.27, 0.88], [0.265, 1.05], [0.245, 1.2], [0.2, 1.32], [0.12, 1.39], [0, 1.41]].map(([r, y]) => new THREE.Vector2(r, y));
  part(up, new THREE.LatheGeometry(prof, 32), coat, [0, 0, 0], [1, 1, 0.78]);
  // chaleco blanco, botones dorados y solapas
  part(up, S, white, [0, 1.04, 0.125], [0.13, 0.27, 0.095], [0, 0, 0], 0.02);
  for (const y of [0.92, 1.02, 1.12]) part(up, S, "#e8c45a", [0, y, 0.218], [0.019, 0.019, 0.012], [0, 0, 0], 0);
  for (const s of [-1, 1]) part(up, Bx, coatHi, [s * 0.14, 1.2, 0.178], [0.05, 0.24, 0.018], [-0.25, s * 0.35, s * 0.32], 0.02);
  // cola de la chaqueta (dos faldones atrás hasta la rodilla)
  const tails: THREE.Group[] = [];
  for (const s of [-1, 1]) { const T = new THREE.Group(); T.position.set(s * 0.1, 0.78, -0.15); T.rotation.set(0.07, s * 0.15, s * 0.04); up.add(T); tails.push(T);
    part(T, Bx, coat, [0, -0.23, 0], [0.2, 0.46, 0.06], [0, 0, 0], 0.03); }
  // cuello alto, puntas de la camisa y corbatín
  part(up, new THREE.CylinderGeometry(0.15, 0.19, 0.13, 28, 1, true), coat, [0, 1.39, -0.01], [1, 1, 0.85], [0, 0, 0], 0);
  for (const s of [-1, 1]) part(up, new THREE.ConeGeometry(1, 1, 12), "#ffffff", [s * 0.07, 1.42, 0.13], [0.04, 0.1, 0.02], [0.3, 0, s * 0.5], 0.015);
  part(up, S, "#ffffff", [0, 1.35, 0.17], [0.035, 0.035, 0.03], [0, 0, 0], 0.015);
  for (const s of [-1, 1]) part(up, S, "#ffffff", [s * 0.065, 1.35, 0.165], [0.06, 0.04, 0.03], [0, 0, s * 0.25], 0.015);
  // brazos (cuelgan del hombro)
  const arms: THREE.Group[] = [], elbows: THREE.Group[] = [], hands: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const A = new THREE.Group(); A.position.set(s * 0.265, 1.26, 0); A.rotation.z = s * 0.1; up.add(A); arms.push(A);
    part(A, S, coat, [0, 0, 0], [0.062, 0.062, 0.062], [0, 0, 0], 0);
    part(A, Cy, coat, [0, -0.135, 0], [0.06, 0.27, 0.06]);
    const E = new THREE.Group(); E.position.set(0, -0.27, 0); A.add(E); elbows.push(E);
    part(E, S, coat, [0, 0, 0], [0.058, 0.058, 0.058], [0, 0, 0], 0);
    part(E, Cy, coat, [0, -0.12, 0], [0.054, 0.24, 0.054]);
    part(E, Cy, white, [0, -0.245, 0], [0.05, 0.04, 0.05], [0, 0, 0], 0.02);
    const H = new THREE.Group(); H.position.set(0, -0.3, 0); E.add(H); hands.push(H);
    part(H, S, skin, [0, 0, 0], [0.055, 0.06, 0.055]);
  }
  // cabeza grande con orejas
  const head = new THREE.Group(); head.position.set(0, 1.78, 0); up.add(head);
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
  // objetos en la mano: pergamino (enrollado, con cinta roja) y cadena (eslabones que cuelgan)
  const pergamino = new THREE.Group();
  part(pergamino, Cy, "#efe0b8", [0, 0, 0], [0.042, 0.34, 0.042], [0, 0, Math.PI / 2], 0.02);
  for (const s of [-1, 1]) part(pergamino, S, "#8a5a3a", [s * 0.18, 0, 0], [0.03, 0.05, 0.05], [0, 0, 0], 0.015);
  part(pergamino, Cy, "#c0392b", [0, 0, 0], [0.047, 0.04, 0.047], [0, 0, Math.PI / 2], 0);
  pergamino.position.set(0, -0.01, 0.04); pergamino.rotation.y = 0.5;
  const cadena = new THREE.Group(), link = new THREE.TorusGeometry(0.032, 0.009, 6, 14);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(link, M("#7a7a86")); m.position.set(0, -0.03 - i * 0.05, 0); m.scale.set(1, 1.35, 1); m.rotation.y = i % 2 ? Math.PI / 2 : 0; cadena.add(m); }
  const objs = { pergamino, cadena }, held: (Objeto3D)[] = [null, null];
  const setObjeto = (mano: 0 | 1, o: Objeto3D) => {
    held[mano] = o; const H = hands[mano];
    for (const k of ["pergamino", "cadena"] as const) if (objs[k].parent === H && o !== k) H.remove(objs[k]);
    if (o) H.add(objs[o]);
  };
  const faceMat = face.material as THREE.MeshBasicMaterial;
  g.userData = { tails, legs, knees, ankles, torso, elbows, arms, hands, body, head, held, objs, setObjeto,
    setCara: (c: Cara3D, blink = false) => { const t = faceTex(c, blink); if (faceMat.map !== t) { faceMat.map = t; faceMat.needsUpdate = true; } } };
  return g;
};

const TH0 = 0.36, SH0 = 0.36; // muslo y canilla (Byron)
/** pose: t en segundos; walk 0 = parado, 1 = caminando (0.3-0.5 sirve para pasitos al girar); look = giro de la cabeza (+ hacia su izquierda) */
export const poseByron3D = (g: THREE.Group, t: number, walk = 0, look = 0, swing = 0) => {
  const u = g.userData as { paso?: number; th?: number; sh?: number; skirts?: THREE.Group[]; tails: THREE.Group[]; legs: THREE.Group[]; knees: THREE.Group[]; ankles: THREE.Group[]; torso: THREE.Group; elbows: THREE.Group[]; arms: THREE.Group[]; body: THREE.Group; head: THREE.Group; held: Objeto3D[]; objs: Record<"pergamino" | "cadena" | "libro", THREE.Group> };
  // swing = qué tan rápido gira el cuerpo (radianes por fotograma, con retraso): mueve las colas, la cadena y la inclinación
  // pasos un poco distintos entre sí: la velocidad y el largo cambian suavemente
  const w = walk, ph = t * Math.PI * 2 * 1.1 + 0.35 * Math.sin(t * 1.3), amp = 1 + 0.12 * Math.sin(t * 0.83 + 1) + 0.06 * Math.sin(t * 2.1);
  // piernas: el muslo va y viene; la rodilla se dobla cuando la pierna pasa adelante y un poquito al apoyar
  const TH = u.th ?? TH0, SH = u.sh ?? SH0;
  let reach = 0;
  for (let i = 0; i < 2; i++) {
    const p = ph + (i ? Math.PI : 0);
    const th = (0.45 * amp * Math.sin(p) + 0.05) * w * (u.paso ?? 1);                       // + = adelante
    const kn = w * (0.08 + 0.85 * Math.max(0, Math.cos(p - 0.35)) ** 2 + 0.12 * Math.max(0, Math.sin(p + 0.3)));
    u.legs[i].rotation.x = -th; u.knees[i].rotation.x = kn;
    u.ankles[i].rotation.x = (th - kn) * 0.75 - w * 0.12 * Math.max(0, -Math.sin(p)); // pie casi plano, empuja con la punta atrás
    reach = Math.max(reach, TH * Math.cos(th) + SH * Math.cos(th - kn));
  }
  // el cuerpo baja lo justo para que el pie de apoyo toque el piso (así rebota solo, sin flotar)
  const breathe = (1 - w) * 0.006 * Math.sin(t * 2.4);
  u.body.position.y = reach - (TH + SH) + breathe;
  u.body.position.x = w * 0.022 * Math.sin(ph);
  // torso: se inclina un poco adelante, se balancea hacia la pierna de apoyo y gira contra las caderas
  u.torso.rotation.x = w * 0.07 + (1 - w) * 0.012 * Math.sin(t * 2.4);
  u.torso.rotation.z = -w * 0.035 * Math.sin(ph) + THREE.MathUtils.clamp(swing * 0.6, -0.08, 0.08);
  u.torso.rotation.y = -w * 0.1 * Math.sin(ph);
  // brazos: contrarios a las piernas, con un poquito de retraso, codo suelto que se dobla más al ir adelante
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1, p = ph + (i ? 0 : Math.PI) - 0.25, hold = u.held[i];
    const k = hold ? 0.4 : 1, sw = Math.sin(p) * w * k * amp;
    const base = hold === "pergamino" || hold === "libro" ? -0.25 : hold === "cadena" ? -0.12 : 0;
    u.arms[i].rotation.x = -0.42 * sw + base + (1 - w) * 0.02 * Math.sin(t * 2.4 + i);
    u.arms[i].rotation.z = side * (0.1 + 0.04 * w);
    const elb = hold === "pergamino" || hold === "libro" ? 0.95 : hold === "cadena" ? 0.35 : 0.22 + 0.4 * Math.max(0, sw);
    u.elbows[i].rotation.x = -(elb + (hold ? 0.12 * sw : 0));
    if (hold === "cadena") { u.objs.cadena.rotation.x = -(u.arms[i].rotation.x + u.elbows[i].rotation.x) + 0.28 * Math.sin(ph - 0.9) * w; u.objs.cadena.rotation.z = THREE.MathUtils.clamp(-swing * 3.2, -0.6, 0.6) + 0.08 * Math.sin(ph * 2 - 1.4) * w; }
    if (hold === "libro") u.objs.libro.rotation.x = -(u.arms[i].rotation.x + u.elbows[i].rotation.x) * 0.6;
    if (hold === "pergamino") u.objs.pergamino.rotation.x = -(u.arms[i].rotation.x + u.elbows[i].rotation.x) * 0.6;
  }
  // cabeza: se queda más quieta que el cuerpo (compensa el giro del torso) y mira hacia donde va a girar
  u.head.rotation.y = look + w * 0.07 * Math.sin(ph);
  u.head.rotation.z = w * 0.025 * Math.sin(ph) + (1 - w) * 0.02 * Math.sin(t * 1.3);
  u.head.rotation.x = -w * 0.04 - w * 0.035 * Math.cos(ph * 2 - 0.6); // cabecea un poquito cada vez que apoya un pie
  // colas de la chaqueta: rebotan con retraso al caminar y se abren hacia afuera al girar
  // faldas, togas y túnicas: se mecen con retraso al caminar y se abren al girar
  for (const K of u.skirts ?? []) {
    const a = (K.userData.amp as number) ?? 1;
    K.rotation.x = a * (w * (0.035 + 0.03 * Math.sin(ph * 2 - 1.3)) + Math.min(0.14, Math.abs(swing) * 1.1));
    K.rotation.z = a * (w * 0.025 * Math.sin(ph - 1.0) + THREE.MathUtils.clamp(-swing * 1.3, -0.16, 0.16));
  }
  for (let i = 0; i < u.tails.length; i++) {
    const side = i ? 1 : -1;
    u.tails[i].rotation.x = 0.07 + w * (0.1 + 0.08 * Math.sin(ph * 2 - 1.3)) + Math.min(0.35, Math.abs(swing) * 1.8);
    u.tails[i].rotation.z = side * 0.04 + w * 0.07 * Math.sin(ph - 1.0) + THREE.MathUtils.clamp(-swing * 2.2, -0.35, 0.35);
  }
};

/** Giros de Byron (valor de 0 a 1 entre los fotogramas a y b; multiplicar por cuánto gira).
 *  "normal": tranquilo, arranca y frena suave (usar ~26-32 fotogramas).
 *  "sorpresa": brusco, como cuando lo llaman o lo asustan por detrás: toma impulso hacia atrás y se pasa un poquito al final (usar ~14-18 fotogramas). */
export type Giro = "normal" | "sorpresa";
export const giro = (a: number, b: number, f: number, tipo: Giro = "normal") => {
  const k = Math.min(1, Math.max(0, (f - a) / (b - a)));
  if (tipo === "normal") return k * k * k * (k * (6 * k - 15) + 10);
  const c2 = 1.25 * 1.525;
  return k < 0.5 ? ((2 * k) ** 2 * ((c2 + 1) * 2 * k - c2)) / 2 : ((2 * k - 2) ** 2 * ((c2 + 1) * (k * 2 - 2) + c2) + 2) / 2;
};
