import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, getInputProps } from "remotion";
import { Pen, bodyFront, EPOCA, Outfit, Expr, SKINS } from "../bridge/toon";
import { drawBear } from "./bear";

export const BYRON: Outfit = { ...EPOCA.caballero1800, hat: "hair", hair: "#2a1d18", fringe: 0.33, jacket: "#232838", vest: "#f1efe6", pants: "#e6dcc4", moustache: undefined, skin: SKINS[1] };
export const PROFESOR: Outfit = { ...EPOCA.caballero1800, jacket: "#1d1b22", vest: "#f1efe6", pants: "#1d1b22", cape: "#1d1b22", hat: "mortarboard", hair: "#a8a8a8", brows: "#8a8a8a", moustache: undefined, skin: SKINS[0] };
export const ESTUDIANTE = (i: number): Outfit => ({ ...EPOCA.caballero1800, jacket: ["#5a3a2a", "#2f4a3a", "#4a3a5a"][i % 3], vest: "#f1efe6", pants: "#d9cdb0", cape: "#1d1b22", hat: "mortarboard", hair: ["#c98a4a", "#3a2a20", "#e2c27a"][i % 3], moustache: undefined, skin: SKINS[(i + 2) % 4] });

export const Personajes: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#f3ecdc"; g.fillRect(0, 0, 1080, 1920);
    const put = (x: number, y: number, sc: number, draw: (p: Pen) => void, label: string, lw: number) => {
      g.save(); g.translate(x, y); g.scale(sc, sc); draw(new Pen(g)); g.restore();
      g.fillStyle = "#241726"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(label, x + 300 * sc, y + 1000 * sc + 10 + lw);
    };
    const hum: [Outfit, Expr, string][] = (getInputProps() as { caras?: boolean }).caras
      ? [[BYRON, "sly", "Pícaro (actual)"], [{ ...BYRON, brows: undefined } as Outfit, "sly", "Pícaro sin cejas oscuras"], [BYRON, "grin", "Contento"]]
      : [[BYRON, "sly", "Lord Byron"], [PROFESOR, "stern", "Profesor"], [ESTUDIANTE(0), "scared", "Estudiante"]];
    hum.forEach(([o, e, l], i) => put(i * 360 - 30, 20, 0.7, (p) => bodyFront(p, o, { expr: e, mode: "stand", seed: i + 3 }), l, 20));
    put(20, 900, 0.85, (p) => drawBear(p, { walk: 0.15, mood: "happy" }), "Oso caminando", 50);
    put(540, 900, 0.85, (p) => drawBear(p, { mood: "sly", collar: true }), "Oso pícaro", 50);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
