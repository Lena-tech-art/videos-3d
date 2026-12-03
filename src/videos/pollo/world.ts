// The farm in Colorado (corral, barn, farmhouse, windmill, pines, mountains) and the fair, built from primitives with the
// bridge kit's painted textures, two-tone materials, sky, fog and light rig. update(id, f, cam) poses everything.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { Batch, boxGeo, V, lam, house } from "../bridge/build";
import { beam, rep, ctex, planksHD, grassHD, cloudHD, roofHD, stoneHD } from "../bridge/paint";
import { Pen, bodyFront, townsfolk, fxContact, Outfit, Expr, Prop } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, twoTone, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { drawChicken } from "./chicken";
import { FPS, SHOTS, ShotDef, camAt, V3, farmerWalk, chickenWalk, CRATE, PEDESTAL, FAIR } from "./story";

const FARMER: Outfit = { jacket: "#3f6fb5", pants: "#34508a", boots: "#5a3b2a", hat: "cap", cap: "#e0b24a", moustache: "#6b4a2b", build: "stout", skin: "#f5c9a0" };
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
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

type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean };

const stripes = () => ctex("tentStripes", 512, 256, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4ead6" : "#d2453b"; g.fillRect(i * 32, 0, 32, 256); }
});
const signTex = () => ctex("mikeSign", 1024, 384, (g) => {
  g.fillStyle = "#f6e3a8"; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = "#7a2b25"; g.lineWidth = 18; g.strokeRect(14, 14, 996, 356);
  g.fillStyle = "#b8322b"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 92px Georgia, serif"; g.fillText("¡MIKE!", 512, 120);
  g.font = "bold 70px Georgia, serif"; g.fillText("EL POLLO SIN CABEZA", 512, 262);
});
const corn = () => ctex("corn", 256, 256, (g) => {
  for (let i = 0; i < 26; i++) { const a = hh(i, 3) * 6.28, r = 20 + hh(i, 5) * 100; g.fillStyle = i % 3 ? "#f2c23a" : "#e7a925";
    g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.8, 9, 7, a, 0, 6.29); g.fill(); g.strokeStyle = "#7a4a12"; g.lineWidth = 2.5; g.stroke(); }
});
const flatQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const tm = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1));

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
  private blades = new THREE.Group();
  private flag: THREE.Mesh;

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

    // ---- static world ----
    const b = new Batch();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const dirt = lam("dirt", () => ({ color: "#c9a273" }));
    const wood = lam("wood", () => ({ map: beam() }));
    const barnM = lam("barn", () => ({ map: rep(planksHD(), 1, 1), color: "#d4523f" }));
    const trim = lam("trim", () => ({ color: "#f1ebdc" }));
    const roofM = lam("barnRoof", () => ({ map: roofHD("#6a4b46") }));
    const hill = lam("hill", () => ({ color: "#7fae5a" }));
    const pine = lam("pine", () => ({ color: "#2f6b47" }));
    const trunk = lam("trunk", () => ({ color: "#6b4a33" }));
    const rock = lam("rock", () => ({ color: "#8c88a3" }));
    const snow = lam("snow", () => ({ color: "#f3f5fb" }));
    const tent = lam("tent", () => ({ map: rep(stripes(), 3, 1) }));
    const tentTop = lam("tentTop", () => ({ color: "#d2453b" }));
    const stone = lam("pedestal", () => ({ map: stoneHD("pedHD") }));
    b.add(flatQuad(-900, 900, -900, 900, 450, 450), grass);
    const dg = new THREE.CircleGeometry(5.6, 40); dg.rotateX(-Math.PI / 2); b.add(dg, dirt, tm(0, 0.01, 0));
    const fg = new THREE.CircleGeometry(9, 40); fg.rotateX(-Math.PI / 2); b.add(fg, dirt, tm(FAIR[0], 0.01, FAIR[2] - 1));
    // corral fence: behind and to the left, open toward the farmhouse path and the cameras
    const deg = (d: number) => (d * Math.PI) / 180, R5 = 5.2;
    const fence = (a0: number, a1: number) => {
      const n = Math.round((a1 - a0) / 14);
      for (let i = 0; i <= n; i++) {
        const a = deg(a0 + ((a1 - a0) * i) / n), x = R5 * Math.cos(a), z = R5 * Math.sin(a);
        b.add(boxGeo(V(x - 0.07, 0, z - 0.07), V(x + 0.07, 1.25, z + 0.07)), wood);
        if (i < n) {
          const a2 = deg(a0 + ((a1 - a0) * (i + 1)) / n), x2 = R5 * Math.cos(a2), z2 = R5 * Math.sin(a2);
          for (const y of [0.55, 1.05]) {
            const len = Math.hypot(x2 - x, z2 - z), g = new THREE.BoxGeometry(len, 0.1, 0.05);
            b.add(g, wood, new THREE.Matrix4().compose(V((x + x2) / 2, y, (z + z2) / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.atan2(z2 - z, x2 - x), 0)), V(1, 1, 1)));
          }
        }
      }
    };
    fence(150, 292);
    // barn (red, white trim, gable roof along x)
    const bx0 = -12, bx1 = -6, bz0 = -12, bz1 = -6, bh = 4.6, ridge = 7.6;
    b.add(boxGeo(V(bx0, 0, bz0), V(bx1, bh, bz1), 2), barnM);
    const gable = new THREE.BufferGeometry();
    const gp = [bx0, bh, bz1, bx1, bh, bz1, (bx0 + bx1) / 2, ridge, bz1, bx1, bh, bz0, bx0, bh, bz0, (bx0 + bx1) / 2, ridge, bz0];
    gable.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3));
    gable.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
    gable.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.5, 0, 0, 1, 0, 0.5, 0.5], 2));
    b.add(gable, barnM);
    for (const s of [-1, 1]) {
      const xm = (bx0 + bx1) / 2, w = Math.hypot(3.2, ridge - bh), g = new THREE.BoxGeometry(w, 0.14, bz1 - bz0 + 0.8);
      const ang = Math.atan2(ridge - bh, 3.0);
      b.add(g, roofM, new THREE.Matrix4().compose(V(xm + s * 1.55, (bh + ridge) / 2 + 0.05, (bz0 + bz1) / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * -ang)), V(1, 1, 1)));
    }
    b.add(boxGeo(V(-10.2, 0, bz1), V(-7.8, 3.2, bz1 + 0.08)), lam("barnDoor", () => ({ map: rep(planksHD(), 1, 1), color: "#a33a2e" })));
    for (const [x0, y0, x1, y1] of [[-10.3, 0, -10.1, 3.3], [-7.9, 0, -7.7, 3.3], [-10.3, 3.2, -7.7, 3.4], [-10.2, 0.1, -7.8, 3.1]]) {
      if (x1 - x0 > 2) { const len = Math.hypot(2.4, 3.0), g = new THREE.BoxGeometry(len, 0.16, 0.06);
        b.add(g, trim, new THREE.Matrix4().compose(V(-9, 1.6, bz1 + 0.12), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.atan2(3.0, 2.4))), V(1, 1, 1))); continue; }
      b.add(boxGeo(V(x0, y0, bz1), V(x1, y1, bz1 + 0.1)), trim);
    }
    // hay bales by the barn, crate for the dropper scene
    for (const [x, z] of [[-5.2, -7.0], [-4.4, -6.2], [-4.9, -6.7]] as const) b.add(boxGeo(V(x - 0.55, 0, z - 0.35), V(x + 0.55, 0.55, z + 0.35)), lam("hay", () => ({ color: "#e3c062" })));
    b.add(boxGeo(V(CRATE[0] - 0.35, 0, CRATE[2] - 0.3), V(CRATE[0] + 0.35, 0.6, CRATE[2] + 0.3)), wood);
    // farmhouse
    try { house(b, 12, -13, 0, 7, 6, 7.5, 1, 0); } catch { b.add(boxGeo(V(9, 0, -16), V(15, 6, -10), 2), lam("houseW", () => ({ color: "#efe3c4" }))); }
    // windmill: tapered lattice tower + tail; blades are dynamic
    const tower = new THREE.CylinderGeometry(0.12, 0.7, 9, 4, 1, true); tower.rotateY(Math.PI / 4);
    b.add(tower, lam("millTower", () => ({ color: "#6f5a48", side: THREE.DoubleSide })), tm(4, 4.5, -19));
    b.add(boxGeo(V(3.85, 8.9, -19.2), V(4.15, 9.2, -17.8)), wood);
    b.add(boxGeo(V(3.95, 8.6, -21.4), V(4.05, 9.6, -19.2)), lam("vane", () => ({ color: "#d2453b" })));
    // pines, hills and the Rockies
    const pines: [number, number, number][] = [];
    for (let i = 0; i < 70; i++) {
      const a = hh(i, 1) * Math.PI * 2, r = 28 + hh(i, 2) * 70, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > -14 && Math.abs(x - 30) < 50) continue; // keep the camera side and the road to the fair clear
      pines.push([x, z, 4 + hh(i, 4) * 4]);
    }
    for (const [x, z, h] of pines) {
      b.add(new THREE.CylinderGeometry(0.18, 0.25, h * 0.25, 6), trunk, tm(x, h * 0.125, z));
      b.add(new THREE.ConeGeometry(h * 0.28, h * 0.8, 7), pine, tm(x, h * 0.25 + h * 0.4, z));
    }
    for (const [x, z, r] of [[-60, -110, 40], [30, -130, 55], [110, -90, 45], [-140, -60, 50], [150, 20, 45]] as const) {
      const g = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.32, 1); b.add(g, hill, tm(x, -2, z));
    }
    for (const [x, z, r, h] of [[-120, -380, 140, 150], [60, -420, 170, 190], [240, -360, 130, 130], [-300, -330, 120, 120]] as const) {
      b.add(new THREE.ConeGeometry(r, h, 7), rock, tm(x, h / 2 - 5, z));
      b.add(new THREE.ConeGeometry(r * 0.32, h * 0.32, 7), snow, tm(x, h - 5 - h * 0.16 + 0.5, z));
    }
    // the fair: striped tent, pedestal, sign, flag pole
    b.add(new THREE.CylinderGeometry(3.6, 3.6, 3.0, 24, 1, true), tent, tm(FAIR[0], 1.5, FAIR[2] - 7.5));
    b.add(new THREE.ConeGeometry(4.0, 2.6, 24), tentTop, tm(FAIR[0], 3.0 + 1.3, FAIR[2] - 7.5));
    b.add(boxGeo(V(PEDESTAL[0] - 0.5, 0, PEDESTAL[2] - 0.45), V(PEDESTAL[0] + 0.5, 0.9, PEDESTAL[2] + 0.45), 1), stone);
    for (const s of [-1, 1]) b.add(boxGeo(V(PEDESTAL[0] + s * 0.8 - 0.06, 0, PEDESTAL[2] - 0.9), V(PEDESTAL[0] + s * 0.8 + 0.06, 3.2, PEDESTAL[2] - 0.78)), wood);
    b.add(boxGeo(V(FAIR[0] + 4.9, 0, FAIR[2] - 4.05), V(FAIR[0] + 5.0, 6.2, FAIR[2] - 3.95)), wood);
    b.build(R);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.75), new THREE.MeshBasicMaterial({ map: signTex(), color: 0xe8e8e8 }));
    sign.position.set(PEDESTAL[0], 2.65, PEDESTAL[2] - 0.76); sign.layers.set(NOINK); R.add(sign);
    this.flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8, 10, 1), lam("pennantF", () => ({ color: "#f3d35a", side: THREE.DoubleSide })));
    this.flag.position.set(FAIR[0] + 5.65, 5.8, FAIR[2] - 4); R.add(this.flag);
    // windmill blades
    for (let k = 0; k < 6; k++) {
      const g = new THREE.BoxGeometry(0.28, 1.9, 0.04); g.translate(0, 1.15, 0);
      const m = new THREE.Mesh(g, lam("blade", () => ({ color: "#ece6d8" }))); m.rotation.z = (k / 6) * Math.PI * 2; m.castShadow = true; this.blades.add(m);
    }
    this.blades.position.set(4, 9.05, -17.7); R.add(this.blades);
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

  /** who stands where in shot id at frame f */
  private cast(id: number, f: number, camPos: THREE.Vector3, right: THREE.Vector3) {
    const t = f / FPS, places: Place[] = [], blobs: V3[] = [];
    const scr = (dx: number, dz: number) => (dx * right.x + dz * right.z < 0 ? -1 : 1);
    const farmer = (x: number, z: number, expr: Expr, prop: Prop, facing: -1 | 0 | 1, mode: "stand" | "stroll" = "stand", phase = 0, i = 1, mirror = false) => {
      const d = camPos.distanceTo(V(x, 1.2, z)), [w, h, k] = tier(d), blink = lidAt(f, i);
      const o = { expr, prop, facing, mode, phase: q(phase), blink, light: -2.3, seed: 3 };
      places.push({ key: `farmer|${w}|${JSON.stringify(o)}`, draw: (p) => bodyFront(p, FARMER, o), x, y: 0, z, mirror, size: [w, h, k] } as Place & { size: number[] });
      blobs.push([x, 0, z]);
    };
    const chick = (x: number, y: number, z: number, o: { phase?: number; peck?: number; proud?: number }, mirror: boolean) => {
      const d = camPos.distanceTo(V(x, y + 0.4, z)), [w, h, k] = tier(d);
      const oo = { phase: q(o.phase ?? 0), peck: q(o.peck ?? 0), proud: o.proud ?? 0 };
      places.push({ key: `chick|${w}|${JSON.stringify(oo)}`, draw: (p) => drawChicken(p, oo), x, y, z, mirror, size: [w, h, k] } as Place & { size: number[] });
      blobs.push([x, y, z]);
    };
    if (id === 1) chick(0, 0, 0, { proud: 1, peck: 0.04 * Math.sin(t * 2.2) }, false);
    if (id === 2) {
      const fw = farmerWalk(f), [x, , z] = fw.pos;
      if (f >= 225) farmer(x, z, "stern", ["axe", 0.05], scr(-5, 6) as -1 | 1, fw.walking ? "stroll" : "stand", fw.walking ? t * 1.0 : 0);
      chick(0, 0, 0, { peck: f > 300 ? 0.5 + 0.5 * Math.sin(t * 9) ** 2 * 0.6 : 0 }, false);
    }
    if (id === 3) {
      const cw = chickenWalk(f), [cx, , cz] = cw.pos;
      if (f < 468) {
        farmer(0.5, -1.6, f < 361 ? "neutral" : "shock", ["axe", 0.9], -1, "stand", 0, 1);
        chick(cx, 0, cz, { phase: cw.walking ? (t * 2.2) % 1 : 0, proud: cw.walking ? 0 : 0.6 }, true);
      } else {
        const pk = Math.max(0, Math.sin((t - 15.65) * 7.5)) ** 3;
        chick(cx, 0, cz, { peck: 0.15 + 0.85 * pk }, true);
      }
    }
    if (id === 4) {
      chick(CRATE[0], 0.6, CRATE[2], { proud: 0.3 }, false);
      farmer(CRATE[0] + 0.62, CRATE[2] + 0.3, f < 638 ? "smile" : "smile_closed", "dropper", 1, "stand", 0, 1, true);
    }
    if (id === 5) {
      chick(PEDESTAL[0], 0.9, PEDESTAL[2], { proud: 1, peck: 0.03 * Math.sin(t * 2) }, false);
      farmer(PEDESTAL[0] + 1.25, PEDESTAL[2] + 0.8, f < 885 ? "grin" : "laugh", f < 841 ? null : "money", -1, "stand", 0, 1);
      FOLK.slice(0, 5).forEach((o, i) => {
        const x = PEDESTAL[0] - 1.6 - i * 0.85, z = PEDESTAL[2] + 0.6 + (i % 2) * 0.25, d = camPos.distanceTo(V(x, 1.2, z)), [w, h, k] = tier(d);
        const oo = { expr: (i % 2 ? "shock" : "grin") as Expr, mode: "stand" as const, facing: 1 as const, blink: lidAt(f, i + 5), light: -2.3, seed: i + 4, look: 1 };
        places.push({ key: `folk${i}|${w}|${JSON.stringify(oo)}`, draw: (p) => bodyFront(p, o, oo), x, y: 0, z, size: [w, h, k] } as Place & { size: number[] });
        blobs.push([x, 0, z]);
      });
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
    this.blades.rotation.z = -t * 2.4;
    const fp = this.flag.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) { const u = (i % 11) / 10, y = i < 11 ? 0.4 : -0.4; fp.setXYZ(i, u * 1.4 - 0.7, y, 0.2 * u * Math.sin(t * 5 - u * 4)); }
    fp.needsUpdate = true;

    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const { places, blobs } = this.cast(id, f, cam.position, right);
    places.forEach((p, i) => {
      const a = this.actor(i), [w, h, k] = (p as Place & { size: number[] }).size;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      const sc2 = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = PROF_ON || L.actorShadow;
    });
    for (let i = places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    const fxl: { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number }[] = [];
    const cc = s.light === "golden" ? "#8a7f9c" : "#7b7f9c";
    for (const [x, y, z] of blobs) fxl.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.022, z, w: 0.55, h: 0.42 });
    if (id === 3 && f >= 468) fxl.push({ key: "corn", cw: 256, ch: 256, draw: (p) => { const im = corn().image as HTMLCanvasElement; p.g.drawImage(im, 0, 0); }, x: -0.8, y: 0.02, z: 1.0, w: 0.9, h: 0.7 });
    fxl.forEach((p, i) => {
      const e = this.fx(i);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(false); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(p.w, p.h, 1);
    });
    for (let i = fxl.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of this.actors) if (a.mesh.visible) a.bind();
    for (const e of this.fxs) if (e.mesh.visible) e.bind();
    return focus;
  }
}
