import * as THREE from "three";
import { getInputProps } from "remotion";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { NOINK } from "../../bridge/ink";

export const CGI = !!(getInputProps() as { cgi?: boolean }).cgi;

let ruido: THREE.CanvasTexture | null = null;
const textura = () => {
  if (ruido) return ruido;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 150 + Math.random() * 70; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  ruido = new THREE.CanvasTexture(c); ruido.wrapS = ruido.wrapT = THREE.RepeatWrapping; ruido.repeat.set(6, 6);
  return ruido;
};

const cache = new Map<string, THREE.Material>();
const convertir = (m: THREE.Material, tela: boolean) => {
  const k = m.uuid + (tela ? "t" : "");
  let r = cache.get(k);
  if (r) return r;
  const s = m as THREE.MeshLambertMaterial;
  const p: THREE.MeshStandardMaterialParameters = { color: s.color, map: s.map, roughness: 0.82, metalness: 0, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, side: s.side, vertexColors: s.vertexColors };
  let piel = false;
  if (tela && s.color) { const q = { h: 0, s: 0, l: 0 }; s.color.getHSL(q, THREE.SRGBColorSpace); piel = q.h > 0.02 && q.h < 0.13 && q.l > 0.6; }
  if (piel) { tela = false; p.roughness = 0.6; p.emissive = s.color.clone().multiplyScalar(0.14); }
  if (tela) { p.bumpMap = textura(); p.bumpScale = 0.6; p.roughnessMap = textura(); p.roughness = 0.9; }
  const hex = s.color ? s.color.getHex() : 0;
  if (hex === 0xe8c45a || hex === 0xd4a838 || hex === 0xc9a227) { p.metalness = 0.7; p.roughness = 0.35; }
  if (s.color && !tela && !piel) { const hsl = { h: 0, s: 0, l: 0 }; s.color.getHSL(hsl); if (hsl.h > 0.2 && hsl.h < 0.45) { p.color = new THREE.Color("#6e8a52"); p.map = null; p.bumpMap = textura(); p.bumpScale = 1.2; p.roughness = 0.95; }; }
  if (!tela && !piel && s.map && s.color && s.color.getHex() === 0xffffff) p.color = new THREE.Color("#e2e7f0");
  r = new THREE.MeshStandardMaterial(p);
  if ((s as unknown as THREE.MeshPhongMaterial).isMeshPhongMaterial) { (r as THREE.MeshStandardMaterial).metalness = 0.6; (r as THREE.MeshStandardMaterial).roughness = 0.4; }
  cache.set(k, r); return r;
};

/** Cambia el mundo al look CGI: materiales con luz física, textura suave en los personajes y sombras sobre ellos. */
export function aCGI(root: THREE.Object3D, personajes: THREE.Object3D[]) {
  const enPj = new Set<THREE.Object3D>();
  for (const p of personajes) p.traverse((o) => enPj.add(o));
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || o.layers.mask === 1 << NOINK) return;
    const mt = m.material as THREE.Material;
    if (Array.isArray(mt)) return;
    const ok = (mt as THREE.MeshLambertMaterial).isMeshLambertMaterial || (mt as THREE.MeshToonMaterial).isMeshToonMaterial || (mt as THREE.MeshPhongMaterial).isMeshPhongMaterial;
    if (!ok) return;
    m.material = convertir(mt, enPj.has(o));
    if (enPj.has(o)) { m.receiveShadow = true; m.castShadow = true; }
  });
}

let envListo = false;
export function ambienteCGI(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  if (envListo && scene.environment) return;
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.18;
  envListo = true;
}
