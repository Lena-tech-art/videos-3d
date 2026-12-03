// Escenarios de época de prueba (ver scenes.ts) con personajes vestidos de época. Basado en cerdo/world.ts.
import * as THREE from "three";
import { V } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { Pen, bodyFront, fxContact, Outfit, Expr, Prop, EPOCA, SKINS } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { ESCENAS, animar } from "./scenes";
import { PROF_ON, nieblaProf, capasLejanas, detallesPiso, CIELO_FRAG } from "../fondo/profundidad";
import { FPS, SHOTS, ShotDef, camAt, V3 } from "./story";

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

    ESCENAS.forEach((make, i) => { const g = new THREE.Group(); g.visible = false; make(g); this.scenes[i] = g; R.add(g); });
    if (PROF_ON) { // capas lejanas y detalles del piso en los exteriores (palacio y cuarto son interiores)
      capasLejanas(this.scenes[2], "campo", 40); capasLejanas(this.scenes[3], "campo", 40); capasLejanas(this.scenes[4], "campo", 40);
      capasLejanas(this.scenes[5], "campo", 60); capasLejanas(this.scenes[6], "bosque", 40);
      detallesPiso(this.scenes[3]); detallesPiso(this.scenes[4]); detallesPiso(this.scenes[5], [-9, 9, -25, 4]); detallesPiso(this.scenes[6]);
    }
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
    const E = EPOCA;
    if (id === 1) { // palacio: rey enojado con cetro, reina, guardia
      person("rey", { ...E.rey, skin: SKINS[1] }, 0.05, 0.42, -4.1, { expr: "angry", prop: "scepter", i: 1 });
      person("reina", { ...E.reina, skin: SKINS[0] }, -0.85, 0.42, -4.15, { expr: "smile", facing: 1, i: 2 });
      person("guardia", { ...E.medieval, skin: SKINS[2] }, 0.85, 0, -3.0, { expr: "stern", facing: -1, i: 3 }, true);
    }
    if (id === 2) { // cuarto antiguo: noble pícaro con pergamino, dama
      person("noble", { ...E.noble1700, skin: SKINS[0] }, -0.35, 0, -1.1, { expr: "sly", facing: 1, prop: "scroll", i: 4 });
      person("dama", { ...E.dama1800, skin: SKINS[1] }, 0.75, 0, -2.6, { expr: "shock", facing: -1, i: 5 });
    }
    if (id === 3) { // mercado
      person("campesino", { ...E.campesino, skin: SKINS[3] }, 0.45, 0, -1.3, { expr: "grin", facing: -1, i: 6 });
      person("campesina", { ...E.campesina, skin: SKINS[1] }, -0.7, 0, -2.8, { expr: "smile", facing: 1, i: 7 });
      person("caballero", { ...E.caballero1800, skin: SKINS[0] }, 0.9, 0, -5.4, { expr: "neutral", mode: "stroll", phase: t, i: 8 });
    }
    if (id === 4) { // campo de batalla
      person("capitan", { ...E.medieval, skin: SKINS[1], moustache: "#5a3b2a" }, 0.3, 0, -1.4, { expr: "angry", i: 9 });
      [[-1.3, -6.5], [-0.4, -7.2], [0.6, -6.8], [1.6, -7.4], [-2.2, -7.6]].forEach(([x, z], i) =>
        person("tropa" + i, { ...E.medieval, skin: SKINS[i % 4], trim: i % 2 ? "#c8322e" : "#2f4a86" }, x, 0, z, { expr: i % 2 ? "stern" : "scared", mode: "march", phase: t * 1.1 + i * 0.3, i: 10 + i }));
    }
    if (id === 5) { // aldea
      person("aldeano", { ...E.campesino, skin: SKINS[2], beard: undefined, moustache: "#5a3b2a", hat: "straw" }, 0.4, 0, -1.4, { expr: "smile_closed", prop: ["axe", 0.1], i: 15 });
      person("aldeana", { ...E.campesina, skin: SKINS[0] }, -0.6, 0, -3.2, { expr: "grin", wave: Math.sin(t * 6), i: 16 });
    }
    if (id === 6) { // castillo al atardecer
      person("princesa", { ...E.princesa, skin: SKINS[0] }, -0.12, 0, -1.7, { expr: "smile", facing: 1, i: 17 });
      person("caballero", { ...E.medieval, skin: SKINS[1] }, 0.6, 0, -2.8, { expr: "stern", facing: -1, i: 18 }, true);
    }
    if (id === 7) { // bosque de noche
      person("asustado", { ...E.campesino, skin: SKINS[1] }, 0.25, 0, -1.2, { expr: "scared", prop: "lantern", i: 19 });
      person("picaro", { ...E.campesino, jacket: "#3a3d50", pants: "#2a2a33", hat: "hair", hair: "#1f1b24", beard: "#1f1b24", beardStyle: "goatee", skin: SKINS[3] }, -1.0, 0, -3.6, { expr: "sly", facing: 1, i: 20 });
    }
    return { places, blobs };
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    this.scenes.forEach((g, i) => { g.visible = i === id - 1; }); animar(this.scenes[id - 1], t);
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
    if (PROF_ON) nieblaProf(this.fog, s.light, untone, id <= 2); else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    if (PROF_ON) { su.sunD.value.copy(sunDir); su.glowK.value = s.light === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light !== "day";
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? new THREE.Color(3.2, 3.2, 2.8) : new THREE.Color(6.0, 4.4, 2.4));
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(s.light === "night" ? MOON : sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.6 : 1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light === "night" ? "golden" : s.light][i % 4]; m.visible = s.light !== "night" && id >= 4;
    }
    const { places, blobs } = this.cast(id, f, cam.position);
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
