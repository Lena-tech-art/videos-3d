import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, conSello, EPOCA, Expr, Outfit, SKINS } from "../bridge/toon";
import { GRANJERO } from "../sello/personajes";

const FARMER: Outfit = GRANJERO;
type Cell = { l: string; o: Outfit; e?: Expr; walk?: number; side?: number; facing?: -1 | 0 | 1 };
const G = (o: Outfit, i: number): Outfit => ({ ...o, skin: o.skin ?? SKINS[i % 4] });
const ropa = (k: string, l: string, i: number): Cell => ({ l, o: G(EPOCA[k], i), e: "smile" });
const PAGES: Cell[][] = [
  [{ l: "Manga larga", o: FARMER, e: "smile" }, { l: "Manga corta", o: { ...FARMER, corta: true }, e: "smile" }, { l: "Rey", o: G({ ...EPOCA.rey, real: true }, 1), e: "smile" },
   ropa("caballero1800", "Caballero 1800", 0), ropa("campesino", "Campesino", 3), ropa("medieval", "Soldado medieval", 0),
   ropa("dama1800", "Dama 1800", 2), ropa("reina", "Reina", 1), ropa("campesina", "Campesina", 0)],
  [{ l: "Caminando 1", o: FARMER, e: "smile", walk: 0.25 }, { l: "Caminando 2", o: FARMER, e: "smile", walk: 0.75 }, { l: "Manga corta", o: { ...FARMER, corta: true }, e: "smile", walk: 0.25 },
   { l: "De lado, paso 1", o: FARMER, e: "smile", side: 0.02 }, { l: "De lado, paso 2", o: FARMER, e: "smile", side: 0.3 }, { l: "Manga corta de lado", o: { ...FARMER, corta: true }, e: "smile", side: 0.05 }],
  (["neutral", "grin", "laugh", "shock", "angry", "sly", "scared", "nervous", "stern"] as Expr[]).map((e, i) => ({ l: ["Normal", "Contento", "Risa", "Sorprendido", "Enojado", "Pícaro", "Asustado", "Nervioso", "Serio"][i], o: FARMER, e })),
  [{ l: "Gorra negra", o: FARMER, e: "smile" }, { l: "Gorra amarilla", o: { ...FARMER, cap: "#e0b24a" }, e: "smile" }],
];

export const Sello: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfe6f5"; g.fillRect(0, 0, 1080, 1920);
    const faces = f === 2, cols = f === 3 ? 2 : 3, cw = f === 3 ? 540 : 360, ch = faces || f === 0 ? 640 : f === 3 ? 1920 : 960;
    PAGES[f].forEach((c, i) => {
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, sc = faces ? 0.88 : f === 0 ? 0.61 : f === 3 ? 1.05 : 0.72;
      g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip();
      g.translate(x + cw / 2 - (faces ? 315 : 300) * sc, faces ? y + 330 - 480 * sc : y + (f === 0 ? 580 : f === 3 ? 1400 : 850) - 975 * sc); g.scale(sc, sc);
      const p = new Pen(g), o = conSello(c.o);
      if (c.side !== undefined) bodySide(p, o, { expr: c.e, phase: c.side, mode: "march", stride: 0.7, seed: 3 });
      else bodyFront(p, o, { expr: c.e, mode: c.walk !== undefined ? "stroll" : "stand", phase: c.walk ?? 0, seed: 3 });
      g.restore();
      if (faces) { g.fillStyle = "#ffffff"; g.fillRect(x + 70, y + ch - 56, cw - 140, 46); }
      g.fillStyle = "#241726"; g.font = "bold 32px sans-serif"; g.textAlign = "center"; g.fillText(c.l, x + cw / 2, y + ch - (faces || f === 0 ? 22 : f === 3 ? 420 : 50));
    });
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
