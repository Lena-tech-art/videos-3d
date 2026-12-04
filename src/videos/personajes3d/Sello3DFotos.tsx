// Fotos del diseño nuevo en 3D (600x1000, una por fotograma).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { persona3D, Persona3D, PROFESOR_3D, ESTUDIANTE_3D } from "./piezas";
import { granjero3D, poseSello3D, CaraSello } from "./sello3d";

type Foto = { ang: number; walk?: number; t?: number; look?: number; cerca?: boolean; cara?: CaraSello; corta?: boolean; p?: Persona3D };
const CARAS: CaraSello[] = ["normal", "contento", "risa", "sorprendido", "enojado", "picaro", "asustado", "nervioso", "serio"];
export const ELENCO: [string, Persona3D][] = ([
  ["Byron", { cuerpo: "hombre", ropa: "chaqueta1800", peinado: "byron", pelo: "#2a1d18", cara: "sly" }],
  ["Profesor", PROFESOR_3D], ["Estudiante 1", ESTUDIANTE_3D(0)], ["Estudiante 2", ESTUDIANTE_3D(1)], ["Estudiante 3", ESTUDIANTE_3D(2)],
  ["Toga", { cuerpo: "hombre", ropa: "toga", peinado: "corto", pelo: "#5a3b2a", cara: "neutral" }],
  ["Chaqueta de 1800", { cuerpo: "hombre", ropa: "chaqueta1800", color: "#2c3550", color2: "#b8963a", pantalon: "#c9b48a", peinado: "corto", pelo: "#4a3020", sombrero: "copa", barba: "bigote", cara: "sly" }],
  ["Túnica", { cuerpo: "hombre", ropa: "tunica", peinado: "rizado", pelo: "#5a3b2a", barba: "completa", cara: "grin" }],
  ["Dama", { cuerpo: "mujer", ropa: "vestido", peinado: "mono", pelo: "#6b4a2b", cara: "grin" }],
  ["Armadura", { cuerpo: "hombre", ropa: "armadura", peinado: "corto", pelo: "#8a5a34", sombrero: "yelmo", barba: "chivo", cara: "stern" }],
  ["Campesino", { cuerpo: "hombre", ropa: "campesino", peinado: "corto", pelo: "#5a3b2a", sombrero: "paja", barba: "completa", cara: "grin" }],
  ["Campesina", { cuerpo: "mujer", ropa: "campesino", peinado: "largo", pelo: "#8a5a34", sombrero: "panuelo", cara: "neutral" }],
  ["Niño", { cuerpo: "nino", ropa: "campesino", peinado: "rizado", pelo: "#c98a4a", cara: "grin" }],
  ["Niña", { cuerpo: "nina", ropa: "vestido", color: "#f2a7c0", detalle: "#ffffff", peinado: "trenzas", pelo: "#e3b55a", cara: "grin" }],
] as [string, Persona3D][]).map(([n, p]) => [n, { ...p, sello: true }]);
export const SELLO3D_FOTOS: Foto[] = [
  { ang: 0 }, { ang: 0.45 }, { ang: Math.PI / 2, look: -0.85 }, { ang: Math.PI }, { ang: 0.3, corta: true },
  { ang: 0.25, walk: 1, t: 0.16 }, { ang: 0.8, walk: 1, t: 0.4 }, { ang: Math.PI / 2, walk: 1, t: 0.16, look: -0.85 }, { ang: Math.PI - 0.5, walk: 1, t: 0.16 },
  ...CARAS.map((cara): Foto => ({ ang: 0.12, cerca: true, cara })),
  // desde la foto 18: cada personaje de frente, de lado, de espalda y caminando
  ...ELENCO.flatMap(([, p]): Foto[] => [{ p, ang: 0.3 }, { p, ang: Math.PI / 2, look: -0.85 }, { p, ang: Math.PI }, { p, ang: 0.8, walk: 1, t: 0.4 }]),
];
const Escena: React.FC<{ foto: Foto }> = ({ foto }) => {
  const { camera } = useThree();
  const root = React.useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight("#fff4e0", "#8a7a9c", 1.5));
    const d = new THREE.DirectionalLight("#ffffff", 1.9); d.position.set(-2, 4, 3); r.add(d);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.002; r.add(sh);
    const b = foto.p ? persona3D(foto.p) : granjero3D({ cara: foto.cara, corta: foto.corta }); b.rotation.y = foto.ang; b.position.y = 0.07;
    poseSello3D(b, foto.t ?? 0, foto.walk ?? 0, foto.look ?? 0); r.add(b);
    return r;
  }, [foto]);
  if (foto.cerca) { camera.position.set(0, 1.85, 4.2); camera.lookAt(0, 1.75, 0); } else { camera.position.set(0, 1.55, 6.4); camera.lookAt(0, 1.18, 0); }
  camera.updateMatrixWorld();
  return <primitive object={root} />;
};
export const Sello3DFotos: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SELLO3D_FOTOS.length - 1);
  return (
    <AbsoluteFill style={{ background: "#cfe6f4" }}>
      <ThreeCanvas flat width={600} height={1000} camera={{ fov: 30, position: [0, 1.55, 6.4] }}>
        <Escena key={f} foto={SELLO3D_FOTOS[f]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
