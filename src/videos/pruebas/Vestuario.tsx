import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, EPOCA, Expr, Outfit, SKINS } from "../bridge/toon";

const NAMES: [string, string][] = [
  ["chino", "Túnica china"], ["china", "Túnica china (mujer)"], ["kimono", "Kimono"], ["samurai", "Samurái"],
  ["rey", "Rey"], ["reina", "Reina"], ["romano", "Soldado romano"], ["medieval", "Soldado medieval"],
  ["dama1800", "Dama del 1800"], ["princesa", "Princesa medieval"], ["campesino", "Campesino"], ["campesina", "Campesina"],
  ["caballero1800", "Caballero del 1800"], ["noble1700", "Noble del 1700"],
];
const EXPRS: [Expr, string, Partial<Outfit>][] = [
  ["angry", "Enojado", { hat: "hair", hair: "#3a2a20", brows: "#3a2a20", beard: "#3a2a20", beardStyle: "full", moustache: "#3a2a20" }],
  ["sly", "Pícaro", { hat: "hair", hair: "#1f1b24", beard: "#1f1b24", beardStyle: "goatee", moustache: "#1f1b24" }],
  ["scared", "Asustado", { hat: "hair", hair: "#c98a4a" }],
  ["neutral", "Barba de sabio", { hat: "hair", hair: "#d8d2c4", hairStyle: "knot", brows: "#d8d2c4", beard: "#e8e4da", beardStyle: "long", moustache: "#e8e4da" }],
];
const BASE: Outfit = { jacket: "#7a8a5a", pants: "#3b3f52", boots: "#4a3426" };

export const Vestuario: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#f3ecdc"; g.fillRect(0, 0, 1080, 1920);
    const cell = (i: number, cols: number, cw: number, ch: number, draw: (p: Pen) => void, label: string, sc: number, oy = 0) => {
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
      g.save(); g.translate(x + (cw - 600 * sc) / 2, y + 10 - oy * sc); g.scale(sc, sc);
      draw(new Pen(g)); g.restore();
      g.fillStyle = "#241726"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.fillText(label, x + cw / 2, y + ch - 14);
    };
    if (f === 0) NAMES.forEach(([k, l], i) => cell(i, 4, 270, 480, (p) => bodyFront(p, { ...EPOCA[k], skin: SKINS[i % 4] }, { expr: "smile", mode: "stand", seed: i + 3 }), l, 0.43));
    else EXPRS.forEach(([e, l, o], i) => cell(i, 2, 540, 960, (p) => bodyFront(p, { ...BASE, ...o, skin: SKINS[i % 4] }, { expr: e, mode: "stand", seed: i + 3, facing: i === 1 ? 1 : 0 }), l, 0.85, 0));
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
