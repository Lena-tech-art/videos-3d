// Títulos y subtítulos de los videos nuevos, dentro de la zona segura, encima de public/base.mp4.
// Uso en el Overlay de un video nuevo:  export const XTexto = () => <Textos titles={TITLES} phrases={PHRASES} />;
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { CX, ZONA } from "./zona";
import { FX, pulso, efectosFondo, campanita, transicion, trAB, mascaraAB, rasgadoPts, rasgadoMov } from "./Efectos";

const W = 1080, H = 1920, FPS = 30, INK = "#1E1E24";
const MAXT = 744, MAXS = W - ZONA.left - ZONA.right; // MAXT deja sitio para el borde del título
const TAM_TITULO = 84, TAM_SUB = 76, ESP = 32;
/** [inicio s, fin s, texto, claro (blanco con borde)] */
export type Titulo = [number, number, string, boolean?];
/** [inicio s, fin s, frase] */
export type Frase = [number, number, string];

const font = (px: number) => `700 ${px}px Fredoka, Nunito, sans-serif`;
function spring(f: number, d = 10, k = 100) {
  if (f <= 0) return 0;
  let x = 0, v = 0; const n = Math.ceil(f * 4), dt = 1 / (FPS * 4);
  for (let i = 0; i < n; i++) { const a = -k * (x - 1) - d * v; v += a * dt; x += v * dt; }
  return x;
}
function wrap(ctx: CanvasRenderingContext2D, text: string) {
  const lines: string[] = []; let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width <= MAXT || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur); return lines;
}
function titulo(ctx: CanvasRenderingContext2D, text: string, lf: number, claro: boolean, extra = 0) {
  let size = TAM_TITULO, lines: string[];
  for (;;) { ctx.font = font(size); lines = wrap(ctx, text); if ((lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= MAXT)) || size <= 48) break; size -= 4; }
  const lh = size * 1.05, h = lines.length * lh, p = spring(lf, 10, 140) * (1 + extra), cy = ZONA.top + h / 2;
  if (p <= 0.001) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, p * 2); ctx.translate(CX, cy); ctx.scale(p, p); ctx.translate(-CX, -cy);
  ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.lineJoin = "round";
  lines.forEach((l, i) => {
    const y = ZONA.top + i * lh + size * 0.02;
    if (claro) { ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText(l, CX, y); }
    ctx.fillStyle = claro ? "#FFFFFF" : INK; ctx.fillText(l, CX, y);
  });
  ctx.restore();
}
function subs(ctx: CanvasRenderingContext2D, [a, b, text]: Frase, t: number) {
  const pal = text.replace(/[.…]/g, "").split(/\s+/).filter(Boolean);
  const pes = pal.map((p) => p.length + 3), tot = pes.reduce((x, y) => x + y, 0);
  let acc = 0; const ini = pes.map((w) => { const v = (a + (acc / tot) * Math.max(0.1, b - a)) * FPS; acc += w; return v; });
  const lf = t * FPS; let act = -1; ini.forEach((v, i) => { if (lf >= v) act = i; }); if (act < 0) return;
  ctx.font = font(TAM_SUB);
  const ancho = (g: number[]) => g.reduce((x, j) => x + ctx.measureText(pal[j].toUpperCase()).width, 0) + ESP * (g.length - 1);
  const grupos: number[][] = []; let cur: number[] = [];
  pal.forEach((_, i) => { if (cur.length && (cur.length >= 3 || ancho([...cur, i]) > MAXS)) { grupos.push(cur); cur = [i]; } else cur.push(i); });
  grupos.push(cur);
  const g = grupos.find((x) => x.includes(act))!;
  let fs = TAM_SUB; while (ancho(g) > MAXS && fs > 50) { fs -= 4; ctx.font = font(fs); } // solo una palabra larguísima
  const cy = H - ZONA.bottom - (fs * 1.15) / 2; let x = CX - ancho(g) / 2;
  ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.lineJoin = "round";
  for (const i of g) {
    const w = pal[i].toUpperCase(), ww = ctx.measureText(w).width, on = i === act;
    if (lf >= ini[i]) {
      const sc = 0.6 + 0.4 * spring(lf - ini[i], 12, 200);
      ctx.save(); ctx.translate(x + ww / 2, cy - (on ? 6 : 0)); ctx.scale(sc, sc); ctx.font = font(fs); ctx.lineWidth = 23; ctx.strokeStyle = INK;
      ctx.strokeText(w, -ww / 2, 0); ctx.fillStyle = on ? "#FFD93D" : "#FFFFFF"; ctx.fillText(w, -ww / 2, 0); ctx.restore();
    }
    x += ww + ESP;
  }
}
// fx (opcional, desde el 11 dic. 2026): efectos visuales de efectos.json (ver Efectos.ts); sin fx el video se ve como antes
export const Textos: React.FC<{ titles: Titulo[]; phrases: Frase[]; fx?: FX }> = ({ titles, phrases, fx }) => {
  const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("font"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    new FontFace("Fredoka", `url(${staticFile("fredoka700.woff2")})`, { weight: "700" }).load()
      .then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); setReady(true); continueRender(handle); });
  }, [handle]);
  useLayoutEffect(() => {
    const c = ref.current; if (!c || !ready) return;
    const ctx = c.getContext("2d")!; ctx.clearRect(0, 0, W, H);
    if (fx) efectosFondo(ctx, fx, t);
    const ti = titles.find(([a, b]) => t >= a && t < b); if (ti) { titulo(ctx, ti[2], f - Math.round(ti[0] * FPS), !!ti[3], pulso(fx, t)); if (fx) campanita(ctx, ti[2], t - ti[0]); }
    const ph = phrases.find(([a, b], i) => t >= a && t < Math.min(b + 0.35, phrases[i + 1]?.[0] ?? 1e9)); if (ph) subs(ctx, ph, t);
    if (fx) transicion(ctx, fx, t);
  }, [f, ready, t, titles, phrases, fx]);
  return (
    <AbsoluteFill>
      <EscenaConTransicion fx={fx} t={t} />
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

// transiciones nuevas (14 dic. 2026): la escena anterior es el último cuadro de base.mp4 antes del corte, congelado y roto, quemado, manchado, corrido u ondulado encima de la nueva
const EscenaConTransicion: React.FC<{ fx?: FX; t: number }> = ({ fx, t }) => {
  const ab = trAB(fx, t), vid = <OffthreadVideo src={staticFile("base.mp4")} muted />;
  if (!ab) return <AbsoluteFill>{vid}</AbsoluteFill>;
  const { tipo, u, frameA } = ab, e = u * u * (3 - 2 * u), A = (style: React.CSSProperties = {}) => <AbsoluteFill style={style}><Freeze frame={frameA}>{vid}</Freeze></AbsoluteFill>;
  if (tipo === "rasgado") { const pts = rasgadoPts(), mitad = (l: number) => { const m = rasgadoMov(l, u), bx = l < 0 ? -200 : W + 200, poly = [[bx, -40], ...pts, [bx, H + 40]].map(([x, y]) => `${(x / W) * 100}% ${(y / H) * 100}%`).join(",");
      return <AbsoluteFill key={l} style={{ transform: `translate(${(m.dx / W) * 100}%, ${(m.dy / H) * 100}%) rotate(${m.rot}rad)`, filter: "drop-shadow(0 0 20px rgba(0,0,0,0.45))" }}>{A({ clipPath: `polygon(${poly})` })}</AbsoluteFill>; };
    return <AbsoluteFill>{vid}{mitad(-1)}{mitad(1)}</AbsoluteFill>; }
  if (tipo === "quemado" || tipo === "tinta") { const m = `url(${mascaraAB(tipo, u)})`; return <AbsoluteFill>{vid}{A({ maskImage: m, WebkitMaskImage: m, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" })}</AbsoluteFill>; }
  if (tipo === "humo") return <AbsoluteFill>{vid}{u < 0.5 ? A() : null}</AbsoluteFill>;
  if (tipo === "barrido") { const off = -e * 100, bl = Math.sin(Math.PI * u) * 10; return <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateX(${off + 100}%)`, filter: `blur(${bl}px)` }}>{vid}</AbsoluteFill>{A({ transform: `translateX(${off}%)`, filter: `blur(${bl}px)` })}</AbsoluteFill>; }
  // onda
  const k = Math.sin(Math.PI * u), est: React.CSSProperties = { filter: "url(#ondaTr)", transform: "scale(1.12)" };
  return <AbsoluteFill>
    <svg width={0} height={0} style={{ position: "absolute" }}><filter id="ondaTr" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.001 0.006" numOctaves={1} seed={Math.floor(u * 6)} /><feDisplacementMap in="SourceGraphic" scale={k * 110} xChannelSelector="R" yChannelSelector="G" /></filter></svg>
    <AbsoluteFill style={est}>{vid}</AbsoluteFill>{A({ ...est, opacity: 1 - e })}</AbsoluteFill>;
};
