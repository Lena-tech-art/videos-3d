// Fotos de la fase 3: cada fotograma es una foto (600x1000).
// 0-19 profesor y 3 estudiantes (frente, perfil, espalda, cara, caminando); 20-37 ropas (frente y espalda);
// 38-41 ropas caminando; 42-48 peinados; 49-52 barbas; 53-60 sombreros.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { persona3D, posePersona3D, Persona3D, PROFESOR_3D, ESTUDIANTE_3D, Peinado, Barba, Sombrero } from "./piezas";
import { Objeto3D } from "./byron3d";

type Foto = { p: Persona3D; ang: number; walk?: number; t?: number; cerca?: boolean; obj?: Objeto3D; nombre: string };
const VIDEO: [Persona3D, string][] = [[PROFESOR_3D, "Profesor"], [ESTUDIANTE_3D(0), "Estudiante 1"], [ESTUDIANTE_3D(1), "Estudiante 2"], [ESTUDIANTE_3D(2), "Estudiante 3"]];
const ROPAS: [Persona3D, string][] = [
  [{ cuerpo: "hombre", ropa: "toga", peinado: "corto", pelo: "#5a3b2a", cara: "neutral" }, "Toga"],
  [{ cuerpo: "hombre", ropa: "chaqueta1800", color: "#2c3550", color2: "#b8963a", pantalon: "#c9b48a", peinado: "corto", pelo: "#4a3020", sombrero: "copa", barba: "bigote", cara: "sly" }, "Chaqueta de 1800"],
  [{ cuerpo: "hombre", ropa: "tunica", peinado: "rizado", pelo: "#5a3b2a", barba: "completa", cara: "grin" }, "Túnica"],
  [{ cuerpo: "mujer", ropa: "vestido", peinado: "mono", pelo: "#6b4a2b", cara: "grin" }, "Vestido de dama"],
  [{ cuerpo: "hombre", ropa: "armadura", peinado: "corto", pelo: "#8a5a34", sombrero: "yelmo", barba: "chivo", cara: "stern" }, "Armadura"],
  [{ cuerpo: "hombre", ropa: "campesino", peinado: "corto", pelo: "#5a3b2a", sombrero: "paja", barba: "completa", piel: "#f5c9a0", cara: "grin" }, "Campesino"],
  [{ cuerpo: "mujer", ropa: "campesino", peinado: "largo", pelo: "#8a5a34", sombrero: "panuelo", cara: "neutral" }, "Campesina"],
  [{ cuerpo: "nino", ropa: "campesino", peinado: "rizado", pelo: "#c98a4a", cara: "grin" }, "Niño"],
  [{ cuerpo: "nina", ropa: "vestido", color: "#f2a7c0", detalle: "#ffffff", peinado: "trenzas", pelo: "#e3b55a", cara: "grin" }, "Niña"],
];
const HOMBRE: Persona3D = { cuerpo: "hombre", ropa: "chaqueta1800", peinado: "corto", pelo: "#5a3b2a", cara: "neutral" };
const PEIN: [Peinado, Persona3D["cuerpo"], string][] = [["byron", "hombre", "#2a1d18"], ["corto", "hombre", "#5a3b2a"], ["lados", "hombre", "#a8a8a8"], ["rizado", "hombre", "#3a2a20"], ["mono", "mujer", "#6b4a2b"], ["largo", "mujer", "#c98a4a"], ["trenzas", "nina", "#e3b55a"]];
const BARB: Barba[] = ["bigote", "chivo", "completa", "larga"];
const SOMB: [Sombrero, Persona3D["cuerpo"]][] = [["birrete", "hombre"], ["copa", "hombre"], ["bicornio", "hombre"], ["paja", "hombre"], ["yelmo", "hombre"], ["corona", "hombre"], ["cofia", "mujer"], ["panuelo", "mujer"]];

export const FOTOS: Foto[] = [
  ...VIDEO.flatMap(([p, n], i): Foto[] => [
    { p, ang: 0.35, nombre: n + " frente" }, { p, ang: Math.PI / 2, nombre: n + " perfil" }, { p, ang: Math.PI, nombre: n + " espalda" },
    { p, ang: 0.25, cerca: true, nombre: n + " cara" }, { p, ang: 0.9, walk: 1, t: 0.16, obj: i ? "libro" : "pergamino", nombre: n + " caminando" }]),
  ...ROPAS.flatMap(([p, n]): Foto[] => [{ p, ang: 0.35, nombre: n }, { p, ang: Math.PI - 0.35, nombre: n + " espalda" }]),
  ...[0, 3, 4, 6].map((i): Foto => ({ p: ROPAS[i][0], ang: 0.9, walk: 1, t: 0.16, nombre: ROPAS[i][1] + " caminando" })),
  ...PEIN.map(([pe, cu, pelo]): Foto => ({ p: { ...HOMBRE, cuerpo: cu, ropa: cu === "hombre" ? "chaqueta1800" : "vestido", peinado: pe, pelo }, ang: 0.45, cerca: true, nombre: "Peinado " + pe })),
  ...BARB.map((ba): Foto => ({ p: { ...HOMBRE, barba: ba, pelo: "#6b4a2b" }, ang: 0.3, cerca: true, nombre: "Barba " + ba })),
  ...SOMB.map(([so, cu]): Foto => ({ p: { ...HOMBRE, cuerpo: cu, ropa: cu === "hombre" ? "chaqueta1800" : "vestido", peinado: cu === "hombre" ? "corto" : "mono", sombrero: so, barba: so === "corona" ? "completa" : null, pelo: "#8a5a34" }, ang: 0.4, cerca: true, nombre: "Sombrero " + so })),
];

const Escena: React.FC<{ foto: Foto }> = ({ foto }) => {
  const { camera } = useThree();
  const root = React.useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight("#fff4e0", "#8a7a9c", 1.4));
    const d = new THREE.DirectionalLight("#ffffff", 2.2); d.position.set(-2, 4, 3); r.add(d);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshLambertMaterial({ color: "#d9c79e" })); fl.rotation.x = -Math.PI / 2; r.add(fl);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 30), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.005; r.add(sh);
    const b = persona3D(foto.p); b.rotation.y = foto.ang;
    if (foto.obj) (b.userData.setObjeto as (m: 0 | 1, o: Objeto3D) => void)(0, foto.obj);
    posePersona3D(b, foto.t ?? 0, foto.walk ?? 0); r.add(b);
    return r;
  }, [foto]);
  const alto = root.children[4].userData.alto as number, hy = alto - 0.42;
  if (foto.cerca) { camera.position.set(0, hy + 0.08, 4.2); camera.lookAt(0, hy - 0.02, 0); } else { camera.position.set(0, 1.25, 6.4); camera.lookAt(0, 1.1, 0); }
  return <primitive object={root} />;
};

export const Piezas3D: React.FC = () => {
  const foto = FOTOS[Math.min(useCurrentFrame(), FOTOS.length - 1)];
  return (
    <AbsoluteFill style={{ background: "#e9e1cf" }}>
      <ThreeCanvas width={600} height={1000} camera={{ fov: 30, position: [0, 1.25, 6.4] }}>
        <Escena foto={foto} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
export const PIEZAS3D_FRAMES = FOTOS.length;
