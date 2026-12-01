// Fase 4 de personajes 3D de verdad: el oso de Byron en 3D (figuras simples + cara dibujada en canvas).
// Mira hacia +z (como Byron). Mismas unidades que Byron: en el mundo se escala a 0,8.
import * as THREE from "three";
import { M, S, Cy, Bx, part, INK } from "./byron3d";

export type CaraOso = "contenta" | "picara";
export type Oso3DOpts = { cara?: CaraOso; birrete?: boolean };

// ---------- caras (textura equirrectangular: centro de la cara en x = 1/4, y = 1/2) ----------
const cache = new Map<string, THREE.CanvasTexture>();
const tex = (key: string, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
    const g = c.getContext("2d")!; g.scale(2, 2); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = INK; draw(g);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t);
  }
  return t;
};
const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, w = 0, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } g.fillStyle = INK;
};
const curve = (g: CanvasRenderingContext2D, a: number[], c: number[], b: number[], w = 6) => { g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); };

/** ojos, cejas y mejillas (van sobre la esfera de la cabeza) */
const drawOjos = (g: CanvasRenderingContext2D, cara: CaraOso, blink: boolean) => {
  const cx = 256, ey = 196, dx = 60;
  if (cara === "contenta") for (const s of [-1, 1]) ell(g, cx + s * 92, ey + 40, 24, 13, "rgba(232,120,110,0.55)");
  for (const s of [-1, 1]) {
    const x = cx + s * dx;
    if (blink) { curve(g, [x - 17, ey + 2], [x, ey + 12], [x + 17, ey + 2], 7); continue; }
    if (cara === "contenta") {
      ell(g, x, ey, 15, 19, INK); ell(g, x - 5, ey - 7, 5.5, 6.5, "#ffffff");
      curve(g, [x - 18, ey - 36], [x, ey - 46], [x + 18, ey - 38], 7); // cejas alegres, arriba
    } else {
      // pícara: párpado a media asta, ojos mirando de lado, una ceja arriba y otra abajo
      g.save(); g.beginPath(); g.rect(x - 30, ey - 6, 60, 40); g.clip();
      ell(g, x + 6, ey + 4, 14, 14, INK); ell(g, x + 1, ey + 1, 4.5, 4.5, "#ffffff"); g.restore(); g.fillStyle = INK;
      g.lineWidth = 7; g.beginPath(); g.moveTo(x - 18, ey - 6); g.lineTo(x + 20, ey - 8); g.stroke();
      if (s < 0) curve(g, [x - 20, ey - 30], [x, ey - 34], [x + 18, ey - 26], 7);
      else curve(g, [x - 18, ey - 40], [x, ey - 54], [x + 20, ey - 44], 7);
    }
  }
};
/** boca (va sobre la esfera del hocico; la nariz es una bolita 3D) */
const drawBoca = (g: CanvasRenderingContext2D, cara: CaraOso) => {
  const cx = 256, y0 = 270;
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y0 + 26); g.stroke();
  if (cara === "contenta") {
    g.beginPath(); g.moveTo(cx - 62, y0 + 26); g.quadraticCurveTo(cx, y0 + 120, cx + 62, y0 + 26); g.closePath();
    g.fillStyle = "#7a2630"; g.fill(); g.lineWidth = 6; g.stroke();
    g.save(); g.clip(); ell(g, cx, y0 + 82, 30, 18, "#e07a7a"); g.restore();
    g.beginPath(); g.moveTo(cx - 62, y0 + 26); g.quadraticCurveTo(cx, y0 + 120, cx + 62, y0 + 26); g.closePath(); g.lineWidth = 6; g.stroke();
  } else {
    curve(g, [cx - 44, y0 + 40], [cx - 6, y0 + 56], [cx + 4, y0 + 34], 6); // sonrisita de lado
    curve(g, [cx + 4, y0 + 34], [cx + 40, y0 + 46], [cx + 58, y0 + 14], 6);
    curve(g, [cx + 50, y0 + 8], [cx + 60, y0 + 14], [cx + 64, y0 + 24], 5);
  }
};

// ---------- cadena corta 3D entre dos puntos (eslabones que cuelgan) ----------
const LINK = new THREE.TorusGeometry(0.026, 0.0075, 6, 14), LINK_M = M("#7a7a86");
export const cadena3D = (largo = 1.0) => {
  const g = new THREE.Group(), n = Math.round(largo / 0.042);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(LINK, LINK_M); m.scale.set(1, 1.35, 1); g.add(m); }
  g.userData.largo = largo;
  return g;
};
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
/** a = mano, b = argolla del collar (en coordenadas del mundo; la cadena debe colgar del root sin escala). mece = balanceo lateral */
export const tenderCadena = (c: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, mece = 0) => {
  const L = c.userData.largo as number, d = a.distanceTo(b);
  const sag = Math.sqrt(Math.max(0.0004, (3 * Math.max(d, 0.05) * Math.max(0, L - d)) / 8));
  const side = _t.subVectors(b, a).cross(Y).normalize();
  const n = c.children.length;
  const at = (k: number, out: THREE.Vector3) => { out.lerpVectors(a, b, k); const s = 4 * k * (1 - k); out.y -= sag * s; out.addScaledVector(side, mece * sag * s); return out; };
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, m = c.children[i];
    at(k, _p); m.position.copy(_p);
    at(Math.min(1, k + 0.01), _b); at(Math.max(0, k - 0.01), _a);
    const dir = _b.sub(_a).normalize();
    _q.setFromUnitVectors(Y, dir); _q2.setFromAxisAngle(Y, i % 2 ? Math.PI / 2 : 0);
    m.quaternion.copy(_q).multiply(_q2);
  }
};

// ---------- el oso ----------
export const oso3D = (o: Oso3DOpts = {}) => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = "#8a5a36", furD = "#734a2c", muzzle = "#d7b48a", inner = "#c79a72";
  // patas: cada una cuelga de su hombro o cadera; muslo, rodilla y pata
  const hipY = 0.62, U = 0.29, Lw = 0.28, legs: THREE.Group[] = [], knees: THREE.Group[] = [], paws: THREE.Group[] = [];
  // orden: 0 trasera izq, 1 delantera izq, 2 trasera der, 3 delantera der
  for (const [x, z, col] of [[0.2, -0.36, furD], [0.21, 0.36, furD], [-0.2, -0.36, fur], [-0.21, 0.36, fur]] as [number, number, string][]) {
    const L = new THREE.Group(); L.position.set(x, hipY, z); body.add(L); legs.push(L);
    const back = z < 0;
    part(L, S, col, [0, -0.04, 0], back ? [0.16, 0.2, 0.2] : [0.14, 0.16, 0.15], [0, 0, 0], 0);
    part(L, Cy, col, [0, -U / 2, 0], [0.135, U, 0.135]);
    const K = new THREE.Group(); K.position.set(0, -U, 0); L.add(K); knees.push(K);
    part(K, S, col, [0, 0, 0], [0.132, 0.132, 0.132], [0, 0, 0], 0);
    part(K, Cy, col, [0, -Lw / 2, 0], [0.12, Lw, 0.12]);
    const P = new THREE.Group(); P.position.set(0, -Lw, 0); K.add(P); paws.push(P);
    part(P, S, col, [0, 0.025, 0.04], [0.135, 0.075, 0.17]);
    for (const dx of [-0.06, 0, 0.06]) part(P, S, "#f1e6d0", [dx, 0.02, 0.2], [0.018, 0.014, 0.022], [0, 0, 0], 0);
  }
  // tronco: barriga ovalada, joroba en los hombros, colita
  const trunk = new THREE.Group(); trunk.position.set(0, 0.72, 0); body.add(trunk);
  part(trunk, S, fur, [0, 0, -0.04], [0.37, 0.36, 0.62]);
  part(trunk, S, fur, [0, 0.16, 0.24], [0.31, 0.24, 0.3], [0, 0, 0], 0);
  part(trunk, S, muzzle, [0, -0.14, 0.08], [0.25, 0.2, 0.42], [0, 0, 0], 0);
  part(trunk, S, fur, [0, 0.14, -0.64], [0.07, 0.07, 0.06]);
  // cuello y collar rojo con argolla dorada (de ahí sale la cadena)
  const neck = new THREE.Group(); neck.position.set(0, 0.84, 0.52); body.add(neck);
  part(neck, Cy, fur, [0, 0.03, 0.07], [0.21, 0.26, 0.21], [1.0, 0, 0], 0);
  const collar = new THREE.Group(); collar.position.set(0, 0.02, 0.09); collar.rotation.x = -0.58; neck.add(collar);
  part(collar, new THREE.TorusGeometry(0.215, 0.036, 10, 40), "#9b2f2f", [0, 0, 0], [1, 1, 1.6], [0, 0, 0], 0.02);
  const ring = new THREE.Group(); ring.position.set(0, -0.25, 0.02); collar.add(ring);
  part(ring, new THREE.TorusGeometry(0.04, 0.011, 8, 18), "#e8c45a", [0, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0], 0);
  part(collar, S, "#e8c45a", [0, -0.235, 0.05], [0.03, 0.03, 0.02], [0, 0, 0], 0.012);
  // cabeza: grande y redonda, orejas, hocico claro con nariz
  const head = new THREE.Group(); head.position.set(0, 0.95, 0.78); body.add(head);
  const HS: [number, number, number] = [0.34, 0.32, 0.31];
  part(head, S, fur, [0, 0, 0], HS);
  for (const s of [-1, 1]) {
    part(head, S, fur, [s * 0.22, 0.22, -0.04], [0.095, 0.095, 0.06]);
    part(head, S, inner, [s * 0.22, 0.22, 0.012], [0.055, 0.055, 0.02], [0, 0, 0], 0);
  }
  const face = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.set(HS[0] * 1.004, HS[1] * 1.004, HS[2] * 1.004); face.userData.face = true; head.add(face);
  const snout = new THREE.Group(); snout.position.set(0, -0.1, 0.2); head.add(snout);
  const MZ: [number, number, number] = [0.17, 0.13, 0.16];
  part(snout, S, muzzle, [0, 0, 0], MZ, [0, 0, 0], 0.025);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  mouth.scale.set(MZ[0] * 1.006, MZ[1] * 1.006, MZ[2] * 1.006); mouth.userData.face = true; snout.add(mouth);
  part(snout, S, "#2a1d18", [0, 0.075, 0.13], [0.065, 0.045, 0.045], [0.3, 0, 0], 0.015);
  part(snout, S, "#ffffff", [-0.02, 0.095, 0.16], [0.015, 0.01, 0.01], [0, 0, 0], 0);
  // birrete (opcional)
  const birrete = new THREE.Group(); birrete.position.set(0, 0.2, -0.02); birrete.rotation.set(-0.16, 0, 0.08); head.add(birrete);
  { const col = "#1d1b22";
    part(birrete, new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0, 0], [0.22, 0.15, 0.22]);
    part(birrete, Bx, col, [0, 0.14, 0], [0.4, 0.025, 0.4]);
    part(birrete, S, "#2a2732", [0, 0.158, 0], [0.025, 0.015, 0.025], [0, 0, 0], 0.01);
    part(birrete, Bx, "#2a2732", [0.1, 0.156, 0.1], [0.006, 0.006, 0.28], [0, Math.PI / 4, 0], 0);
    part(birrete, Cy, "#2a2732", [0.195, 0.1, 0.195], [0.005, 0.11, 0.005], [0, 0, 0], 0);
    part(birrete, new THREE.ConeGeometry(1, 1, 12), "#e8c45a", [0.195, 0.03, 0.195], [0.025, 0.06, 0.025], [0, 0, 0], 0.01); }
  birrete.visible = !!o.birrete;

  const fm = face.material as THREE.MeshBasicMaterial, mm = mouth.material as THREE.MeshBasicMaterial;
  const setCara = (c: CaraOso, blink = false) => {
    const t1 = tex(`oso|ojos|${c}|${blink ? 1 : 0}`, (gg) => drawOjos(gg, c, blink)), t2 = tex(`oso|boca|${c}`, (gg) => drawBoca(gg, c));
    if (fm.map !== t1) { fm.map = t1; fm.needsUpdate = true; }
    if (mm.map !== t2) { mm.map = t2; mm.needsUpdate = true; }
  };
  setCara(o.cara ?? "contenta");
  g.userData = { legs, knees, paws, body, trunk, neck, head, ring, birrete, setCara, setBirrete: (on: boolean) => { birrete.visible = on; } };
  return g;
};

/** pose del oso: t en segundos; walk 0 = parado (respira), 1 = caminando; look = giro de la cabeza (+ hacia su izquierda); nod = cabecea (+ baja) */
export const poseOso3D = (g: THREE.Group, t: number, walk = 0, look = 0, nod = 0) => {
  const u = g.userData as { legs: THREE.Group[]; knees: THREE.Group[]; paws: THREE.Group[]; body: THREE.Group; trunk: THREE.Group; neck: THREE.Group; head: THREE.Group };
  const w = walk, ph = t * Math.PI * 2 * 1.2 + 0.25 * Math.sin(t * 1.1);
  // paso de oso: trasera izq, delantera izq, trasera der, delantera der (cada una 1/4 de vuelta después)
  const OFF = [0, 0.25, 0.5, 0.75], U = 0.29, Lw = 0.28;
  let reach = 0;
  for (let i = 0; i < 4; i++) {
    const p = ph - OFF[i] * Math.PI * 2;
    const th = 0.42 * Math.sin(p) * w;                                   // + = adelante
    const kn = w * (0.05 + 1.0 * Math.max(0, Math.cos(p - 0.3)) ** 2);  // dobla al pasar la pata adelante
    u.legs[i].rotation.x = -th; u.knees[i].rotation.x = kn; u.paws[i].rotation.x = th - kn;
    reach = Math.max(reach, U * Math.cos(th) + Lw * Math.cos(th - kn));
  }
  const breathe = (1 - w) * 0.008 * Math.sin(t * 2.0);
  u.body.position.y = reach - (U + Lw) + breathe;
  // el cuerpo se mece de lado a lado y los hombros suben y bajan
  u.body.rotation.z = w * 0.045 * Math.sin(ph - 0.4);
  u.body.rotation.x = w * 0.02 * Math.sin(ph * 2);
  u.trunk.scale.set(1 + breathe * 0.8, 1 + breathe, 1);
  u.trunk.rotation.y = -w * 0.05 * Math.sin(ph);
  // cabeza: mira, cabecea con cada pisada y se mece al revés que el cuerpo
  u.head.rotation.y = look + w * 0.06 * Math.sin(ph + 0.5);
  u.head.rotation.x = nod + w * 0.05 * Math.sin(ph * 2 - 0.8);
  u.head.rotation.z = -w * 0.04 * Math.sin(ph - 0.4) + (1 - w) * 0.03 * Math.sin(t * 1.4);
  u.neck.rotation.y = look * 0.3;
};
