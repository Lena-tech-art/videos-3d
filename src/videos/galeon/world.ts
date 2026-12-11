// Mundo de "El galeón San José". Basado en florero/world.ts.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { V, lam } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { Pen, bodyFront, bodySide, fxContact, Outfit, Expr } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx, SU } from "../bridge/cast";
import { ESCENAS, animar } from "./scenes";
import { SOMBRA } from "../sello/sombra";
import { encuadrar, encuadreDe, Encuadre } from "../zona/zona";
import { TURISTA, MARINEROS, BUZO1, BUZO2, ARMADA1, ARMADA2, ESPANOL, COLOMBIANA } from "./pj";
import { cofre3D } from "./scenes";
import { FPS, SHOTS, ShotDef, camAt, V3, k01, CUTS, EXPLOTA, robotAt } from "./story";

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
/** encuadre: [x, alto de la cabeza, z de la cabeza, z de los pies más cercanos] */
const BOXES: Record<number, number[]> = {
  1: [0.1, 1.95, -2.9, -2.9, 0.12], 9: [0.1, 1.95, -2.9, -2.9, 0.12], 2: [-0.35, 2.0, -3.15, -3.15], 4: [0, 2.05, -3.3, -3.3, 0.1],
  5: [-0.45, 2.15, -3.2, -3.2, 0.25], 7: [-0.45, 2.1, -4.15, -4.15], 8: [7.72, 2.4, -4.1, -4.1, 0.5],
};
type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; mirror?: boolean; size: [number, number, number]; sc?: number };
type Extra = (g: CanvasRenderingContext2D) => void;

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
  foco: THREE.Vector3 | null = null;
  private moneda: THREE.Mesh; private splash: THREE.Mesh; private cofreMuelle: THREE.Group;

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
    // moneda de oro que cruza la pantalla en el primer segundo, y su salpicadura
    this.moneda = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 28), new THREE.MeshLambertMaterial({ color: "#f2c33a", emissive: "#7a5408" }));
    R.add(this.moneda);
    this.splash = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.4, 1.5), transparent: true, fog: false }));
    this.splash.rotation.x = -Math.PI / 2; this.splash.layers.set(NOINK); R.add(this.splash);
    // cofre que se pelean en el muelle
    this.cofreMuelle = cofre3D(0.8); this.scenes[0].add(this.cofreMuelle);
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK)) { o.castShadow = false; o.receiveShadow = true; } });
  }

  private encCache = new Map<number, Encuadre | undefined>();
  private enc(id: number): Encuadre | undefined {
    if (this.encCache.has(id)) return this.encCache.get(id);
    const s = SHOTS[id - 1], fm = Math.round((s.a + s.b) / 2);
    const BOX = BOXES;
    let e: Encuadre | undefined;
    const bx = BOX[id];
    if (bx) {
      const c = camAt(id, fm), k = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.1, 100);
      k.position.set(...c.pos); k.lookAt(...c.look); k.updateMatrixWorld(); k.updateProjectionMatrix();
      const py = (y: number, z: number) => (1 - V(bx[0], y, z).project(k).y) * 960;
      e = encuadreDe(py(bx[1], bx[2]), py(bx[4] ?? 0, bx[3]));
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
    type Op = { tilt?: number; prop?: string; expr: Expr; facing?: -1 | 0 | 1; mode?: "stand" | "stroll"; phase?: number; wave?: number; i: number; extra?: [string, Extra]; y?: number; hat?: boolean };
    const P = (name: string, o: Outfit, x: number, z: number, opts: Op) => {
      const y = opts.y ?? 0, d = camPos.distanceTo(V(x, y + 1.2, z)), size = tier(d);
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: lidAt(f, opts.i), light: -2.3, seed: opts.i + 3, ...(opts.prop ? { prop: opts.prop } : {}), ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}), ...(opts.tilt ? { tilt: q(opts.tilt, 50) } : {}) };
      places.push({ key: `${name}|${size[0]}|${opts.hat ? "H" : ""}|${opts.extra?.[0] ?? ""}|${JSON.stringify(oo)}`, draw: (p) => { bodyFront(p, o, oo as never); SOMBRA(p.g); opts.extra?.[1](p.g); }, x, y, z, size });
      blobs.push([x, y, z]);
    };
    const W = (k: number) => 0.55 + 0.35 * Math.sin(t * k);
    const S2 = (name: string, o: Outfit, x: number, z: number, dir: 1 | -1, i: number, expr: Expr) => {
      const d = camPos.distanceTo(V(x, 1.2, z)), size = tier(d), oo = { expr, mode: "march", phase: q(t), blink: lidAt(f, i), seed: i + 3, stride: 0.7, stomp: 0.5 };
      places.push({ key: `${name}|side|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => { bodySide(p, o, oo as never); SOMBRA(p.g); }, x, y: 0, z, mirror: dir < 0, size });
      blobs.push([x, 0, z]);
    };
    const wv = (k: number, sp = 7) => 0.55 + 0.35 * Math.sin(t * sp + k);
    if (id === 1 || id === 9) {
      const susto = id === 1 && f < 40;
      P("turista", TURISTA, 0.1, -2.9, { y: 0.12, expr: susto ? "shock" : id === 9 ? "serio" : "feliz", i: 1, wave: !susto ? wv(0, 6) : undefined });
    }
    if (id === 2) {
      const ataque = f > SHOTS[1].a + (SHOTS[1].b - SHOTS[1].a) * 0.55;
      P("marinero", MARINEROS[0], -0.35, -3.15, { expr: ataque ? "scared" : "feliz", facing: ataque ? -1 : 1, i: 2, wave: ataque ? 0.95 : undefined });
      P("marinero2", MARINEROS[1], 1.6, -7.2, { expr: ataque ? "shock" : "feliz", facing: -1, i: 3, wave: ataque ? wv(1, 9) : undefined });
    }
    if (id === 4) {
      P("m0", MARINEROS[0], -0.4, -4.4, { y: 0.1, expr: "scared", facing: 1, i: 2, wave: wv(0, 8) });
      P("m1", MARINEROS[1], 0.45, -5.3, { y: 0.1, expr: "preocupado", facing: -1, i: 3 });
      P("m2", MARINEROS[2], 0.0, -3.3, { y: 0.1, expr: "triste", i: 4 });
    }
    if (id === 5) {
      const s5 = SHOTS[4], rasca = f > s5.a + 40;
      P("buzo1", BUZO1, -0.45, -3.2, { y: 0.25 + 0.06 * Math.sin(t * 2), expr: rasca ? "preocupado" : "serio", facing: 1, i: 5, prop: rasca ? undefined : "linterna", wave: rasca ? 0.98 : undefined });
      P("buzo2", BUZO2, 0.6, -4.4, { y: 0.35 + 0.06 * Math.sin(t * 2 + 1), expr: rasca ? "triste" : "serio", facing: -1, i: 6, prop: "linterna" });
    }
    if (id === 7) {
      const salta = (k: number) => 0.18 * Math.abs(Math.sin(t * 6 + k));
      P("arm1", ARMADA1, -0.45, -4.15, { y: salta(0), expr: "laugh", facing: 1, i: 5, wave: wv(0, 9) });
      P("arm2", ARMADA2, 0.6, -4.6, { y: salta(1.3), expr: "feliz", facing: -1, i: 6, wave: wv(2, 9) });
    }
    if (id === 8) {
      const jala = Math.sin(t * 6);
      P("espanol", ESPANOL, 7.68 + 0.05 * jala, -4.1, { y: 0.5, expr: "angry", facing: 1, i: 7, tilt: -0.06 + 0.05 * jala });
      P("colombiana", COLOMBIANA, 8.32 + 0.05 * jala, -4.1, { y: 0.5, expr: "angry", facing: -1, i: 8, tilt: 0.06 + 0.05 * jala });
    }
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
    const interior = s.scene === 3;
    this.scenes.forEach((g, i) => { g.visible = i === s.scene; });
    const K = LOOK[s.light], sunDir = this.shotSun(id, s);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (interior ? (s.light === "night" ? 1.1 : 1.8) : 1.15);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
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
    K.sky.c.forEach((h, i) => { untone(h, su["c" + i].value); });
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    if (PROF_ON) { nieblaProf(this.fog, s.light, untone, interior, s.scene === 0 ? 2 : 3); su.sunD.value.copy(sunDir); su.glowK.value = s.light === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    this.sky.visible = s.scene !== 3;
    if (s.scene === 3) { this.fog.color.set("#0c4f63"); this.fog.near = 2; this.fog.far = 28; this.hemi.color.set("#7fd0e0"); this.hemi.groundColor.set("#1d4a52"); this.hemi.intensity = 1.6; this.sun.intensity = 0.5; }
    scene.fog = this.fog; scene.background = s.scene === 3 ? this.fog.color : null;
    // animaciones del escenario
    const hundir = id === 3 ? k01(f, EXPLOTA + 10, SHOTS[2].b + 20) : id === 4 ? 1 : 0;
    const humoK = id === 3 ? k01(f, EXPLOTA, EXPLOTA + 70) : id === 4 ? 1 : 0;
    animar(this.scenes[s.scene], t, hundir, humoK, { pos: robotAt(f) });
    // moneda (toma 1, primer segundo)
    const mk = id === 1 ? k01(f, 0, 16) : 2;
    this.moneda.visible = mk < 1;
    if (mk < 1) { this.moneda.position.set(0.9 - 1.0 * mk, 2.1 - 2.2 * mk * mk, 0.1 - 2.4 * mk); this.moneda.rotation.set(1.2 + f * 0.6, f * 0.3, 0.4); }
    const sk = id === 1 ? k01(f, 16, 40) : 2;
    this.splash.visible = sk > 0 && sk < 1;
    if (this.splash.visible) { this.splash.position.set(-0.1, 0.02, -2.4); this.splash.scale.setScalar(0.5 + 2.5 * sk); (this.splash.material as THREE.MeshBasicMaterial).opacity = 1 - sk; }
    this.cofreMuelle.visible = id === 8;
    if (this.cofreMuelle.visible) { this.cofreMuelle.position.set(8 + 0.05 * Math.sin(t * 6), 0.95, -3.85); this.cofreMuelle.rotation.y = 0.1 * Math.sin(t * 6); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      const mm = m.material as THREE.MeshBasicMaterial; mm.map = this.cloudMaps[s.light === "golden" ? "golden" : "day"][i % 4];
      mm.color.setScalar(1.1); m.visible = !interior && s.light !== "night";
    }
    const { places, blobs } = this.cast(id, f, cam.position);
    const quien: Record<number, string> = { 1: "turista", 2: "marinero", 4: "m0", 5: "buzo1", 7: "arm1", 8: "espanol", 9: "turista" };
    const pr = places.find((p) => p.key.startsWith(quien[id] + "|"));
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
