// Mundo de "Lord Byron y su oso". Basado en epoca/world.ts.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { V, lam } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { Pen, bodyFront, fxContact, Outfit, Expr, Prop, EPOCA, SKINS } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { animar } from "../epoca/scenes";
import { ESCENAS } from "../byron/scenes";
import { drawBear, BearOpts } from "../byron/bear";
import { BYRON, PROFESOR, ESTUDIANTE } from "../byron/Personajes";
import { FPS, SHOTS, ShotDef, camAt, V3, arrive, stroll, leave, BY } from "./story";
import { byron3D } from "../pruebas/Volumen";
import { BODY_SHADE } from "./shade2d";

const MOON = new THREE.Vector3(-0.28, 0.42, -1).normalize();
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
type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; mirror?: boolean; size: [number, number, number] };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private scenes: THREE.Group[] = [];
  private chain: { by: V3; br: V3; bearMirror: boolean } | null = null;
  private model = byron3D();
  private chainMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: "#5a5a66" }));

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
    const disc = ctex("sunDisc", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.frustumCulled = false; this.sunDisc.layers.set(NOINK); R.add(this.sunDisc);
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

    R.add(this.chainMesh); this.model.position.set(...BY); this.model.scale.setScalar(0.8); R.add(this.model);
    const hull: THREE.Object3D[] = [];
    this.model.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const mt = m.material as THREE.MeshBasicMaterial;
      if (mt.side === THREE.BackSide) { hull.push(m); return; }
      if ((mt as unknown as { isMeshToonMaterial?: boolean }).isMeshToonMaterial) { const hex = "#" + mt.color.getHexString(); m.material = lam("m3d" + hex, () => ({ color: hex })); } });
    hull.forEach((h) => h.parent!.remove(h));
    ESCENAS.forEach((make, i) => { const g = new THREE.Group(); g.visible = false; make(g); this.scenes[i] = g; R.add(g); });
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK)) { o.castShadow = true; o.receiveShadow = true; } });
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.light === "golden" ? 160 : L.az), el = THREE.MathUtils.degToRad(s.light === "golden" ? 18 : L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private cast(id: number, f: number, camPos: THREE.Vector3) {
    const t = f / FPS, places: Place[] = [], blobs: V3[] = [];
    const person = (name: string, o: Outfit, x: number, y: number, z: number, opts: { expr: Expr; facing?: -1 | 0 | 1; mode?: "stand" | "stroll" | "march"; phase?: number; wave?: number; prop?: Prop; i: number }, mirror = false) => {
      const d = camPos.distanceTo(V(x, y + 1.2, z)), size = tier(d);
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: lidAt(f, opts.i), light: -2.3, seed: opts.i + 3,
        ...(opts.prop ? { prop: opts.prop } : {}), ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}) };
      places.push({ key: `${name}|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => bodyFront(p, o, oo as never), x, y, z, mirror, size });
      blobs.push([x, y, z]);
    };
    void t;
    const bear = (x: number, z: number, o: BearOpts, mirror: boolean) => {
      const d = camPos.distanceTo(V(x, 0.5, z)), size = tier(d);
      const oo = { ...o, walk: q(o.walk ?? 0, 20), blink: lidAt(f, 30) };
      places.push({ key: `bear|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => drawBear(p, oo), x, y: 0, z, mirror, size });
      blobs.push([x, 0, z]);
    };
    this.chain = null;
    const chained = (by: V3, br: V3, bearMirror: boolean) => { this.chain = { by, br, bearMirror }; };
    void EPOCA; void bear; void chained; void arrive; void stroll; void leave; void PROFESOR; void ESTUDIANTE;
    this.model.visible = id === 3;
    const oo = { expr: "sly", facing: 0, mode: "stand", phase: 0, blink: lidAt(f, 2), light: -2.3, seed: 5 };
    const d = camPos.distanceTo(V(BY[0], 1.2, BY[2])), size = tier(d);
    if (id === 1) places.push({ key: `byS|${size[0]}|${oo.blink}`, draw: (p) => { bodyFront(p, BYRON, oo as never); BODY_SHADE(p.g); }, x: BY[0], y: 0, z: BY[2], size });
    if (id === 2) { // capas: cuerpo atrás, brazos/cabeza adelante (hacia la cámara)
      const to = V(camPos.x - BY[0], 0, camPos.z - BY[2]).normalize();
      const layer = (k: string, clip: [number, number, number, number], off: number) => places.push({ key: `byL${k}|${size[0]}|${oo.blink}`,
        draw: (p) => { p.g.save(); p.g.beginPath(); p.g.rect(...clip); p.g.clip(); bodyFront(p, BYRON, oo as never); BODY_SHADE(p.g); p.g.restore(); },
        x: BY[0] + to.x * off, y: 0, z: BY[2] + to.z * off, size });
      layer("legs", [0, 700, 600, 300], 0); layer("body", [0, 425, 600, 280], 0.14); layer("head", [0, 0, 600, 445], 0.34);
    }
    blobs.push(BY);
    return { places, blobs };
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    this.scenes.forEach((g, i) => { g.visible = i === s.scene; }); animar(this.scenes[s.scene], t);
    const sign = this.scenes[0].getObjectByName("letrero"); if (sign) sign.visible = false;
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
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
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    if (PROF_ON) { nieblaProf(this.fog, s.light, untone, s.scene === 1); su.sunD.value.copy(sunDir); su.glowK.value = s.light === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light !== "day";
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? new THREE.Color(3.2, 3.2, 2.8) : new THREE.Color(6.0, 4.4, 2.4));
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(s.light === "night" ? MOON : sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.6 : 1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light === "night" ? "golden" : s.light][i % 4]; m.visible = s.light !== "night" && s.scene === 0;
    }
    const { places, blobs } = this.cast(id, f, cam.position);
    this.chainMesh.visible = false;
    if (this.chain) {
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
      const { by, br, bearMirror } = this.chain, SU = 0.00216;
      const dir = Math.sign((br[0] - by[0]) * right.x + (br[2] - by[2]) * right.z) || 1;
      const hand = V(...by).addScaledVector(right, dir * 0.25); hand.y = 0.71;
      const col = V(...br).addScaledVector(right, (bearMirror ? -1 : 1) * (406 - 300) * SU); col.y = (975 - 760) * SU + 0.02;
      const mid = hand.clone().lerp(col, 0.5); mid.y -= 0.12;
      this.chainMesh.geometry.dispose();
      this.chainMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hand, mid, col]), 16, 0.012, 6, false);
      this.chainMesh.visible = true;
    }
    places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = p.size;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.set(p.mirror ? -1 : 1, 1, 1);
      a.mesh.castShadow = PROF_ON || L.actorShadow;
    });
    for (let i = places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    const cc = s.light === "golden" ? "#8a7f9c" : s.light === "night" ? "#3a3f5c" : "#7b7f9c";
    const fxl = blobs.map(([x, y, z]) => ({ key: `blob|contact|${cc}`, x, y: y + 0.022, z }));
    fxl.forEach((p, i) => {
      const e = this.fx(i);
      e.r = this.pool.req(p.key, 128, 128, 1, (pp) => fxContact(pp, cc));
      e.use(false); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(0.55, 0.42, 1);
    });
    for (let i = fxl.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of this.actors) if (a.mesh.visible) a.bind();
    for (const e of this.fxs) if (e.mesh.visible) e.bind();
    return focus;
  }
}
