// Fotos de prueba de Byron 3D. Cada fotograma es una foto distinta:
// 0-3 piernas finitas (frente, 3/4, perfil, espalda), 4-7 piernas gruesas, 8-13 caras, 14-15 caminando.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { byron3DFull, poseByron3D, Cara3D, Piernas } from "./byron3d";

const ANG = [0, 0.7, Math.PI / 2, Math.PI];
const CARAS: Cara3D[] = ["sly", "neutral", "grin", "shock", "angry", "scared"];
type Foto = { piernas: Piernas; ang: number; cara: Cara3D; walk: number; t: number; cerca: boolean };
export const fotoDe = (f: number): Foto => {
  if (f < 8) return { piernas: f < 4 ? "fina" : "gruesa", ang: ANG[f % 4], cara: "sly", walk: 0, t: 0, cerca: false };
  if (f < 14) return { piernas: "fina", ang: 0.25, cara: CARAS[f - 8], walk: 0, t: 0, cerca: true };
  return { piernas: f === 14 ? "fina" : "gruesa", ang: 0.9, cara: "grin", walk: 1, t: 0.16, cerca: false };
};

const Escena: React.FC<{ foto: Foto }> = ({ foto }) => {
  const { camera } = useThree();
  if (foto.cerca) { camera.position.set(0, 1.78, 2.9); camera.lookAt(0, 1.72, 0); } else { camera.position.set(0, 1.25, 6.4); camera.lookAt(0, 1.1, 0); }
  const root = React.useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight("#fff4e0", "#8a7a9c", 1.4));
    const d = new THREE.DirectionalLight("#ffffff", 2.2); d.position.set(-2, 4, 3); r.add(d);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshLambertMaterial({ color: "#d9c79e" })); fl.rotation.x = -Math.PI / 2; r.add(fl);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 30), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.005; r.add(sh);
    const b = byron3DFull({ piernas: foto.piernas, cara: foto.cara }); b.rotation.y = foto.ang; poseByron3D(b, foto.t, foto.walk); r.add(b);
    return r;
  }, [foto.piernas, foto.cara, foto.ang, foto.walk, foto.t]);
  return <primitive object={root} />;
};

export const Fotos3D: React.FC = () => {
  const foto = fotoDe(useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: "#e9e1cf" }}>
      <ThreeCanvas width={600} height={1000} camera={{ fov: 30, position: [0, 1.25, 6.4] }}>
        <Escena foto={foto} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
