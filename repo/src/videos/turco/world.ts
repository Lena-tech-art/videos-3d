// Mundo de "La máquina que le ganó a Napoleón". Basado en personajes3d/prueba/world.ts.
import * as THREE from "three";
import { PROF_ON, nieblaProf, CIELO_FRAG } from "../fondo/profundidad";
import { getInputProps } from "remotion";
import { V } from "../bridge/build";
import { cloudHD, ctex } from "../bridge/paint";
import { LIGHTS, LOOK, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { ESCENAS, animar } from "../epoca/scenes";
import { FPS, SHOTS, ShotDef, camAt, V3, maqAt, turcoAt, fichaAt, kempelenAt, emperatrizAt, nobleAt, franklinAt, napoleonAt, damaAt, caballeroAt, sillaAt, Estado } from "./story";
import { Cara3D, poseByron3D } from "../personajes3d/byron3d";
import { persona3D, PIELES } from "../personajes3d/piezas";
import { maquina3D, animarMaquina, sentar, brazo, silla3D, vela3D, Ficha } from "./maquina";

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
void V; void ({} as V3);
const MOON = new THREE.Vector3(-0.28, 0.42, -1).normalize();
export class World {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private scenes: THREE.Group[] = [];
  private maq = maquina3D();
  private silla = silla3D(0.42);
  private gente: { g: THREE.Group; at: (f: number) => Estado; vela?: THREE.Group }[] = [
    { g: persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#6a2a35", color2: "#f1efe6", pantalon: "#2a2a33", peinado: "rizado", pelo: "#ebe6dc", piel: PIELES[0], cara: "sly" }), at: kempelenAt },
    { g: persona3D({ cuerpo: "mujer", ropa: "vestido", color: "#2f3f7a", color2: "#e8dcc0", peinado: "mono", pelo: "#a8885a", sombrero: "corona", piel: PIELES[0], cara: "neutral" }), at: emperatrizAt },
    { g: persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#2f5a46", color2: "#f1efe6", pantalon: "#e8dcc0", peinado: "rizado", pelo: "#f1ede6", piel: PIELES[2], cara: "neutral" }), at: nobleAt },
    { g: persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#6b4a33", color2: "#efe6d0", pantalon: "#5a4632", peinado: "lados", pelo: "#dcd8d0", piel: PIELES[0], cara: "neutral" }), at: franklinAt },
    { g: persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#26346a", color2: "#f4f0e6", pantalon: "#f1ece0", zapatos: "#1d1b22", detalle: "#e8c45a", peinado: "corto", pelo: "#2a2220", sombrero: "bicornio", piel: PIELES[1], cara: "sly" }), at: napoleonAt },
    { g: persona3D({ cuerpo: "mujer", ropa: "vestido", color: "#c06a8a", color2: "#f3e6ea", peinado: "mono", pelo: "#6a4a2a", piel: PIELES[1], cara: "grin" }), at: damaAt },
    { g: persona3D({ cuerpo: "hombre", ropa: "chaqueta1800", color: "#4a3a5a", color2: "#efe6d0", pantalon: "#d9cdb0", peinado: "corto", pelo: "#3a2a20", piel: PIELES[3], cara: "neutral" }), at: caballeroAt },
  ];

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

    for (const p of this.gente) { p.g.scale.setScalar(0.8); R.add(p.g); }
    { const v = vela3D(); v.position.set(0, -0.02, 0.03); v.scale.setScalar(1 / 0.8 * 0.9); v.visible = false; (this.gente[0].g.userData.hands[1] as THREE.Group).add(v); this.gente[0].vela = v; }
    R.add(this.maq, this.silla);
    const hull: THREE.Object3D[] = [];
    for (const mdl of [this.maq, this.silla, ...this.gente.map((p) => p.g)]) mdl.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const mt = m.material as THREE.MeshBasicMaterial;
      if (mt.side === THREE.BackSide) { hull.push(m); return; }
      if (m.userData.face || m.userData.flame) { m.layers.set(NOINK); return; } });
    hull.forEach((h) => h.parent!.remove(h));
    ESCENAS.slice(0, 2).forEach((make, i) => { const g = new THREE.Group(); g.visible = false; make(g); this.scenes[i] = g; R.add(g); });
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.layers.isEnabled(NOINK)) { o.castShadow = true; o.receiveShadow = true; } });
    for (const mdl of [this.maq, this.silla, ...this.gente.map((p) => p.g)]) mdl.traverse((o) => { o.receiveShadow = false; });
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
  private pose(p: { g: THREE.Group; at: (f: number) => Estado; vela?: THREE.Group }, f: number) {
    const s = p.at(f), g = p.g;
    g.visible = s.vis; if (!s.vis) return;
    g.position.set(...s.pos); g.rotation.y = s.yaw;
    if (s.sit) sentar(g, s.t, { seat: s.sit.seat, lean: s.sit.lean, look: s.look, tilt: s.sit.tilt });
    else poseByron3D(g, s.t, s.walk, s.look, s.swing);
    for (const [i, x, z, codo] of s.brazos ?? []) brazo(g, i, x, z, codo);
    if (p.vela) p.vela.visible = !!s.vela;
    (g.userData.setCara as (c: Cara3D, b: boolean) => void)(s.cara, s.blink);
  }
  private cast(f: number) {
    const t = f / FPS, M = this.maq, u = M.userData, st = maqAt(f);
    M.position.set(...st.pos); M.rotation.y = st.yaw;
    (u.ladoDer as THREE.Group).visible = st.ladoDer; u.corte = !st.ladoDer;
    animarMaquina(M, t, st.abreIzq, st.abreDer);
    const E = u.escondido as THREE.Group; E.visible = st.esc.vis;
    if (st.esc.vis) {
      E.position.set(...st.esc.pos); E.rotation.y = st.esc.yaw;
      sentar(E, t, { seat: 0.1, sc: 0.5, lean: 0.5, tilt: -0.35 });
      brazo(E, 0, -1.9 - 0.5 * st.esc.palanca, 0.2, 1.4); brazo(E, 1, -0.9, 0.2, 1.5);
      (E.userData.setCara as (c: Cara3D, b: boolean) => void)(st.esc.cara, false);
    }
    const vd = u.velaDentro as THREE.Group; vd.visible = st.vela; vd.position.set(st.esc.pos[0] - 0.16, 0.08, st.esc.pos[2] + 0.12);
    // el Turco
    const T = u.turco as THREE.Group, tc = turcoAt(f);
    sentar(T, t, { seat: 0.72, lean: tc.lean, tilt: tc.tilt, look: tc.look });
    T.userData.torso.rotation.y = tc.torsoYaw;
    brazo(T, 0, mix(-0.55, -1.25, Math.max(tc.reach, tc.sweep)), mix(0.12, 0.3, tc.sweep), mix(0.9, 0.2, Math.max(tc.reach, tc.sweep)));
    brazo(T, 1, -0.55, 0.12, 0.95);
    (T.userData.setCara as (c: Cara3D, b: boolean) => void)("stern", false);
    (u.fichas as Ficha[]).forEach((fc, i) => { const s = fichaAt(i, f, fc.c, fc.r); fc.m.position.set(...s.p); fc.m.rotation.set(s.rx, s.ry, s.rz); });
    const si = sillaAt(f); this.silla.visible = si.vis; this.silla.position.set(...si.pos); this.silla.rotation.y = si.yaw;
    for (const p of this.gente) this.pose(p, f);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    this.scenes.forEach((g, i) => { g.visible = i === s.scene; }); animar(this.scenes[s.scene], t);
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
    if (PROF_ON) { nieblaProf(this.fog, s.light, untone, true); su.sunD.value.copy(sunDir); su.glowK.value = s.light === "night" ? 0 : s.light === "golden" ? 0.6 : 0.35; this.sun.shadow.radius = 5; }
    else { untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; }
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light !== "day";
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? new THREE.Color(3.2, 3.2, 2.8) : new THREE.Color(6.0, 4.4, 2.4));
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(s.light === "night" ? MOON : sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.6 : 1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light === "night" ? "golden" : s.light][i % 4]; m.visible = s.light !== "night";
    }
    this.cast(f);
    this.root.updateMatrixWorld(true);
    return focus;
  }
}
