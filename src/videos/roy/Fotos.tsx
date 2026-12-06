import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, Expr } from "../bridge/toon";
import { ROY, sombrero } from "./pj";
export const RoyFotos: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfe6f5"; g.fillRect(0, 0, 1080, 1920);
    const cells: ((p: Pen) => void)[] = [
      (p) => bodyFront(p, ROY, { expr: "feliz" as Expr, seed: 3 }),
      (p) => bodyFront(p, ROY, { expr: "angry" as Expr, facing: -1, wave: 0.9, seed: 3 } as never),
      (p) => bodySide(p, ROY, { expr: "smile" as Expr, mode: "stand", seed: 3 }),
      (p) => bodyFront(p, ROY, { expr: "shock" as Expr, facing: 1, wave: 0.6, seed: 3 } as never),
    ];
    cells.forEach((d, i) => {
      const x = (i % 2) * 540, y = Math.floor(i / 2) * 960, sc = 0.9;
      g.save(); g.translate(x, y + 20); g.scale(sc, sc);
      g.strokeStyle = "rgba(0,0,0,0.2)"; g.lineWidth = 1; g.font = "18px sans-serif"; g.fillStyle = "#000";
      for (let k = 0; k <= 1000; k += 100) { g.beginPath(); g.moveTo(0, k); g.lineTo(600, k); g.stroke(); g.fillText(String(k), 2, k - 2); }
      for (let k = 0; k <= 600; k += 100) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 1000); g.stroke(); g.fillText(String(k), k + 2, 18); }
      (globalThis as any).__royLog = true; const pen = new Pen(g); d(pen); sombrero(g, i === 2 ? 22 : 0); g.restore();
    });
    void f;
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
