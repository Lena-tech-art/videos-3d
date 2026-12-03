// Title + word-by-word subtitles over the finished 3D render, in the exact style of the videos-2d-animados skill
// (Fredoka 700, title in ink at the top safe line with a spring pop; subtitles in groups of 3 upper-case words,
// 28 px ink stroke, active word yellow, each word springs in).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, OffthreadVideo, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";

const W = 1080, H = 1920, FPS = 30, SAFE = { top: 220, bottom: 420, side: 80 }, INK = "#1E1E24";
const font = (px: number, w = 700) => `${w} ${px}px Fredoka, Nunito, sans-serif`;
const SPR = new Map<string, number>();
function spring(f: number, d = 10, k = 100) {
  if (f <= 0) return 0; const key = f + "|" + d + "|" + k; if (SPR.has(key)) return SPR.get(key)!;
  let x = 0, v = 0; const n = Math.ceil(f * 4), dt = 1 / (FPS * 4);
  for (let i = 0; i < n; i++) { const a = -k * (x - 1) - d * v; v += a * dt; x += v * dt; }
  SPR.set(key, x); return x;
}
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = String(text).split(/\s+/).filter(Boolean), lines: string[] = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur); return lines;
}
function withPop(ctx: CanvasRenderingContext2D, p: number, cx: number, cy: number, fn: () => void) {
  if (p <= 0.001) return; ctx.save(); ctx.globalAlpha *= Math.min(1, p * 2); ctx.translate(cx, cy); ctx.scale(p, p); ctx.translate(-cx, -cy); fn(); ctx.restore();
}
const TITLES: [number, number, string][] = [
  [0, 12.0, "Este pollo vivió sin cabeza"],
  [12.0, 24.85, "Y no es cuento: pasó en 1945"],
  [24.85, 99, "De cena a estrella de feria"],
];
const PHRASES: [number, number, string][] = [
  [0.1, 2.4, "a este pollo le cortaron la cabeza…"], [2.87, 4.94, "y vivió un año y medio más."],
  [5.58, 8.25, "colorado, 1945."], [8.95, 11.63, "un granjero sale con el hacha a buscar la cena."],
  [12.06, 13.62, "pero el pollo se levanta."], [13.95, 15.16, "y sigue caminando."], [15.65, 17.69, "al otro día, intenta picotear."],
  [18.09, 21.06, "resulta que el hacha no tocó la vena principal,"], [21.27, 24.52, "y la parte del cerebro que lo mantenía vivo quedó entera."],
  [24.9, 27.61, "se hizo famoso en ferias de todo el país."], [28.05, 29.17, "iba a ser la cena…"], [29.49, 31.43, "y terminó pagando las cuentas."],
];
function dibTitulo(ctx: CanvasRenderingContext2D, text: string, lf: number) {
  const maxW = W - SAFE.side * 2; let size = 110, lines: string[];
  for (;;) { ctx.font = font(size); lines = wrapText(ctx, text, maxW); const wide = Math.max(...lines.map((l) => ctx.measureText(l).width)); if ((lines.length <= 3 && wide <= maxW) || size <= 48) break; size -= 4; }
  const lh = size * 1.05, h = lines.length * lh, p = spring(lf, 10, 140);
  withPop(ctx, p, W / 2, SAFE.top + h / 2, () => { ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "top"; lines.forEach((l, i) => ctx.fillText(l, W / 2, SAFE.top + i * lh + size * 0.02)); });
}
function dibSubs(ctx: CanvasRenderingContext2D, ph: [number, number, string], t: number, yb: number) {
  const [a, b, text] = ph, pal = text.split(/\s+/).filter(Boolean);
  const util = Math.max(0.1, b - a), pes = pal.map((p) => p.length + 3), tot = pes.reduce((x, y) => x + y, 0);
  let acc = 0; const ini = pes.map((w) => { const v = (a + (acc / tot) * util) * FPS; acc += w; return v; });
  const lf = t * FPS; let act = -1; ini.forEach((v, i) => { if (lf >= v) act = i; }); if (act < 0) return;
  const g = Math.floor(act / 3), words = pal.slice(g * 3, g * 3 + 3).map((w) => w.toUpperCase()), maxW = W - SAFE.side * 2;
  let fs = 92; type Ln = { cur: { w: string; ww: number; k: number }[]; cw: number }; let lines: Ln[];
  for (;;) {
    ctx.font = font(fs); const sp = 38; lines = []; let cur: Ln["cur"] = [], cw = 0;
    words.forEach((w, k) => { const ww = ctx.measureText(w).width; if (cur.length && cw + sp + ww > maxW) { lines.push({ cur, cw }); cur = []; cw = 0; } cur.push({ w, ww, k }); cw += (cur.length > 1 ? sp : 0) + ww; });
    lines.push({ cur, cw });
    if ((lines.length <= 2 && lines.every((l) => l.cw <= maxW)) || fs <= 50) break; fs -= 4;
  }
  const lh = fs * 1.15; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.lineJoin = "round";
  lines.forEach((ln, li) => {
    const cy = yb - (lines.length - li - 0.5) * lh; let x = W / 2 - ln.cw / 2;
    ln.cur.forEach((o) => {
      const i = g * 3 + o.k, on = i === act;
      if (lf >= ini[i]) {
        const pr = spring(lf - ini[i], 12, 200), sc = 0.6 + 0.4 * pr, cx = x + o.ww / 2;
        ctx.save(); ctx.translate(cx, cy - (on ? 6 : 0)); ctx.scale(sc, sc); ctx.font = font(fs); ctx.lineWidth = 28; ctx.strokeStyle = INK;
        ctx.strokeText(o.w, -o.ww / 2, 0); ctx.fillStyle = on ? "#FFD93D" : "#FFFFFF"; ctx.fillText(o.w, -o.ww / 2, 0); ctx.restore();
      }
      x += o.ww + 38;
    });
  });
}

export const PolloTexto: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null);
  const yb = (getInputProps() as { yb?: number }).yb ?? H - SAFE.bottom;
  const [handle] = useState(() => delayRender("font"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const ff = new FontFace("Fredoka", `url(${staticFile("fredoka700.woff2")})`, { weight: "700" });
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); setReady(true); continueRender(handle); });
  }, [handle]);
  useLayoutEffect(() => {
    const c = ref.current; if (!c || !ready) return;
    const ctx = c.getContext("2d")!; ctx.clearRect(0, 0, W, H);
    const ti = TITLES.find(([a, b]) => t >= a && t < b); if (ti) dibTitulo(ctx, ti[2], f - Math.round(ti[0] * FPS));
    const ph = PHRASES.find(([a, b], i) => t >= a && t < Math.min(b + 0.35, PHRASES[i + 1]?.[0] ?? 99)); if (ph) dibSubs(ctx, ph, t, yb);
  }, [f, ready, t, yb]);
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("base.mp4")} muted />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
