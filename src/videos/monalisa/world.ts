// Mundo de "Lord Byron y su oso". Basado en epoca/world.ts.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { V } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { Pen, bodyFront, fxContact, Outfit, Expr, Prop, EPOCA, SKINS } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { animar } from "../epoca/scenes";
import { ESCENAS } from "./scenes";
import { conSello, bodySide } from "../bridge/toon";
import { SOMBRA } from "../sello/sombra";
import { lienzo } from "./pintura";
import { ARMARIO } from "./scenes";
import { encuadrar, encuadreDe, Encuadre } from "../zona/zona";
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
const VINCENZO: Outfit = { ...conSello({ jacket: "#f4f2ec", camisa: "#8a8578", manga: "#f4f2ec", pants: "#38363f", boots: "#3a2a20", hat: "hair", hair: "#241c22", moustache: "#241c22", skin: SKINS[1] }), bataAbierta: true, buttons: "#c9c4b8", cuff: "#e4e0d6" } as Outfit;
const SINBATA: Outfit = conSello({ jacket: "#5a5560", camisa: "#f3e6cf", manga: "#f3e6cf", pants: "#38363f", boots: "#3a2a20", hat: "hair", hair: "#241c22", moustache: "#241c22", skin: SKINS[1] });
const GUARDIA: Outfit = conSello({ jacket: "#27386a", manga: "#27386a", pants: "#27386a", boots: "#1E1E24", hat: "cap", cap: "#27386a", belt: "#2a2020", moustache: "#6b4a2b", build: "stout", skin: SKINS[0] });
const COMERCIANTE: Outfit = conSello({ ...EPOCA.caballero1800, jacket: "#5a6b45", vest: "#b8963a", hat: "hair", hair: "#b9b4b0", moustache: "#b9b4b0", beard: "#b9b4b0", beardStyle: "goatee", build: "stout", skin: SKINS[2] });
const POLICIA: Outfit = conSello({ jacket: "#1f2438", manga: "#1f2438", pants: "#1f2438", boots: "#1E1E24", hat: "bicorne", belt: "#f1efe6", moustache: "#241c22", skin: SKINS[0] });
const VIS = (i: number): Outfit => conSello([
  { ...EPOCA.caballero1800, jacket: "#6a4a3a", skin: SKINS[0] }, { ...EPOCA.dama1800, skin: SKINS[2] },
  { ...EPOCA.caballero1800, jacket: "#3f5a52", moustache: "#2a201a", skin: SKINS[3] }, { ...EPOCA.dama1800, jacket: "#b76a86", dress: "#b76a86", hair: "#2a201a", skin: SKINS[1] },
  { ...EPOCA.dama1800, jacket: "#7a9a5a", dress: "#7a9a5a", hair: "#c98a4a", skin: SKINS[0] }, { ...EPOCA.caballero1800, jacket: "#4a4a6a", skin: SKINS[1] },
][i % 6] as Outfit);
const periodico = () => ctex("diario1911", 512, 360, (g, r) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "#2a2622"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 348); g.fillStyle = "#2a2622"; g.textAlign = "center";
  g.font = "bold 62px serif"; g.fillText("¡ROBADA LA", 256, 78); g.fillText("MONA LISA!", 256, 142); g.fillRect(24, 162, 464, 6);
  g.fillRect(190, 186, 132, 150); g.fillStyle = "#c9b48a"; g.beginPath(); g.ellipse(256, 232, 28, 36, 0, 0, 7); g.fill(); g.fillStyle = "#8a8276";
  for (let y = 192; y < 336; y += 17) for (const x of [28, 340]) g.fillRect(x, y, 110 + r() * 36, 7);
});
const bordeHoja = new THREE.PlaneGeometry(0.52, 0.37);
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
  private hojas: THREE.Mesh[] = [];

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

    const hm = new THREE.MeshBasicMaterial({ map: periodico(), side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.92, 0.92) });
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(bordeHoja, hm); m.layers.set(NOINK); this.hojas.push(m); R.add(m); }
    ESCENAS.forEach((make, i) => { const g = new THREE.Group(); g.visible = false; make(g); this.scenes[i] = g; R.add(g); });
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK)) { o.castShadow = false; o.receiveShadow = true; } });
  }

  /** zona segura: encuadre por toma según la cabeza más alta y los pies más bajos del reparto */
  private encCache = new Map<number, Encuadre | undefined>();
  private enc(id: number): Encuadre | undefined {
    if (this.encCache.has(id)) return this.encCache.get(id);
    const BOX: Record<number, [number, number, number, number]> = { 2: [-1.0, 1.9, -1.0, -1.0], 3: [-0.1, 1.82, -1.6, -1.6], 4: [0.2, 1.82, -2.3, -2.1], 5: [0, 1.9, -3, -3], 6: [0, 1.8, -1.6, -1.6], 7: [-0.4, 1.95, -2.5, -2.5], 8: [-0.15, 1.95, -1.9, -1.9], 9: [0, 1.95, -2.2, -0.75], 10: [0, 1.85, -1.8, -1.8], 11: [0, 2.2, -3.2, -1.2], 12: [-0.5, 1.95, -2.5, -2.5] };
    let e: Encuadre | undefined;
    const bx = BOX[id];
    if (bx) {
      const s = SHOTS[id - 1], c = camAt(id, Math.round((s.a + s.b) / 2)), k = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.1, 100);
      k.position.set(...c.pos); k.lookAt(...c.look); k.updateMatrixWorld(); k.updateProjectionMatrix();
      const py = (y: number, z: number) => (1 - V(bx[0], y, z).project(k).y) * 960;
      e = encuadreDe(py(bx[1], bx[2]), py(0, bx[3]));
    }
    this.encCache.set(id, e); return e;
  }
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(165), el = THREE.MathUtils.degToRad(48);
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
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: id === 3 ? 0 : lidAt(f, opts.i), light: -2.3, seed: opts.i + 3,
        ...(opts.prop ? { prop: opts.prop } : {}), ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}) };
      places.push({ key: `${name}|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => bodyFront(p, o, oo as never), x, y, z, mirror, size });
      blobs.push([x, y, z]);
    };
    void t;
    const k01 = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
    type Extra = (g: CanvasRenderingContext2D) => void;
    const P = (name: string, o: Outfit, x: number, z: number, opts: { expr: Expr; facing?: -1 | 0 | 1; mode?: "stand" | "stroll"; phase?: number; wave?: number; look?: number; encoger?: boolean; i: number; extra?: [string, Extra]; y?: number }) => {
      const y = opts.y ?? 0, d = camPos.distanceTo(V(x, y + 1.2, z)), size = tier(d);
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: id === 3 ? 0 : lidAt(f, opts.i), light: -2.3, seed: opts.i + 3, ...(opts.look !== undefined ? { look: opts.look } : {}), ...(opts.encoger ? { encoger: true } : {}), ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}) };
      places.push({ key: `${name}|${size[0]}|${opts.extra?.[0] ?? ""}|${JSON.stringify(oo)}`, draw: (p) => { bodyFront(p, o, oo as never); SOMBRA(p.g); opts.extra?.[1](p.g); }, x, y, z, size });
      blobs.push([x, y, z]);
    };
    const S = (name: string, o: Outfit, x: number, z: number, dir: 1 | -1, i: number, expr: Expr = "neutral", walk?: number) => {
      const d = camPos.distanceTo(V(x, 1.2, z)), size = tier(d), oo = { expr, mode: walk === undefined ? "stand" : "march", phase: q(walk ?? 0), blink: lidAt(f, i), seed: i + 3, stride: 0.7, stomp: 0.5 };
      places.push({ key: `${name}|side|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => { bodySide(p, o, oo as never); SOMBRA(p.g); }, x, y: 0, z, mirror: dir < 0, size });
      blobs.push([x, 0, z]);
    };
    const manos = (g: CanvasRenderingContext2D, skin: string, pts: [number, number][]) => { for (const [x, y] of pts) { g.fillStyle = skin; g.strokeStyle = "#1E1E24"; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.stroke(); } };
    const conCuadro = (skin: string): [string, Extra] => ["cuadro", (g) => {
      g.save(); g.lineJoin = "round"; g.fillStyle = "#d9a93f"; g.strokeStyle = "#1E1E24"; g.lineWidth = 9; g.fillRect(190, 505, 220, 300); g.strokeRect(190, 505, 220, 300);
      g.drawImage(lienzo(), 213, 528, 174, 254); g.strokeRect(213, 528, 174, 254); manos(g, skin, [[190, 690], [410, 690]]); g.restore(); }];
    const conBulto = (skin: string): [string, Extra] => ["bulto", (g) => {
      g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.fillStyle = "#f4f2ec"; g.strokeStyle = "#1E1E24"; g.lineWidth = 9;
      const c = new Path2D("M185 545 Q300 515 418 540 Q432 660 416 778 Q300 802 188 775 Q170 660 185 545Z"); g.fill(c); g.stroke(c);
      g.strokeStyle = "#b9b4aa"; g.lineWidth = 7; g.stroke(new Path2D("M190 560 Q300 640 400 765 M410 560 Q350 610 330 650 M200 740 Q250 720 270 690"));
      g.fillStyle = "#d93a34"; for (const y of [590, 640]) { g.beginPath(); g.arc(372, y, 9, 0, 7); g.fill(); }
      manos(g, skin, [[188, 700], [415, 700]]); g.restore(); }];
    const piel = SKINS[1];
    if (id === 2) {
      S("v1", VIS(0), -1.15 + 0.5 * k01(137, 303), -1.7, 1, 1, "smile", t);
      S("v2", VIS(1), -0.35 + 0.5 * k01(137, 303), -2.0, 1, 2, "smile", t + 0.4);
      S("v3", VIS(2), 1.25, -1.0, 1, 3, "neutral");
      P("v4", VIS(3), -0.92, -0.3, { expr: "smile", facing: -1, i: 4 });
    }
    if (id === 3) P("vin", VINCENZO, -0.55 + 0.9 * k01(303, 468), -1.6, { expr: "smile", facing: (f < 390 ? 1 : -1), look: f < 390 ? 1 : -1, mode: "stroll", phase: t, i: 7 });
    if (id === 4) P("vin", VINCENZO, ARMARIO.x + 0.2, ARMARIO.z - 0.12, { expr: f < 520 ? "sly" : "nervous", facing: f < 520 ? 1 : -1, i: 7 });
    if (id === 5) P("vin", VINCENZO, 0.0, -3.0, { expr: "sly", facing: 0, i: 7, extra: f > 610 ? conCuadro(piel) : undefined, wave: f > 610 ? undefined : 0.3 });
    if (id === 6) P("vin2", SINBATA, -0.5 + 1.1 * k01(702, 818), -1.9 + 0.5 * k01(702, 818), { expr: "sly", facing: 1, mode: "stroll", phase: t, i: 7, extra: conBulto(piel) });
    if (id === 7) P("guardia", GUARDIA, -0.78, -2.5, { expr: "smile_closed", facing: 1, i: 9, encoger: f > 858 });
    if (id === 8) P("guardia", GUARDIA, -0.15, -1.9, { expr: "scared", facing: 0, i: 9, wave: 0.6 + 0.3 * Math.sin(t * 11) });
    if (id === 9) {
      const av = 0.12 * k01(1081, 1189);
      ([[-0.55, -2.9], [0.05, -2.3], [0.55, -1.7], [1.05, -1.1], [1.55, -0.5]] as const).forEach(([x, z], i) => S("fila" + i, VIS(i), x - av, z + av * 0.3, -1, i + 1, i % 2 ? "shock" : "neutral"));
    }
    if (id === 10) {
      P("vin", VINCENZO, -0.55, -1.7, { expr: f < 1300 ? "grin" : "scared", facing: 1, i: 7, extra: conCuadro(piel) });
      P("com", COMERCIANTE, 0.55, -1.9, { expr: f < 1300 ? "shock" : "stern", facing: -1, i: 11 });
      if (f >= 1290) { const k = k01(1290, 1325); P("poli", POLICIA, 1.7 - 1.65 * k, -2.75, { expr: "angry", facing: -1, mode: k < 1 ? "stroll" : "stand", phase: t * 1.5, i: 12, wave: k >= 1 ? 0.2 : undefined }); }
    }
    if (id === 11) {
      S("c1", VIS(0), -1.0, -2.7, 1, 1, "grin"); S("c2", VIS(1), 1.0, -2.7, -1, 2, "shock");
      S("c3", VIS(2), -1.2, -1.5, 1, 3, "smile"); S("c4", VIS(3), 1.2, -1.5, -1, 4, "grin");
      P("c5", VIS(4), -0.85, -1.0, { expr: "laugh", facing: 1, i: 5 }); P("c6", VIS(5), 0.85, -1.0, { expr: "shock", facing: -1, i: 6 });
    }
    if (id === 12) {
      P("guardia", GUARDIA, -0.95, -2.5, { expr: "nervous", facing: 1, i: 9 });
      S("w1", VIS(1), 0.95, -2.4, -1, 2, "neutral");
    }
    return { places, blobs };
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    encuadrar(cam, this.enc(id)); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    this.scenes.forEach((g, i) => { g.visible = i === s.scene; }); animar(this.scenes[s.scene], t);
    const sinCuadro = id === 7 || id === 8 || id === 9 || id === 12 || id === 6 || (id === 5 && f > 610);
    const cu = this.scenes[0].getObjectByName("cuadro"), hu = this.scenes[0].getObjectByName("hueco"); if (cu) cu.visible = !sinCuadro; if (hu) hu.visible = sinCuadro;
    this.hojas.forEach((m, i) => { m.visible = id === 8 && f > 975; if (!m.visible) return; const u = (f - 975) / 30;
      const side = i % 2 ? 1 : -1, x = side * (0.45 + hh(i, 2) * 0.55) + Math.sin(u * 3 + i) * 0.12, y = 0.15 + ((hh(i, 4) * 2.6 + u * 0.55) % 2.7);
      m.position.set(x, y, -2.9 + hh(i, 6) * 1.8); m.rotation.set(Math.sin(u * 2 + i) * 0.5, Math.sin(u * 1.5 + i * 2) * 0.6, (hh(i, 8) - 0.5) * 1.4 + u * 0.4 * side); });
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (s.scene === 1 ? 2.1 : 1.15);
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
    if (PROF_ON) { nieblaProf(this.fog, s.light, untone, true); su.sunD.value.copy(sunDir); su.glowK.value = s.light === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = false;
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? new THREE.Color(3.2, 3.2, 2.8) : new THREE.Color(6.0, 4.4, 2.4));
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(s.light === "night" ? MOON : sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.6 : 1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light === "night" ? "golden" : s.light][i % 4]; m.visible = false;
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
