// Fotos de prueba del oso 3D (900x900). Cada fotograma es una foto:
// 0-3 cuerpo (frente, 3/4, perfil, espalda), 4-6 caras de cerca (contenta, pícara, parpadeo), 7-10 caminando,
// 11 con birrete, 12 cara con birrete, 13 Byron con el oso de la cadena.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { oso3D, poseOso3D, cadena3D, tenderCadena, CaraOso } from "./oso3d";
import { byron3DFull, poseByron3D } from "./byron3d";

export const OSO_FOTOS = 14;
type Foto = { ang: number; cara: CaraOso; blink?: boolean; walk: number; t: number; cam: "cuerpo" | "cerca" | "dos"; birrete?: boolean };
const fotoDe = (f: number): Foto => {
  if (f < 4) return { ang: [0, 0.75, Math.PI / 2, Math.PI][f], cara: "contenta", walk: 0, t: 0, cam: "cuerpo" };
  if (f < 7) return { ang: 0.35, cara: f === 5 ? "picara" : "contenta", blink: f === 6, walk: 0, t: 0, cam: "cerca" };
  if (f < 11) return { ang: Math.PI / 2, cara: "contenta", walk: 1, t: (f - 7) * 0.2, cam: "cuerpo" };
  if (f < 13) return { ang: f === 11 ? 0.75 : 0.35, cara: f === 11 ? "contenta" : "picara", walk: 0, t: 0, cam: f === 11 ? "cuerpo" : "cerca", birrete: true };
  return { ang: 0, cara: "picara", walk: 0, t: 0, cam: "dos" };
};

const Escena: React.FC<{ foto: Foto; f: number }> = ({ foto, f }) => {
  const { camera } = useThree();
  if (foto.cam === "cerca") { camera.position.set(0.55, 1.05, 2.75); camera.lookAt(0.27, 0.98, 0.65); }
  else if (foto.cam === "dos") { camera.position.set(0.3, 1.3, 6.4); camera.lookAt(0.1, 0.9, 0); }
  else { camera.position.set(0, 1.1, 5.4); camera.lookAt(0, 0.68, 0); }
  const root = React.useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight("#fff4e0", "#8a7a9c", 1.4));
    const d = new THREE.DirectionalLight("#ffffff", 2.2); d.position.set(-2, 4, 3); r.add(d);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshLambertMaterial({ color: "#d9c79e" })); fl.rotation.x = -Math.PI / 2; r.add(fl);
    const oso = oso3D({ cara: foto.cara, birrete: foto.birrete });
    (oso.userData.setCara as (c: CaraOso, b: boolean) => void)(foto.cara, !!foto.blink);
    poseOso3D(oso, foto.t, foto.walk);
    if (foto.cam === "dos") {
      const by = byron3DFull({ cara: "grin" }); by.position.set(-0.75, 0, 0.1); by.rotation.y = 0.25; r.add(by);
      by.userData.setObjeto(1, "cadena"); (by.userData.objs.cadena as THREE.Group).visible = false; poseByron3D(by, 0, 0);
      oso.position.set(0.55, 0, -0.45); oso.rotation.y = -0.1; r.add(oso);
      r.updateMatrixWorld(true);
      const ch = cadena3D(1.0); r.add(ch);
      tenderCadena(ch, (by.userData.hands[1] as THREE.Object3D).getWorldPosition(new THREE.Vector3()), (oso.userData.ring as THREE.Object3D).getWorldPosition(new THREE.Vector3()));
    } else { oso.rotation.y = foto.ang; r.add(oso); }
    return r;
  }, [f]);
  return <primitive object={root} />;
};

export const OsoFotos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#e9e1cf" }}>
      <ThreeCanvas width={900} height={900} camera={{ fov: 30, position: [0, 1.1, 5.4] }}>
        <Escena foto={fotoDe(f)} f={f} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
