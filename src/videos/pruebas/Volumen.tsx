// Pruebas de volumen para personajes: opción 1 (más sombreado en el dibujo) y opción 3 (3D con figuras simples).
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Pen, bodyFront } from "../bridge/toon";
import { BYRON } from "../byron/Personajes";

/** fila: Byron actual y Byron con sombreado extra */
export const VolumenPlano: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e9e1cf"; g.fillRect(0, 0, 1200, 1000);
    const draw = (ox: number, extra: boolean) => {
      const c = document.createElement("canvas"); c.width = 600; c.height = 1000;
      const x = c.getContext("2d")!;
      bodyFront(new Pen(x), BYRON, { expr: "sly", mode: "stand", seed: 4 } as never);
      if (extra) {
        x.globalCompositeOperation = "source-atop";
        // cabeza: esfera (sombra hacia abajo-derecha, brillo arriba-izquierda)
        x.save(); x.beginPath(); x.arc(300, 300, 136, 0, 7); x.clip();
        let gr = x.createRadialGradient(240, 220, 10, 290, 290, 175);
        gr.addColorStop(0, "rgba(255,255,255,0.32)"); gr.addColorStop(0.35, "rgba(255,255,255,0)"); gr.addColorStop(0.75, "rgba(60,30,70,0.10)"); gr.addColorStop(1, "rgba(60,30,70,0.42)");
        x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
        // cuerpo: cilindro (luz a la izquierda, sombra a la derecha) + sombra de la cabeza
        x.save(); x.beginPath(); x.rect(150, 425, 300, 330); x.clip();
        gr = x.createLinearGradient(170, 0, 430, 0);
        gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(0.35, "rgba(255,255,255,0)"); gr.addColorStop(0.7, "rgba(40,20,60,0.12)"); gr.addColorStop(1, "rgba(40,20,60,0.45)");
        x.fillStyle = gr; x.fillRect(0, 0, 600, 1000);
        gr = x.createRadialGradient(300, 430, 10, 300, 430, 150); gr.addColorStop(0, "rgba(40,20,60,0.38)"); gr.addColorStop(1, "rgba(40,20,60,0)");
        x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
        // piernas
        x.save(); x.beginPath(); x.rect(150, 755, 300, 245); x.clip();
        gr = x.createLinearGradient(220, 0, 380, 0); gr.addColorStop(0, "rgba(255,255,255,0.15)"); gr.addColorStop(1, "rgba(40,20,60,0.35)");
        x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
        x.globalCompositeOperation = "source-over";
      }
      g.drawImage(c, ox, 0);
    };
    draw(0, false); draw(600, true);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1200} height={1000} /></AbsoluteFill>;
};

// ---------- opción 3: figura 3D con primitivas, sombreado tipo caricatura y contorno de tinta ----------
const toonGrad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const M = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad });
const INKM = new THREE.MeshBasicMaterial({ color: "#241726", side: THREE.BackSide });
const part = (g: THREE.Group, geo: THREE.BufferGeometry, col: string, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, ink = 0.035) => {
  const m = new THREE.Mesh(geo, M(col)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); g.add(m);
  if (ink) { const o = new THREE.Mesh(geo, INKM); o.position.copy(m.position); o.rotation.copy(m.rotation); const t = ink * 0.4; o.scale.set(sx + t, sy + t, sz + t); g.add(o); }
  return m;
};
export const byron3D = () => {
  const g = new THREE.Group(), S = new THREE.SphereGeometry(1, 40, 28), Cy = new THREE.CylinderGeometry(1, 1, 1, 28), Cap = new THREE.CapsuleGeometry(1, 1, 8, 20);
  const skin = "#f5c9a0", coat = "#232838", hair = "#2a1d18";
  // piernas y botas
  for (const s of [-1, 1]) { part(g, Cy, "#e6dcc4", s * 0.13, 0.42, 0, 0.075, 0.62, 0.075); part(g, S, "#1d1b22", s * 0.13, 0.07, 0.05, 0.1, 0.07, 0.15); }
  // cuerpo (chaqueta), chaleco y corbatín
  part(g, Cap, coat, 0, 1.02, 0, 0.27, 0.3, 0.2);
  part(g, S, "#f1efe6", 0, 1.05, 0.13, 0.15, 0.3, 0.1, 0, 0, 0, 0.02);
  part(g, S, "#ffffff", 0, 1.33, 0.17, 0.08, 0.05, 0.05, 0, 0, 0, 0.015);
  for (const y of [0.98, 1.08, 1.18]) part(g, S, "#e8c45a", 0, y, 0.23, 0.018, 0.018, 0.018, 0, 0, 0, 0);
  // brazos y manos
  for (const s of [-1, 1]) { part(g, Cap, coat, s * 0.33, 1.0, 0, 0.065, 0.28, 0.065, 0, 0, s * 0.12); part(g, S, skin, s * 0.37, 0.76, 0, 0.06, 0.06, 0.06); }
  // cabeza grande
  const hy = 1.78;
  part(g, S, skin, 0, hy, 0, 0.44, 0.42, 0.4);
  // pelo: casquete
  part(g, new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, hy + 0.01, -0.01, 0.46, 0.45, 0.43, -0.25, 0, 0);
  // ojos pícaros (párpados a media asta) y sonrisa
  for (const s of [-1, 1]) {
    part(g, S, "#241726", s * 0.14, hy - 0.01, 0.355, 0.05, 0.055, 0.03, 0, 0, 0, 0);
    part(g, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), skin, s * 0.14, hy - 0.005, 0.36, 0.062, 0.05, 0.04, 0.1, 0, 0, 0.015);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 20, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: "#241726" }));
  smile.position.set(0.02, hy - 0.13, 0.38); smile.rotation.z = Math.PI * 1.1; g.add(smile);
  return g;
};
const Escena: React.FC<{ ang: number }> = ({ ang }) => {
  const root = React.useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight("#fff4e0", "#8a7a9c", 1.4));
    const d = new THREE.DirectionalLight("#ffffff", 2.2); d.position.set(-2, 4, 3); r.add(d);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshToonMaterial({ color: "#d9c79e", gradientMap: toonGrad })); fl.rotation.x = -Math.PI / 2; r.add(fl);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.4, 30), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.005; r.add(sh);
    const b = byron3D(); b.rotation.y = ang; r.add(b);
    return r;
  }, [ang]);
  return <primitive object={root} />;
};
export const Volumen3D: React.FC = () => {
  const ang = (getInputProps() as { ang?: number }).ang ?? 0.35;
  return (
    <AbsoluteFill style={{ background: "#e9e1cf" }}>
      <ThreeCanvas width={600} height={1000} camera={{ fov: 30, position: [0, 1.25, 6.2] }} onCreated={({ camera }) => camera.lookAt(0, 1.12, 0)}>
        <Escena ang={ang} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
