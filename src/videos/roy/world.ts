// Mundo de "Roy Sullivan". Basado en monalisa/world.ts.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { V, lam } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { Pen, bodyFront, bodySide, fxContact, Outfit, Expr } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx, SU } from "../bridge/cast";
import { ESCENAS } from "./scenes";
import { SOMBRA } from "../sello/sombra";
import { drawBear } from "../byron/bear";
import { encuadrar, encuadreDe, Encuadre } from "../zona/zona";
import { ROY, sombrero, fuego, humo, hueco, regadera, lata, rama, certificado } from "./pj";
import { FPS, SHOTS, ShotDef, camAt, V3, BOLTS, camionetaX, royRun4, royRun10, osoX, k01 } from "./story";

const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const LID = [0.5, 1, 1, 0.5];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const lidAt = (f: number, i: number) => {
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};
const q = (v: number, n = 60) => Math.round(v * n) / n;
const GRIS = new THREE.Color("#4a4e5c");
type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; mirror?: boolean; size: [number, number, number]; sc?: number };
type Extra = (g: CanvasRenderingContext2D) => void;

/** rayo en zigzag con ramitas, de `from` a `to` */
const rayo = (to: V3, from: V3 | undefined, seed: number) => {
  const G = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.2, 4.2), fog: false, toneMapped: false });
  const a = from ? V(...from) : V(to[0] - 3 + hh(seed, 1) * 6, to[1] + 26, to[2] - 3), b = V(...to);
  const seg = (p: THREE.Vector3, q2: THREE.Vector3, r: number) => {
    const d = q2.clone().sub(p), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.translate(0, d.length() / 2, 0);
    const m = new THREE.Mesh(g, mat); m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.layers.set(NOINK); m.frustumCulled = false; G.add(m);
  };
  const len = a.distanceTo(b), n = Math.max(10, Math.ceil(len / 1.1)), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, j = Math.min(1, (1 - u) * 5, u * 8) * 0.75; pts.push(a.clone().lerp(b, u).add(V((hh(seed, i) - 0.5) * 2 * j, 0, (hh(seed, i + 40) - 0.5) * j))); }
  const r0 = Math.min(0.06, Math.max(0.025, len * 0.0016));
  for (let i = 0; i < n; i++) seg(pts[i], pts[i + 1], r0);
  for (const i of [Math.floor(n * 0.3), Math.floor(n * 0.6)]) { let p = pts[i]; for (let k = 0; k < 3; k++) { const q2 = p.clone().add(V((hh(seed, i * 7 + k) - 0.3) * len * 0.12, -len * 0.08, 0)); seg(p, q2, r0 * 0.5); p = q2; } }
  G.visible = false; return G;
};
/** nube de tormenta (esferas grises) */
const nube = () => {
  const G = new THREE.Group(), m = lam("rNube", () => ({ color: "#6d7183" }));
  for (const [x, y, r] of [[0, 0, 1.0], [-1.1, -0.2, 0.75], [1.1, -0.15, 0.8], [-0.5, 0.45, 0.7], [0.6, 0.5, 0.75], [-1.8, -0.35, 0.5], [1.85, -0.3, 0.55]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); s.position.set(x, y, 0); s.scale.set(1, 0.85, 0.8); G.add(s);
  }
  G.visible = false; return G;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private scenes: THREE.Group[] = [];
  private bolts: THREE.Group[] = [];
  private nube = nube();
  private cana: THREE.Mesh; private hilo: THREE.Mesh;
  foco: THREE.Vector3 | null = null;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
        sunD: { value: new THREE.Vector3(1, 0.5, 0) }, glowC: { value: new THREE.Color(1, 0.85, 0.6) }, glowK: { value: 0.35 } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: PROF_ON ? CIELO_FRAG : `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60, w = 130 + (i % 4) * 30;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    ESCENAS.forEach((make, i) => { const g = new THREE.Group(); g.visible = false; make(g); this.scenes[i] = g; R.add(g); });
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK)) { o.castShadow = false; o.receiveShadow = true; } });
    BOLTS.forEach((b, i) => { const g = rayo(b.to, b.from, i + 3); this.bolts.push(g); R.add(g); });
    R.add(this.nube);
    const palo = (r: number, c: string) => { const g = new THREE.CylinderGeometry(r, r, 1, 6); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c })); m.layers.set(NOINK); m.visible = false; R.add(m); return m; };
    this.cana = palo(0.016, "#5a3b2a"); this.hilo = palo(0.004, "#e8e8e8");
  }

  private encCache = new Map<number, Encuadre | undefined>();
  private enc(id: number): Encuadre | undefined {
    if (this.encCache.has(id)) return this.encCache.get(id);
    const s = SHOTS[id - 1], fm = Math.round((s.a + s.b) / 2), tx = camionetaX(id, fm) + 1.2;
    const BOX: Record<number, [number, number, number, number]> = { 2: [0, 1.95, -2, -2], 3: [0, 1.95, -3.6, -3.6], 4: [0.6, 1.95, -8.6, -8.6], 5: [tx, 1.95, -3, -2.1],
      6: [-0.35, 1.95, -2.2, -2.2], 7: [0, 1.95, -2.4, -2.4], 8: [tx, 1.95, -3, -1.5], 9: [1.2, 1.9, -1.5, -1.5], 10: [0, 1.95, -2.6, -2.6], 11: [-0.6, 1.95, -1.9, -1.9],
      12: [-0.45, 1.95, -1.9, -1.9], 13: [0, 1.95, -2, -2], 14: [0, 1.95, -2.2, -2.2], 15: [0, 1.95, -3, -3] };
    let e: Encuadre | undefined;
    const bx = BOX[id];
    if (bx) {
      const c = camAt(id, fm), k = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.1, 100);
      k.position.set(...c.pos); k.lookAt(...c.look); k.updateMatrixWorld(); k.updateProjectionMatrix();
      const py = (y: number, z: number) => (1 - V(bx[0], y, z).project(k).y) * 960;
      e = encuadreDe(py(bx[1], bx[2]), py(0, bx[3]));
    }
    this.encCache.set(id, e); return e;
  }
  private shotSun(id: number, s: ShotDef) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.light === "golden" ? 160 : 150), el = THREE.MathUtils.degToRad(s.light === "golden" ? 18 : 48);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private cast(id: number, f: number, camPos: THREE.Vector3) {
    const t = f / FPS, places: Place[] = [], blobs: V3[] = [];
    const tq = q(t, 10);
    type Op = { expr: Expr; facing?: -1 | 0 | 1; mode?: "stand" | "stroll"; phase?: number; wave?: number; i: number; extra?: [string, Extra]; y?: number; hat?: boolean };
    const P = (name: string, o: Outfit, x: number, z: number, opts: Op) => {
      const y = opts.y ?? 0, d = camPos.distanceTo(V(x, y + 1.2, z)), size = tier(d);
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: lidAt(f, opts.i), light: -2.3, seed: opts.i + 3, ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}) };
      places.push({ key: `${name}|${size[0]}|${opts.hat ? "H" : ""}|${opts.extra?.[0] ?? ""}|${JSON.stringify(oo)}`, draw: (p) => { bodyFront(p, o, oo as never); SOMBRA(p.g); if (opts.hat) sombrero(p.g); opts.extra?.[1](p.g); }, x, y, z, size });
      blobs.push([x, y, z]);
    };
    const S = (name: string, o: Outfit, x: number, z: number, dir: 1 | -1, i: number, expr: Expr, walk?: number, hat = true, extra?: [string, Extra], noBlob = false) => {
      const d = camPos.distanceTo(V(x, 1.2, z)), size = tier(d), oo = { expr, mode: walk === undefined ? "stand" : "march", phase: q(walk ?? 0), blink: lidAt(f, i), seed: i + 3, stride: 0.7, stomp: 0.5 };
      places.push({ key: `${name}|side|${size[0]}|${hat ? "H" : ""}|${extra?.[0] ?? ""}|${JSON.stringify(oo)}`, draw: (p) => { const cab = name === "royCab"; if (cab) { p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 600, 700); p.g.clip(); } bodySide(p, o, oo as never); SOMBRA(p.g); if (hat) sombrero(p.g, 22); extra?.[1](p.g); if (cab) p.g.restore(); }, x, y: 0, z, mirror: dir < 0, size });
      if (!noBlob) blobs.push([x, 0, z]);
    };
    const H = (x: number, y: number, n = 4, e = 1): [string, Extra] => [`humo${x}${y}${tq}`, (g) => humo(g, t, x, y, n, e)];
    const both = (...xs: [string, Extra][]): [string, Extra] => [xs.map((x) => x[0]).join("+"), (g) => xs.forEach((x) => x[1](g))];
    const F = (dx = 0): [string, Extra] => [`fuego${dx}${tq}`, (g) => fuego(g, t, dx)];
    if (id === 2) P("roy", ROY, 0, -2, { expr: "feliz", hat: true, i: 1, wave: f > 195 ? 0.5 + 0.35 * Math.sin(t * 9) : undefined });
    if (id === 3) { const z = -6.2 + 2.6 * k01(f, 237, 320); P("roy", ROY, 0, z, { expr: "feliz", hat: true, i: 1, mode: f < 320 ? "stroll" : "stand", phase: t, wave: f > 322 ? 0.5 + 0.35 * Math.sin(t * 9) : undefined }); }
    if (id === 4) {
      if (f < 402) { const [x, , z] = royRun4(f); P("roy", ROY, x, z, { expr: "scared", hat: true, i: 1, mode: f < 400 ? "stroll" : "stand", phase: t * 1.8 }); }
      else P("roy", ROY, 0.6, -8.6, { expr: f < 450 ? "dazed" : "shock", hat: true, i: 1, extra: both(["hueco", hueco], H(372, 930, 4, 0.8)) });
    }
    if (id === 5 || (id === 8 && f < 902)) {
      const tx = camionetaX(id, f);
      const golpe = id === 5 && f >= 586;
      S("royCab", ROY, tx + 1.2, -3.0, 1, 1, golpe ? "dazed" : id === 8 ? "preocupado" : "feliz", undefined, !golpe, golpe ? H(322, 175) : undefined, true);
    }
    if (id === 6) P("roy", ROY, -0.35, -2.2, { expr: f < 700 ? "feliz" : "dazed", facing: 1, hat: true, i: 1, extra: f < 700 ? ["regadera", regadera] : both(["regadera", regadera], H(420, 470)) });
    if (id === 7) P("roy", ROY, 0, -2.45, f < 760 ? { expr: "neutral", i: 1 } : { expr: "scared", i: 1, wave: 0.6 + 0.3 * Math.sin(t * 11), extra: F() });
    if (id === 8 && f >= 902) P("roy", ROY, 1.2, -1.5, f < 968 ? { expr: "scared", hat: true, i: 1 } : { expr: "dazed", i: 1, extra: H(300, 175) });
    if (id === 9) P("roy", ROY, 1.2, -1.5, { expr: "relief", i: 1, wave: 0.9, extra: both([`lata${tq}`, (g) => lata(g, t)], H(260, 175, 3, 0.7)) });
    if (id === 10) {
      if (f < 1126) { const [x, , z] = royRun10(f); P("roy", ROY, x, z, { expr: "scared", hat: true, i: 1, mode: "stroll", phase: t * 1.8 }); }
      else P("roy", ROY, 0, -2.6, { expr: "dazed", i: 1, extra: both(F(), H(300, 120)) });
    }
    if (id === 11) S("roy", ROY, -0.6, -1.9, 1, 1, f < 1272 ? "feliz" : "dazed", undefined, f < 1272, f < 1272 ? undefined : F(22));
    if (id === 12) {
      const ataca = f >= 1350;
      P("roy", ROY, -0.45, -1.9, { expr: ataca ? "angry" : "shock", facing: -1, i: 1, wave: ataca ? 0.9 + 0.08 * Math.sin(t * 10) : undefined, extra: ataca ? both(["rama", rama], H(280, 160, 3)) : H(280, 160, 3) });
      const huye = f >= 1420, x = osoX(f), anda = f < 1385 || f > 1425;
      const ob = { walk: anda ? q((t * 1.3) % 1, 20) : 0, mood: huye ? "calm" as const : "sly" as const, collar: false, blink: lidAt(f, 5) };
      const d = camPos.distanceTo(V(x, 0.6, -2.7)), size = tier(d);
      places.push({ key: `oso|${size[0]}|${JSON.stringify(ob)}`, draw: (p) => drawBear(p, ob), x, y: 0, z: -2.7, mirror: huye, size, sc: 1.35 });
      blobs.push([x, 0, -2.7]);
    }
    if (id === 13) P("roy", ROY, 0, -2, { expr: "feliz", hat: true, i: 1, extra: ["cert", certificado] });
    if (id === 14) P("roy", ROY, 0, -2.2, { expr: "preocupado", hat: true, i: 1 });
    if (id === 15) S("roy", ROY, -1.0 + 1.9 * k01(f, 1691, 1754), -3, 1, 1, "feliz", t);
    return { places, blobs };
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L: LightPreset = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    encuadrar(cam, this.enc(id)); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const interior = s.scene === 4;
    this.scenes.forEach((g, i) => { g.visible = i === s.scene; });
    const truck = this.scenes[2].getObjectByName("camioneta");
    if (truck) truck.position.set(camionetaX(id, f), 0, -3);
    const agua = this.scenes[5].getObjectByName("agua") as THREE.Mesh | undefined;
    if (agua) { const mp = (agua.material as THREE.MeshLambertMaterial).map; if (mp) mp.offset.set(0, -t * 0.08); }
    // rayos
    BOLTS.forEach((b, i) => { const k = f - b.f; this.bolts[i].visible = f >= s.a && f < s.b && b.f >= s.a && b.f < s.b && k >= 0 && k < 6 && k !== 2; });
    // nube que lo persigue
    const N: Record<number, [number, number, number, number] | undefined> = {
      1: [5, 17, -26, 3.2], 8: [camionetaX(8, Math.min(f, 968)) + 1.2, 6.2, -3, 1.1], 9: [1.2, 6.5, -3, 1.1], 10: [0, 5.2, royRun10(f)[2] - 0.8, 1], 14: [0, 4.4, -2.8, 1],
      15: [-1.0 + 1.9 * k01(f - 8, 1691, 1754), 3.0, -3.2, 0.42] };
    const nb = N[id];
    this.nube.visible = !!nb; if (nb) { this.nube.position.set(nb[0] + 0.15 * Math.sin(t * 1.3), nb[1] + 0.08 * Math.sin(t * 2.1), nb[2]); this.nube.scale.setScalar(nb[3]); }
    // caña de pescar (toma 11)
    this.cana.visible = this.hilo.visible = id === 11;
    if (id === 11) {
      const px = -0.6, pz = -1.9, yaw = Math.atan2(cam.position.x - px, cam.position.z - pz), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const hand = V(px + rx * (338 - 300) * SU, (975 - 662) * SU, pz + rz * (338 - 300) * SU), tip = V(hand.x + 1.7, hand.y + 1.15, hand.z - 0.5), agua2 = V(tip.x + 0.25, -0.1, tip.z - 0.2);
      const put = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      put(this.cana, hand, tip); put(this.hilo, tip, agua2);
    }
    const K = LOOK[s.light], sunDir = this.shotSun(id, s);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (interior ? 1.8 : 1.15) * (s.storm ? 0.85 : 1);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (s.storm ? 0.55 : 1);
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => { untone(h, su["c" + i].value); if (s.storm) (su["c" + i].value as THREE.Color).lerp(GRIS, 0.8); });
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    if (PROF_ON) { nieblaProf(this.fog, s.light, untone, interior, s.scene === 3 ? 1 : 3); su.sunD.value.copy(sunDir); su.glowK.value = s.storm ? 0.05 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    if (s.storm) this.fog.color.lerp(GRIS, 0.5);
    scene.fog = this.fog; scene.background = null;
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      const mm = m.material as THREE.MeshBasicMaterial; mm.map = this.cloudMaps[s.light === "golden" ? "golden" : "day"][i % 4];
      mm.color.setScalar(s.storm ? 0.42 : 1.1); m.visible = !interior;
    }
    const { places, blobs } = this.cast(id, f, cam.position);
    const pr = places.find((p) => p.key.startsWith("roy"));
    this.foco = pr ? V(pr.x, pr.y + 1.45, pr.z) : null;
    places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = p.size;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      const sc2 = p.sc ?? 1; a.mesh.scale.set((p.mirror ? -1 : 1) * sc2, sc2, sc2);
      a.mesh.castShadow = PROF_ON || L.actorShadow;
    });
    for (let i = places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    const cc = s.light === "golden" ? "#8a7f9c" : "#7b7f9c";
    const fxl = blobs.map(([x, y, z]) => ({ key: `blob|contact|${cc}`, x, y: y + 0.022, z }));
    fxl.forEach((p, i) => {
      const e2 = this.fx(i);
      e2.r = this.pool.req(p.key, 128, 128, 1, (pp) => fxContact(pp, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.55, 0.42, 1);
    });
    for (let i = fxl.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of this.actors) if (a.mesh.visible) a.bind();
    for (const e2 of this.fxs) if (e2.mesh.visible) e2.bind();
    void ctex;
    return focus;
  }
}
