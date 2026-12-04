// Personajes 3D con el diseño nuevo ("sello"): brazos gruesos, manos color piel, cejas arqueadas, sin nariz, detalles rojos.
// Solo para videos nuevos. Usa los mismos huesos que Byron 3D: se mueve con poseByron3D y giro.
import * as THREE from "three";
import { part, M, S, Cy, INK } from "./byron3d";
export { poseByron3D as poseSello3D, giro } from "./byron3d";

export const ROJO = "#d93a34";
export type CaraSello = "normal" | "contento" | "risa" | "sorprendido" | "enojado" | "picaro" | "asustado" | "nervioso" | "serio";

// ---------- cara (equirrectangular: centro de la cara en x = 256, y = 238) ----------
const CEJA0 = "#5a3b22", BIGOTE0 = "#6b4a2b";
export type RasgosCara = { bigote?: string | null; ceja?: string; chica?: boolean };
const drawFace = (g: CanvasRenderingContext2D, cara: CaraSello, blink: boolean, R: RasgosCara) => {
  const CEJA = R.ceja ?? CEJA0, BIGOTE = R.bigote === undefined ? BIGOTE0 : R.bigote;
  const cx = 256, ey = 240, dx = 44;
  g.translate(cx, ey + 26); g.scale(1.17, 1.17); g.translate(-cx, -ey - 26);
  g.lineCap = "round"; g.lineJoin = "round";
  const quad = (a: number[], c: number[], b: number[], w: number, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); };
  const line = (p: number[][], w: number, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, w = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
  for (const s of [-1, 1]) ell(cx + s * 86, ey + 40, 18, 9, "rgba(225,105,90,0.25)");
  // cejas gruesas arqueadas; la de la derecha (para quien mira) más levantada
  for (const s of [-1, 1]) {
    const x = cx + s * dx, up = s > 0 ? 9 : 0;
    if (cara === "enojado") line([[x - s * 20, ey - 17], [x + s * 22, ey - 38]], 14, CEJA);
    else if (cara === "asustado" || cara === "nervioso") quad([x - s * 20, ey - 40 - up], [x + s * 4, ey - 44 - up], [x + s * 21, ey - 24 - up], 14, CEJA);
    else if (cara === "serio") quad([x - 21, ey - 25 - up / 2], [x, ey - 36 - up / 2], [x + 21, ey - 25 - up / 2], 14, CEJA);
    else { const h = cara === "sorprendido" ? 10 : 0; quad([x - 21, ey - 27 - up - h], [x, ey - 47 - up - h], [x + 21, ey - 29 - up - h], 14, CEJA); }
  }
  // ojos
  for (const s of [-1, 1]) {
    const x = cx + s * dx;
    if (cara === "risa") line([[x + s * 12, ey - 10], [x - s * 10, ey], [x + s * 12, ey + 10]], 7);
    else if (cara === "contento" || blink) quad([x - 13, ey + 4], [x, ey + (blink ? 12 : -12)], [x + 13, ey + 4], 7);
    else if (cara === "sorprendido" || cara === "asustado") { ell(x, ey + 2, 18, 20, "#ffffff", 5); ell(x, ey + 3, 7, 8, INK); ell(x - 2, ey, 2.5, 2.5, "#ffffff"); }
    else if (cara === "picaro" || cara === "serio") { g.save(); g.beginPath(); g.rect(x - 20, ey - 1, 40, 30); g.clip(); ell(x, ey + 1, 10, 13, INK); g.restore(); line([[x - 15, ey - 1], [x + 15, ey - 1]], 6); }
    else { ell(x, ey + 2, 10, 14, INK); ell(x - 3, ey - 3, 2.8, 3.4, "#ffffff"); }
  }
  if (R.chica && cara !== "risa" && cara !== "contento" && !blink) for (const s of [-1, 1]) { const x = cx + s * dx, o = cara === "sorprendido" || cara === "asustado" ? 7 : 0; line([[x + s * (7 + o / 2), ey - 8 - o], [x + s * (17 + o), ey - 15 - o]], 4.5); line([[x + s * (10 + o), ey - 1], [x + s * (21 + o), ey - 4]], 4.5); }
  // boca (nunca llega a la barbilla)
  const my = ey + 68;
  if (cara === "normal") quad([cx - 15, my], [cx, my + 11], [cx + 15, my], 6);
  else if (cara === "contento") { g.beginPath(); g.moveTo(cx - 24, my - 2); g.quadraticCurveTo(cx, my + 34, cx + 24, my - 2); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
  else if (cara === "risa") { g.beginPath(); g.moveTo(cx - 29, my - 3); g.quadraticCurveTo(cx, my + 52, cx + 29, my - 3); g.closePath(); g.fillStyle = "#6a2230"; g.fill(); ell(cx, my + 16, 13, 6, "#e0707a"); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 29, my - 3); g.quadraticCurveTo(cx, my + 52, cx + 29, my - 3); g.closePath(); g.stroke(); }
  else if (cara === "sorprendido") ell(cx, my + 11, 11, 16, "#6a2230", 5);
  else if (cara === "enojado") { g.beginPath(); g.roundRect(cx - 26, my - 1, 52, 22, 8); g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); line([[cx - 24, my + 10], [cx + 24, my + 10]], 3.5); for (const k of [-9, 8]) line([[cx + k, my + 1], [cx + k, my + 19]], 3.5); }
  else if (cara === "picaro") quad([cx - 17, my + 6], [cx + 6, my + 14], [cx + 23, my - 3], 6);
  else if (cara === "asustado" || cara === "nervioso") line([[cx - 22, my + 9], [cx - 11, my + 2], [cx, my + 9], [cx + 11, my + 2], [cx + 22, my + 9]], 5);
  else quad([cx - 15, my + 10], [cx, my + 2], [cx + 15, my + 10], 6);
  // bigote delgado, cerca de la boca
  if (BIGOTE) for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(cx, my - 17);
    g.quadraticCurveTo(cx + s * 20, my - 25, cx + s * 45, my - 5);
    g.quadraticCurveTo(cx + s * 20, my - 10, cx, my - 9);
    g.closePath(); g.fillStyle = BIGOTE; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  }
  // gestos, dentro de la cara
  if (cara === "enojado") for (const k of [0, 13, 26]) line([[cx + 66 + k, ey + 10], [cx + 72 + k, ey + 28]], 5.5, ROJO);
  const gota = (x: number, y: number) => { g.beginPath(); g.moveTo(x, y - 17); g.quadraticCurveTo(x - 14, y + 9, x, y + 10); g.quadraticCurveTo(x + 14, y + 9, x, y - 17); g.fillStyle = "#9fd4ef"; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); };
  if (cara === "asustado") { gota(cx - 86, ey - 6); gota(cx + 90, ey - 2); }
  if (cara === "nervioso") gota(cx + 87, ey - 8);
};
const cache = new Map<string, THREE.CanvasTexture>();
export const texSello = (cara: CaraSello, blink = false, R: RasgosCara = {}) => {
  const key = [cara, blink, R.bigote, R.ceja, R.chica].join("|"); let t = cache.get(key);
  if (!t) { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d")!; g.scale(2, 2); drawFace(g, cara, blink, R);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); }
  return t;
};

// ---------- ayudas ----------
type V = [number, number, number];
const INKM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const Tubo = new THREE.CylinderGeometry(1, 1, 1, 36, 1, true);
/** tramo de brazo o pierna: el contorno solo a los lados, sin rayas en las uniones */
const tramo = (g: THREE.Object3D, col: string, r: number, y0: number, y1: number) => {
  for (const [rr, mat] of [[r, M(col)], [r + 0.013, INKM]] as const) { const m = new THREE.Mesh(Tubo, mat); m.position.y = (y0 + y1) / 2; m.scale.set(rr, Math.abs(y0 - y1), rr); g.add(m); }
};
const ZS = 0.78;
const addGeo = (g: THREE.Object3D, geo: THREE.BufferGeometry, col: string, t = 0.014) => {
  const m = new THREE.Mesh(geo, M(col)); g.add(m);
  if (t) { const h = geo.clone(), p = h.attributes.position, n = h.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t); g.add(new THREE.Mesh(h, INKM)); }
  return m;
};
const torno = (pts: [number, number][], phi = 0, len = Math.PI * 2) => { const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64, phi, len); geo.scale(1, 1, ZS); geo.computeVertexNormals(); return geo; };
const aro = (g: THREE.Object3D, r: number, tube: number, col: string, p: V, zs = 1) => { const geo = new THREE.TorusGeometry(r, tube, 12, 48); geo.rotateX(Math.PI / 2); geo.scale(1, 1, zs); geo.computeVertexNormals(); const m = addGeo(g, geo, col, 0.009); const o = g.children[g.children.length - 1]; m.position.set(...p); o.position.set(...p); };

/** pañuelo rojo para un torso de hombre (medidas del granjero) */
export const panueloSello = (up: THREE.Object3D) => {
  // pañuelo rojo: aro en el cuello, triángulo adelante y nudo
  aro(up, 0.165, 0.032, ROJO, [0, 1.35, 0], 0.88);
  // triángulo del pañuelo, curvado para que abrace el pecho
  const pz = (x: number, v: number) => 0.183 + 0.05 * Math.min(1, v * 1.5) - 1.5 * x * x;
  const pp = (u: number, v: number, dz = 0) => { const x = u * 0.158 * Math.pow(1 - v, 0.85); return new THREE.Vector3(x, 1.335 - 0.205 * v, pz(x, v) + dz); };
  const pg = new THREE.PlaneGeometry(1, 1, 24, 24), pa = pg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const q = pp(pa.getX(i) * 2, 0.5 - pa.getY(i)); pa.setXYZ(i, q.x, q.y, q.z); }
  pg.computeVertexNormals(); up.add(new THREE.Mesh(pg, Object.assign(M(ROJO), { side: THREE.DoubleSide })));
  for (const u of [-1, 1]) up.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => pp(u, i / 16, 0.002))), 32, 0.008, 8), M(INK)));
  part(up, S, ROJO, [0, 1.327, 0.19], [0.04, 0.032, 0.03], [0, 0, 0], 0.016);
};

export type GranjeroOpts = { corta?: boolean; gorra?: string; cara?: CaraSello };
export const granjero3D = (o: GranjeroOpts = {}) => {
  const piel = "#f5c9a0", camisa = "#f3e6cf", chaleco = "#3f6fb5", pantalon = "#38363f", zapato = "#5a3b2a", gorra = o.gorra ?? "#3a3742";
  const hip = 0.78, th = 0.36, sh = 0.36, legR = 0.105, ua = 0.27, fa = 0.23, armR = 0.082;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const legs: THREE.Group[] = [], knees: THREE.Group[] = [], ankles: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * 0.13, hip, 0); body.add(L); legs.push(L);
    const K = new THREE.Group(); K.position.set(0, -th, 0); L.add(K); knees.push(K);
    const F = new THREE.Group(); F.position.set(0, -sh, 0); K.add(F); ankles.push(F);
    tramo(L, pantalon, legR, 0, -th);
    part(K, S, pantalon, [0, 0, 0], [legR * 0.995, legR * 0.995, legR * 0.995], [0, 0, 0], 0.03);
    tramo(K, pantalon, legR * 0.985, 0, -sh + 0.02);
    part(F, S, zapato, [s * 0.008, 0.002, 0.052], [0.115, 0.072, 0.165]);
    part(F, Cy, ROJO, [s * 0.008, -0.052, 0.052], [0.112, 0.034, 0.16], [0, 0, 0], 0.022);
  }
  const torso = new THREE.Group(); torso.position.set(0, hip, 0); body.add(torso);
  const up = new THREE.Group(); up.position.set(0, -hip, 0); torso.add(up);
  // pantalón arriba (cadera redondeada) y pretina
  const cadera = torno([[0, 0.668], [0.18, 0.672], [0.226, 0.7], [0.24, 0.76], [0.26, 0.87]]);
  addGeo(up, cadera, pantalon);
  { const n = cadera.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < n.count; i++) { v.set(n.getX(i), 0.12, n.getZ(i)); if (v.x * v.x + v.z * v.z < 1e-4) v.set(0, 0, 1); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
  // separación redondeada entre las piernas
  const U = new THREE.Shape(); U.moveTo(-0.034, 0.69); U.lineTo(0.034, 0.69); U.lineTo(0.034, 0.625); U.lineTo(0.026, 0.625); U.absarc(0, 0.625, 0.026, 0, Math.PI, false); U.lineTo(-0.034, 0.625);
  const um = new THREE.Mesh(new THREE.ShapeGeometry(U, 24), new THREE.MeshToonMaterial({ color: pantalon, side: THREE.DoubleSide })); up.add(um);
  // camisa crema
  addGeo(up, torno([[0.256, 0.86], [0.255, 0.96], [0.248, 1.1], [0.236, 1.2], [0.19, 1.32], [0.11, 1.39], [0, 1.41]]), camisa);
  aro(up, 0.262, 0.022, pantalon, [0, 0.87, 0], ZS);
  // chaleco azul abierto adelante (abertura que se ensancha un poco abajo)
  const pf: [number, number][] = [[0.285, 0.885], [0.28, 0.98], [0.272, 1.1], [0.258, 1.2], [0.212, 1.32], [0.13, 1.395]];
  const abre = 0.9;
  addGeo(up, torno(pf, abre / 2, Math.PI * 2 - abre), chaleco, 0).material = Object.assign(M(chaleco), { side: THREE.DoubleSide });
  const borde = (pts: THREE.Vector3[]) => up.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.01, 8), M(INK)));
  for (const s of [-1, 1]) borde(pf.map(([r, y]) => new THREE.Vector3(s * r * Math.sin(abre / 2), y, r * Math.cos(abre / 2) * ZS)));
  borde(Array.from({ length: 49 }, (_, i) => { const a = abre / 2 + (i / 48) * (Math.PI * 2 - abre); return new THREE.Vector3(0.286 * Math.sin(a), 0.885, 0.286 * Math.cos(a) * ZS); }));
  for (const [y, z] of [[1.09, 0.197], [1.0, 0.2], [0.93, 0.2]]) part(up, S, ROJO, [0, y, z], [0.022, 0.022, 0.014], [0, 0, 0], 0.016);
  panueloSello(up);
  // brazos gruesos con hombro redondo
  const arms: THREE.Group[] = [], elbows: THREE.Group[] = [], hands: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const A = new THREE.Group(); A.position.set(s * 0.292, 1.215, 0); A.rotation.z = s * 0.1; up.add(A); arms.push(A);
    part(A, S, camisa, [0, 0, 0], [0.093, 0.093, 0.093], [0, 0, 0], 0.03);
    tramo(A, camisa, armR, -0.01, -ua);
    part(A, S, camisa, [-s * 0.004, -0.012, 0], [0.091, 0.092, 0.091], [0, 0, 0], 0);
    const E = new THREE.Group(); E.position.set(0, -ua, 0); A.add(E); elbows.push(E);
    const ante = o.corta ? piel : camisa, r2 = o.corta ? armR * 0.9 : armR * 0.97;
    part(E, S, ante, [0, 0, 0], [r2, r2, r2], [0, 0, 0], 0.03);
    tramo(E, ante, r2, 0, -fa);
    if (o.corta) aro(E, armR * 0.98, 0.024, camisa, [0, 0.01, 0]);
    part(E, Cy, ROJO, [0, -fa + 0.01, 0], [armR * 1.1, 0.062, armR * 1.1], [0, 0, 0], 0.024);
    const H = new THREE.Group(); H.position.set(0, -fa - 0.082, 0); E.add(H); hands.push(H);
    part(H, S, piel, [0, 0, 0], [0.082, 0.087, 0.082], [0, 0, 0], 0.03);
  }
  // cabeza sin nariz
  const head = new THREE.Group(); head.position.set(0, 1.78, 0); up.add(head);
  const HS: V = [0.44, 0.42, 0.4];
  part(head, S, piel, [0, 0, 0], HS);
  for (const s of [-1, 1]) part(head, S, piel, [s * 0.425, -0.03, 0.01], [0.05, 0.085, 0.055], [0, 0, 0], 0.025);
  const face = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshBasicMaterial({ map: texSello(o.cara ?? "normal"), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.set(HS[0] * 1.003, HS[1] * 1.003, HS[2] * 1.003); face.userData.face = true; head.add(face);
  // gorra plana: copa, banda roja y visera de lado
  const C = new THREE.Group(); C.position.set(0, 0.265, -0.015); C.rotation.set(-0.09, 0, -0.035); head.add(C);
  const domo = new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2); domo.scale(0.43, 0.235, 0.4); domo.computeVertexNormals();
  addGeo(C, domo, gorra);
  const banda = new THREE.CylinderGeometry(1, 1.015, 1, 64); banda.scale(0.39, 0.075, 0.368);
  addGeo(C, banda, ROJO, 0.011);
  part(C, S, gorra, [0.43, -0.012, 0.09], [0.23, 0.034, 0.19], [0, 0.2, -0.06], 0.03);
  const held: (null)[] = [null, null];
  const mat = face.material as THREE.MeshBasicMaterial;
  g.userData = { th, sh, skirts: [], tails: [], legs, knees, ankles, torso, elbows, arms, hands, body, head, held, objs: {}, alto: 2.3,
    setCara: (c: CaraSello, blink = false) => { const t = texSello(c, blink); if (mat.map !== t) { mat.map = t; mat.needsUpdate = true; } } };
  return g;
};
