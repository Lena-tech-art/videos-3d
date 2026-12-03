// San Juan Island 1859: farmer's cabin + potato garden, HBC farm with Union flag, beach, US earthworks with cannons,
// the British fleet in the bay, a big warship deck for the admiral, and the two joint camps. Built from primitives.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { beam, rep, ctex, planksHD, grassHD, cloudHD, roofHD } from "../bridge/paint";
import { Pen, bodyFront, fxContact, Outfit, Expr, INK, soldier } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { drawPig, PigOpts } from "./pig";
import { FPS, SHOTS, ShotDef, camAt, V3, farmerWalk, marchK, HBC, BEACH, DECK, CAMP } from "./story";

const FARMER: Outfit = { jacket: "#9a5b3a", pants: "#4a4f6a", boots: "#5a3b2a", hat: "cap", cap: "#7a5a3a", moustache: "#6b4a2b", build: "stout", skin: "#f5c9a0", rifle: true };
const GRIFFIN: Outfit = { jacket: "#5d6b3a", pants: "#3b3f52", boots: "#3a2a20", hat: "tophat", moustache: "#c98a4a", skin: "#f2c6a8", build: "stout" };
const YANK = (v: number): Outfit => soldier(v, { jacket: "#2f4a86", pants: "#7da0cf", belt: "#f1efe6", hat: "shako", buttons: "#e8c45a" });
const REDCOAT = (v: number): Outfit => soldier(v, { jacket: "#c23a33", pants: "#2c2f3a", belt: "#f1efe6", hat: "shako", buttons: "#e8c45a" });
const ADMIRAL: Outfit = { jacket: "#1f2f5a", pants: "#f1efe6", boots: INK, hat: "bicorne", buttons: "#e8c45a", sword: true, moustache: "#d8d2c4", build: "stout", skin: "#f2c6a8", belt: null };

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

const usFlag = () => ctex("usFlag", 380, 200, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#c8323a"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#2a3f7a"; g.fillRect(0, 0, 160, 108);
  g.fillStyle = "#f4f0e6";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(16 + c * 26 + (r % 2) * 8, 14 + r * 20, 5, 0, 6.29); g.fill(); }
});
const ukFlag = () => ctex("ukFlag", 380, 200, (g) => {
  g.fillStyle = "#24407e"; g.fillRect(0, 0, 380, 200);
  g.lineCap = "butt";
  g.strokeStyle = "#f4f0e6"; g.lineWidth = 40; g.beginPath(); g.moveTo(0, 0); g.lineTo(380, 200); g.moveTo(380, 0); g.lineTo(0, 200); g.stroke();
  g.strokeStyle = "#c8323a"; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(380, 200); g.moveTo(380, 0); g.lineTo(0, 200); g.stroke();
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 70, 380, 60); g.fillRect(160, 0, 60, 200);
  g.fillStyle = "#c8323a"; g.fillRect(0, 82, 380, 36); g.fillRect(172, 0, 36, 200);
});
const seaTex = () => ctex("seaTex", 512, 512, (g) => {
  g.fillStyle = "#3d86c2"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#86c6ea"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 40; i++) { const x = hh(i, 1) * 512, y = hh(i, 2) * 512; g.beginPath(); g.arc(x, y, 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
});
const flatQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const tm = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s));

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
  private flags: { m: THREE.Mesh; w: number; h: number; ph: number }[] = [];
  private sea: THREE.Texture;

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

    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const dirt = lam("soil", () => ({ color: "#8a6142" }));
    const sand = lam("sand", () => ({ color: "#e9d3a0" }));
    const wood = lam("wood", () => ({ map: beam() }));
    const logs = lam("logs", () => ({ map: rep(planksHD(), 1, 1), color: "#b07a52" }));
    const roofM = lam("cabinRoof", () => ({ map: roofHD("#6a4b46") }));
    const white = lam("whiteWall", () => ({ color: "#efe8da" }));
    const redRoof = lam("redRoof", () => ({ map: roofHD("#a0453a") }));
    const pine = lam("pine", () => ({ color: "#2f6b47" }));
    const trunk = lam("trunk", () => ({ color: "#6b4a33" }));
    const leaf = lam("leaf", () => ({ color: "#5f9a3e" }));
    const hill = lam("hill", () => ({ color: "#7fae5a" }));
    const rock = lam("rock", () => ({ color: "#8c88a3" }));
    const snow = lam("snow", () => ({ color: "#f3f5fb" }));
    const iron = lam("iron", () => ({ color: "#3a3d44" }));
    const hullM = lam("hull", () => ({ color: "#4a3428" }));
    const stripe = lam("hullStripe", () => ({ color: "#e0b84a" }));
    const sail = lam("sail", () => ({ color: "#f6f1e4" }));
    const canvasM = lam("tentCanvas", () => ({ color: "#efe6d2" }));
    const deckM = lam("deck", () => ({ map: rep(planksHD(), 2, 2), color: "#d6b98e" }));

    b.add(flatQuad(-900, 900, -900, 24, 450, 231), grass);
    b.add(flatQuad(-900, 900, 16, 25.5, 450, 5, 0.004), sand);
    // garden: soil patch + potato plants
    b.add(flatQuad(-2.6, 2.6, -2.6, 1.0, 1, 1, 0.01), dirt);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x = -2.2 + c * 0.88, z = -2.3 + r * 0.85;
      if (Math.abs(x) < 0.9 && z > -0.9) continue;
      b.add(new THREE.IcosahedronGeometry(0.2 + 0.05 * hh(r * 7 + c, 3), 1), leaf, tm(x, 0.14, z, 0, 0, 0, 1));
    }
    // log cabin
    const cx0 = -3, cx1 = 3, cz0 = -12, cz1 = -7, ch = 2.8, cr = 4.6;
    b.add(boxGeo(V(cx0, 0, cz0), V(cx1, ch, cz1), 2), logs);
    const gable = (x0: number, x1: number, z0: number, z1: number, h: number, r: number, mat: THREE.Material, roof: THREE.Material) => {
      const g = new THREE.BufferGeometry(), xm = (x0 + x1) / 2;
      g.setAttribute("position", new THREE.Float32BufferAttribute([x0, h, z1, x1, h, z1, xm, r, z1, x1, h, z0, x0, h, z0, xm, r, z0], 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.5, 0, 0, 1, 0, 0.5, 0.5], 2));
      b.add(g, mat);
      const hw = (x1 - x0) / 2, len = Math.hypot(hw + 0.4, r - h), ang = Math.atan2(r - h, hw);
      for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(len, 0.14, z1 - z0 + 0.8), roof, tm(xm + s * hw / 2, (h + r) / 2 + 0.05, (z0 + z1) / 2, 0, 0, s * -ang));
    };
    gable(cx0, cx1, cz0, cz1, ch, cr, logs, roofM);
    b.add(boxGeo(V(-0.55, 0, cz1), V(0.55, 2.0, cz1 + 0.06)), lam("door", () => ({ color: "#5a3b2a" })));
    b.add(boxGeo(V(1.4, 1.1, cz1), V(2.3, 1.9, cz1 + 0.06)), lam("window", () => ({ color: "#2e3e5a" })));
    // HBC farm: white house, red roof, Union flag
    gable(HBC[0] - 4, HBC[0] + 2, HBC[2] - 10, HBC[2] - 6, 3.2, 5.0, white, redRoof);
    b.add(boxGeo(V(HBC[0] - 4, 0, HBC[2] - 10), V(HBC[0] + 2, 3.2, HBC[2] - 6), 2), white);
    b.add(boxGeo(V(HBC[0] - 1.6, 0, HBC[2] - 6), V(HBC[0] - 0.6, 2.1, HBC[2] - 5.94)), lam("door", () => ({ color: "#5a3b2a" })));
    const pole = (x: number, z: number, h: number, tex: THREE.Texture, w = 1.2) => {
      b.add(new THREE.CylinderGeometry(0.04, 0.05, h, 8), wood, tm(x, h / 2, z));
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.53, 10, 1), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
      m.position.set(x + w / 2, h - w * 0.3, z); R.add(m);
      this.flags.push({ m, w, h: w * 0.53, ph: x * 0.7 });
    };
    pole(HBC[0] - 1.1, HBC[2] - 3.2, 2.9, ukFlag());
    // beach: rowboat + planted US flag
    b.add(boxGeo(V(BEACH[0] - 0.2, 0, BEACH[2] + 2.0), V(BEACH[0] + 2.4, 0.5, BEACH[2] + 3.0)), hullM);
    pole(BEACH[0] - 1.0, BEACH[2] - 0.6, 3.2, usFlag(), 1.0);
    // US earthworks: berm, cannons, flag
    b.add(boxGeo(V(14, 0, 14.6), V(26, 0.7, 15.6)), lam("berm", () => ({ color: "#9a7a52" })));
    const cannon = (x: number, z: number) => {
      const bar = new THREE.CylinderGeometry(0.1, 0.15, 1.7, 12); b.add(bar, iron, tm(x, 0.75, z + 0.25, Math.PI / 2 - 0.12, 0, 0));
      for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), wood, tm(x + s * 0.26, 0.36, z - 0.1, 0, 0, Math.PI / 2));
      b.add(boxGeo(V(x - 0.2, 0.1, z - 1.0), V(x + 0.2, 0.32, z)), wood);
    };
    for (const x of [16.5, 19.5, 22.5, 25]) cannon(x, 14.1);
    pole(20.8, 12.0, 4.0, usFlag(), 1.2);
    // ships along x, bow toward +x
    const ship = (x: number, z: number, s: number, flag = true) => {
      b.add(boxGeo(V(x - 7 * s, -0.8 * s, z - 2 * s), V(x + 7 * s, 2.2 * s, z + 2 * s)), hullM);
      b.add(boxGeo(V(x - 7.05 * s, 1.15 * s, z - 2.05 * s), V(x + 7.05 * s, 1.45 * s, z + 2.05 * s)), stripe);
      for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) b.add(boxGeo(V(x - 5 * s + i * 1.6 * s, 0.5 * s, z + sd * 2.06 * s - 0.03), V(x - 4.6 * s + i * 1.6 * s, 0.85 * s, z + sd * 2.06 * s + 0.03)), iron);
      b.add(new THREE.ConeGeometry(2 * s, 3 * s, 4), hullM, tm(x + 8.4 * s, 0.7 * s, z, 0, Math.PI / 4, -Math.PI / 2));
      b.add(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 6 * s, 6), wood, tm(x + 10 * s, 3 * s, z, 0, 0, -1.1));
      for (const [mx, mh] of [[-4, 11], [0, 13], [4, 10]] as const) {
        b.add(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, mh * s, 8), wood, tm(x + mx * s, 2.2 * s + (mh * s) / 2, z));
        for (const [y0, y1, w] of [[0.28, 0.55, 2.8], [0.6, 0.85, 2.2]] as const)
          b.add(boxGeo(V(x + mx * s - 0.06, 2.2 * s + mh * s * y0, z - w * s), V(x + mx * s + 0.06, 2.2 * s + mh * s * y1, z + w * s)), sail);
      }
      if (flag) pole(x - 6.6 * s, z, 2.2 * s + 3.4 * s, ukFlag(), 1.6 * s);
    };
    for (const [x, z, s] of [[18, 62, 1], [36, 70, 1.1], [52, 60, 0.9], [8, 82, 0.95], [44, 90, 1.2]] as const) ship(x, z, s);
    // admiral's deck ship (big, separate)
    const dx = DECK[0], dz = DECK[2];
    b.add(boxGeo(V(dx - 12, -1.5, dz - 3), V(dx + 12, DECK[1] - 0.05, dz + 3)), hullM);
    b.add(flatQuad(dx - 12, dx + 12, dz - 3, dz + 3, 6, 2, DECK[1]), deckM);
    b.add(boxGeo(V(dx - 12, DECK[1], dz - 3.1), V(dx + 12, DECK[1] + 0.9, dz - 2.9)), hullM);
    b.add(boxGeo(V(dx - 12, DECK[1] + 0.8, dz - 3.15), V(dx + 12, DECK[1] + 1.0, dz - 2.85)), stripe);
    b.add(new THREE.CylinderGeometry(0.22, 0.3, 18, 10), wood, tm(dx - 1.6, DECK[1] + 9, dz - 1.0));
    b.add(boxGeo(V(dx - 1.66, DECK[1] + 5, dz - 4), V(dx - 1.54, DECK[1] + 9, dz + 2)), sail);
    for (const x of [dx - 6, dx + 3.2]) { b.add(new THREE.CylinderGeometry(0.12, 0.17, 1.6, 12), iron, tm(x, DECK[1] + 0.5, dz - 2.2, Math.PI / 2 + 0.1, 0, 0)); b.add(boxGeo(V(x - 0.3, DECK[1], dz - 2.2), V(x + 0.3, DECK[1] + 0.35, dz - 1.2)), wood); }
    pole(dx - 9, dz - 1.5, DECK[1] + 3.2, ukFlag(), 1.3);
    // camps: two tents, two flags
    for (const x of [CAMP[0] - 1.8, CAMP[0] + 1.8]) b.add(new THREE.ConeGeometry(1.3, 1.9, 4), canvasM, tm(x, 0.95, CAMP[2] - 2, 0, Math.PI / 4, 0));
    pole(CAMP[0] - 3.2, CAMP[2] - 1.2, 3.2, ukFlag(), 1.0);
    pole(CAMP[0] + 2.4, CAMP[2] - 1.2, 3.2, usFlag(), 1.0);
    // pines, hills, mountains
    for (let i = 0; i < 90; i++) {
      const a = hh(i, 1) * Math.PI * 2, r = 16 + hh(i, 2) * 80, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > 6) continue;
      if (Math.hypot(x - HBC[0], z - HBC[2]) < 12 || Math.hypot(x - CAMP[0], z - CAMP[2]) < 9 || Math.hypot(x, z + 4) < 14) continue;
      const h = 5 + hh(i, 4) * 5;
      b.add(new THREE.CylinderGeometry(0.18, 0.25, h * 0.25, 6), trunk, tm(x, h * 0.125, z));
      b.add(new THREE.ConeGeometry(h * 0.26, h * 0.8, 7), pine, tm(x, h * 0.25 + h * 0.4, z));
    }
    for (const [x, z, r] of [[-60, -110, 40], [30, -130, 55], [110, -90, 45], [-140, -60, 50]] as const) {
      const g = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.32, 1); b.add(g, hill, tm(x, -2, z));
    }
    for (const [x, z, r, h] of [[-120, -380, 140, 150], [60, -420, 170, 190], [240, -360, 130, 130], [-300, -330, 120, 120], [300, 420, 160, 170], [-200, 450, 140, 140]] as const) {
      b.add(new THREE.ConeGeometry(r, h, 7), rock, tm(x, h / 2 - 5, z));
      b.add(new THREE.ConeGeometry(r * 0.32, h * 0.32, 7), snow, tm(x, h - 5 - h * 0.16 + 0.5, z));
    }
    b.build(R);
    // sea
    this.sea = rep(seaTex(), 120, 120);
    const sea = new THREE.Mesh(flatQuad(-900, 900, 17, 900, 1, 1, -0.03), new THREE.MeshLambertMaterial({ map: this.sea }));
    sea.receiveShadow = true; R.add(sea);
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK) && o !== sea) { o.castShadow = true; o.receiveShadow = true; } });
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.light === "golden" ? 160 : id <= 2 ? 145 : L.az), el = THREE.MathUtils.degToRad(s.light === "golden" ? 18 : L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private cast(id: number, f: number, camPos: THREE.Vector3) {
    const t = f / FPS, places: Place[] = [], blobs: V3[] = [];
    const person = (name: string, o: Outfit, x: number, y: number, z: number, opts: { expr: Expr; facing?: -1 | 0 | 1; mode?: "stand" | "stroll" | "march"; phase?: number; wave?: number; i: number }, mirror = false) => {
      const d = camPos.distanceTo(V(x, y + 1.2, z)), size = tier(d);
      const oo = { expr: opts.expr, facing: opts.facing ?? 0, mode: opts.mode ?? "stand", phase: q(opts.phase ?? 0), blink: lidAt(f, opts.i), light: -2.3, seed: opts.i + 3,
        ...(opts.wave !== undefined ? { wave: q(opts.wave, 20) } : {}) };
      places.push({ key: `${name}|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => bodyFront(p, o, oo as never), x, y, z, mirror, size });
      blobs.push([x, y, z]);
    };
    const pig = (x: number, z: number, o: PigOpts, mirror = false) => {
      const d = camPos.distanceTo(V(x, 0.35, z)), size = tier(d);
      const oo = { ...o, chew: q(o.chew ?? 0, 12) };
      places.push({ key: `pig|${size[0]}|${JSON.stringify(oo)}`, draw: (p) => drawPig(p, oo), x, y: 0, z, mirror, size });
      blobs.push([x, 0, z]);
    };
    const chew = (t * 2.2) % 1;
    if (id === 1) pig(0, 0, { chew, potato: true, mood: "happy" });
    if (id === 2) {
      pig(0, 0, f < 350 ? { chew, potato: true, mood: "happy" } : { mood: "shock" });
      const w = farmerWalk(f), [x, , z] = w.pos;
      if (f >= 262) person("farmer", FARMER, x, 0, z, { expr: f < 300 ? "neutral" : f < 330 ? "shock" : "stern", mode: w.walking ? "stroll" : "stand", phase: w.walking ? t : 0, i: 1 });
    }
    if (id === 3) person("griffin", GRIFFIN, HBC[0], 0, HBC[2], { expr: f < 430 ? "shock" : "stern", i: 2 });
    if (id === 4) {
      const k = marchK(f);
      [[0, 0], [0.7, 1.0], [-0.6, 1.8]].forEach(([dx, dz], i) =>
        person("yank" + i, YANK(i), BEACH[0] + dx, 0, BEACH[2] + 1.6 + dz - 2.6 * k, { expr: i === 0 ? "stern" : "grin", mode: k < 1 ? "march" : "stand", phase: t * 1.1 + i * 0.3, i: 3 + i }));
    }
    if (id === 6) {
      [16.2, 18, 19.8, 21.6, 23.4].forEach((x, i) => person("line" + i, YANK(i + 1), x, 0, 13.4 - (i % 2) * 0.4, { expr: i % 2 ? "nervous" : "stern", i: 6 + i }));
    }
    if (id === 7) {
      const shake = f >= 943 && f < 985 ? (Math.floor((f - 943) / 4) % 2 ? 1 : -1) : 0;
      const expr: Expr = f < 892 ? "stern" : f < 943 ? "laugh" : "stern";
      person("admiral", ADMIRAL, DECK[0], DECK[1], DECK[2], { expr, facing: shake as -1 | 0 | 1, i: 11 });
    }
    if (id === 8) {
      person("red", REDCOAT(1), CAMP[0] - 1.1, 0, CAMP[2] + 2, { expr: "grin", wave: Math.sin(t * 6), i: 12 });
      person("blue", YANK(2), CAMP[0] + 1.1, 0, CAMP[2] + 2, { expr: "smile", wave: Math.sin(t * 6 + 1.5), i: 13 }, true);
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
    if (PROF_ON) { nieblaProf(this.fog, s.light as "day", untone, false, 3); su.sunD.value.copy(sunDir); su.glowK.value = (s.light as string) === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light === "golden";
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    this.sea.offset.set(t * 0.02, t * 0.035);
    for (const fl of this.flags) {
      const fp = fl.m.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fp.count; i++) { const u = (i % 11) / 10, y = i < 11 ? fl.h / 2 : -fl.h / 2; fp.setXYZ(i, u * fl.w - fl.w / 2, y, 0.12 * fl.w * u * Math.sin(t * 5 + fl.ph - u * 4)); }
      fp.needsUpdate = true; fl.m.geometry.computeVertexNormals();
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
    const cc = s.light === "golden" ? "#8a7f9c" : "#7b7f9c";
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
