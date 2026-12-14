// Efectos visuales de los videos 3D nuevos (los mismos del 2D, 11 dic. 2026). Se dibujan encima de base.mp4 en la capa de textos.
// Todo en segundos y en píxeles de la pantalla 1080x1920. Va en src/videos/<video>/efectos.json (el sonido lo lee audio/efectos.py).
export type FX = {
  cortes?: (number | [number, string])[]; // cambios de escena: transición iris, rasgado, cortina, quemado, destello, humo, pagina, barrido, tinta u onda (turnándose) o la que se pida
  golpes?: number[]; // destello + líneas de velocidad + el título da un saltito
  marcas?: [number, number, number, string][]; // [t, x, y, "!" | "?" | "enojo" | "estrellas" | "sudor"] sobre la cabeza de un personaje
  lugar?: [number, number, string][]; // [desde, hasta, "brasas" | "velas" | "salpicones" | "hojas"]
  humo?: [number, number, number, number][]; // [desde, hasta, x, y] humito que sube (pipa, chimenea, vela apagada)
  polvo?: [number, number, number][]; // [t, x, y] polvito (alguien se sienta o cae algo)
  destellos?: [number, number, number][]; // [t, x, y] estrellitas doradas (tesoro, aplausos, algo que brilla)
  sonidos?: [number, string, number?][]; // solo sonido (redoble, tun, tictacRapido, aplausos, ding...)
};
const W = 1080, H = 1920, INK = "#1E1E24", TR = ["iris", "rasgado", "cortina", "quemado", "destello", "humo", "pagina", "barrido", "tinta", "onda"];
export const TR_AB = ["rasgado", "quemado", "humo", "barrido", "tinta", "onda"], NTR = 16; // transiciones nuevas (14 dic. 2026): mezclan el último cuadro de la escena anterior (A, de base.mp4) con la nueva
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const estrella = (ctx: CanvasRenderingContext2D, x: number, y: number, k: number, rot: number, col: string, puntas = 4, borde = 0) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
  for (let j = 0; j < puntas * 2; j++) { const r = j % 2 ? k * 0.38 : k, a = (j * Math.PI) / puntas - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fill(); if (borde) { ctx.strokeStyle = INK; ctx.lineWidth = borde; ctx.stroke(); } ctx.restore();
};
/** cuánto crece el título en un golpe (0..0,14) */
export const pulso = (fx: FX | undefined, t: number) => {
  let k = 0; for (const t0 of fx?.golpes ?? []) { const d = t - t0; if (d >= 0 && d < 0.3) k = Math.max(k, Math.sin((Math.PI * d) / 0.3) * 0.14); } return k;
};
/** efectos de lugar, marcas y golpes (van debajo de títulos y subtítulos) */
export function efectosFondo(ctx: CanvasRenderingContext2D, fx: FX, t: number) {
  for (const [a, b, tipo] of fx.lugar ?? []) {
    if (t < a || t >= b) continue; const lt = t - a;
    if (tipo === "brasas") for (let i = 0; i < 34; i++) { const v = 0.25 + rnd(i) * 0.35, u = (t * v + rnd(i + 70)) % 1, x = rnd(i + 80) * W + Math.sin(t * 2 + i) * 30, y = H * 0.95 - u * H * 0.9; ctx.fillStyle = `rgba(255,${150 + Math.floor(rnd(i + 95) * 80)},60,${0.85 * Math.sin(Math.PI * u)})`; ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i + 90) * 5, 0, 7); ctx.fill(); }
    if (tipo === "velas") for (let i = 0; i < 14; i++) { const v = 0.05 + rnd(i + 300) * 0.08, u = (t * v + rnd(i + 310)) % 1, x = rnd(i + 320) * W + Math.sin(t * 0.8 + i) * 25, y = H * 0.75 - u * H * 0.6; ctx.fillStyle = `rgba(255,214,120,${0.5 * Math.sin(Math.PI * u)})`; ctx.beginPath(); ctx.arc(x, y, 2.5 + rnd(i + 330) * 2.5, 0, 7); ctx.fill(); }
    if (tipo === "salpicones") for (let k = 0; k < 20; k++) { const d = lt - (k * 1.3 + 0.5); if (d < 0 || d > 0.7) continue; const x0 = 180 + rnd(k + 400) * 700, y0 = 1250 + rnd(k + 410) * 150;
      for (let i = 0; i < 12; i++) { const x = x0 + (rnd(k * 10 + i + 420) - 0.5) * 320 * d, y = y0 + (-420 - rnd(k * 10 + i + 430) * 300) * d + 1100 * d * d; ctx.fillStyle = `rgba(240,250,255,${0.95 * (1 - d / 0.7)})`; ctx.strokeStyle = `rgba(60,120,170,${0.6 * (1 - d / 0.7)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 9 + rnd(i + 440) * 8, 0, 7); ctx.fill(); ctx.stroke(); } }
    if (tipo === "hojas") for (let i = 0; i < 3; i++) { const u = (lt * 0.22 + i * 0.33) % 1, x = W * 1.1 - u * W * 1.3, y = 560 + i * 200 + Math.sin(t * 2 + i) * 50; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5 + i); ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.cos(t * 3 + i))); ctx.fillStyle = "#FBF7EE"; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-40, -52, 80, 104); ctx.strokeRect(-40, -52, 80, 104); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 3; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(-28, -34 + j * 16); ctx.lineTo(28, -34 + j * 16); ctx.stroke(); } ctx.restore(); }
  }
  for (const [a, b, x, y] of fx.humo ?? []) { if (t < a || t >= b) continue; for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1; ctx.fillStyle = `rgba(235,235,235,${0.5 * (1 - u)})`; ctx.beginPath(); ctx.arc(x + Math.sin(t * 1.7 + i * 2) * 12 + u * 22, y - u * 120, 8 + u * 22, 0, 7); ctx.fill(); } }
  for (const [t0, x, y] of fx.polvo ?? []) { const d = t - t0; if (d < 0 || d > 0.7) continue; const a = 1 - d / 0.7; for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(225,212,190,${0.6 * a})`; ctx.beginPath(); ctx.arc(x + (i - 2.5) * (30 + d * 90), y - d * 40, 14 + d * 50, 0, 7); ctx.fill(); } }
  for (const [t0, x, y] of fx.destellos ?? []) { const d = t - t0; if (d < 0 || d > 1.6) continue; for (let i = 0; i < 18; i++) { const an = rnd(i + 100) * Math.PI * 2, r = 60 + d * (220 + rnd(i + 110) * 200); estrella(ctx, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, (1 - d / 1.6) * (10 + rnd(i + 120) * 12), d * 4 + i, i % 3 ? "#FFD93D" : "#FFFFFF"); } }
  for (const [t0, x, y, tipo] of fx.marcas ?? []) {
    const d = t - t0; if (d < 0 || d > 2.6) continue; const a = d > 2.3 ? 1 - (d - 2.3) / 0.3 : 1, pop = d < 0.18 ? Math.sin(((d / 0.18) * Math.PI) / 2) * 1.25 : 1 + Math.max(0, 0.3 - d) * 0.8;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + Math.sin(t * 5) * 4); ctx.scale(pop, pop); ctx.lineJoin = "round";
    if (tipo === "!" || tipo === "?" || tipo === "sudor") { const s = tipo === "?" ? "?" : "!"; ctx.font = "700 110px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.rotate(0.12); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText(s, 0, 0); ctx.fillStyle = s === "!" ? "#FF6B6B" : "#FFD93D"; ctx.fillText(s, 0, 0);
      if (tipo === "sudor") { ctx.fillStyle = "#7EC8F5"; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, 10); ctx.quadraticCurveTo(-86, 40, -70, 50); ctx.quadraticCurveTo(-54, 40, -70, 10); ctx.fill(); ctx.stroke(); } }
    else if (tipo === "enojo") { ctx.strokeStyle = "#E63946"; ctx.lineWidth = 11; ctx.lineCap = "round"; for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 2 + Math.PI / 4); ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(22, -4, 10, 6); ctx.stroke(); ctx.restore(); } }
    else for (let i = 0; i < 3; i++) { const an = t * 2 + i * 2.1; estrella(ctx, Math.cos(an) * 60, Math.sin(an) * 26 - 10, 14 + 6 * Math.sin(t * 6 + i), 0, "#FFD93D", 5, 4); }
    ctx.restore();
  }
  for (const t0 of fx.golpes ?? []) { const d = t - t0; if (d < 0 || d > 0.45) continue; const a = 1 - d / 0.45;
    ctx.fillStyle = `rgba(255,255,255,${0.32 * Math.max(0, 1 - d / 0.14)})`; ctx.fillRect(0, 0, W, H); ctx.lineCap = "round";
    for (let i = 0; i < 26; i++) { const an = (i / 26) * Math.PI * 2 + rnd(i) * 0.2, r0 = 330 + rnd(i + 9) * 120 + d * 900, r1 = r0 + 120 + rnd(i + 3) * 160; ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`; ctx.lineWidth = 5 + rnd(i + 5) * 6; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r0, 960 + Math.sin(an) * r0); ctx.lineTo(W / 2 + Math.cos(an) * r1, 960 + Math.sin(an) * r1); ctx.stroke(); } }
}
/** estrellitas junto a un título que trae un año */
export function campanita(ctx: CanvasRenderingContext2D, texto: string, lt: number) {
  if (!/\b1[0-9]{3}\b/.test(texto)) return; const d = lt - 0.15; if (d < 0 || d > 0.9) return;
  for (let i = 0; i < 7; i++) estrella(ctx, 180 + rnd(i + 200) * 640, 268 + rnd(i + 210) * 150, (1 - d / 0.9) * (9 + rnd(i + 220) * 9) * Math.min(1, d * 8), d * 3, "#FFE27A");
}
/** transición al empezar una escena (va encima de todo, 10 cuadros) */
export function transicion(ctx: CanvasRenderingContext2D, fx: FX, t: number) {
  (fx.cortes ?? []).forEach((c, i) => {
    const [t0, tr] = Array.isArray(c) ? c : [c, TR[(i + 1) % TR.length]]; const lf = (t - t0) * 30; if (lf < 0 || tr === "ninguna") return;
    if (TR_AB.includes(tr)) { if (lf < NTR) trCanvas(ctx, tr, lf / NTR); return; } if (lf >= 10) return;
    const u = lf / 10, e = u * u * (3 - 2 * u); ctx.save();
    if (tr === "iris") { const r = Math.max(1, e * 1250); ctx.fillStyle = INK; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * 0.52, r, 0, 7, true); ctx.fill("evenodd"); ctx.strokeStyle = "#FFD93D"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H * 0.52, r, 0, 7); ctx.stroke(); }
    else if (tr === "cortina") { const x = e * (W + 300) - 150; ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(x - 260, H); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#FF8C42"; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 260, H); ctx.stroke(); }
    else if (tr === "destello") { ctx.fillStyle = `rgba(255,250,235,${1 - e})`; ctx.fillRect(0, 0, W, H); }
    else if (tr === "pagina") { ctx.translate(-e * W * 1.15, 0); ctx.rotate(-e * 0.12); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 40; ctx.fillStyle = "#F2E8D2"; ctx.fillRect(0, -40, W, H + 80); ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(120,100,70,0.25)"; ctx.lineWidth = 3; for (let y = 120; y < H; y += 70) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(W - 90, y); ctx.stroke(); } }
    ctx.restore();
  });
}

// ---- transiciones nuevas: lo que va en la capa de dibujo (bordes, brasas, tinta, humo); la escena anterior la pone Textos.tsx
const ez = (u: number) => u * u * (3 - 2 * u);
/** transición nueva activa en t: tipo, avance 0..1 y cuadro de base.mp4 de la escena anterior */
export function trAB(fx: FX | undefined, t: number): { tipo: string; u: number; frameA: number } | null {
  let r: { tipo: string; u: number; frameA: number } | null = null;
  (fx?.cortes ?? []).forEach((c, i) => { const [t0, tr] = Array.isArray(c) ? c : [c, TR[(i + 1) % TR.length]]; const lf = (t - t0) * 30;
    if (lf >= 0 && lf < NTR && TR_AB.includes(tr)) r = { tipo: tr, u: lf / NTR, frameA: Math.max(0, Math.round(t0 * 30) - 1) }; });
  return r;
}
export const rasgadoPts = () => { const p: [number, number][] = []; for (let y = -40, k = 0; y <= H + 40; y += 60, k++) p.push([W / 2 + (rnd(k) - 0.5) * 90, y]); return p; };
/** movimiento de cada mitad del papel rasgado (lado -1 izquierda, 1 derecha) */
export const rasgadoMov = (l: number, u: number) => { const e = ez(u); return { dx: l * e * W * 0.75, dy: e * e * 140, rot: l * e * 0.12 }; };
let RUIDO: Float32Array | null = null; const NW = 270, NH = 480;
function ruido() { if (RUIDO) return RUIDO; const r = new Float32Array(NW * NH), g = (x: number, y: number) => rnd(x * 57 + y * 131), lp = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { let v = 0, a = 1, s = 0; for (let o = 0; o < 4; o++) { const f = 8 * (1 << o), fx = (x / NW) * f, fy = (y / NH) * f * 1.78, ix = Math.floor(fx), iy = Math.floor(fy), tx = ez(fx - ix), ty = ez(fy - iy);
    v += a * lp(lp(g(ix + o * 91, iy), g(ix + 1 + o * 91, iy), tx), lp(g(ix + o * 91, iy + 1), g(ix + 1 + o * 91, iy + 1), tx), ty); s += a; a *= 0.5; } r[y * NW + x] = v / s; }
  return (RUIDO = r); }
const quemaQ = (k: number, u: number) => { const x = k % NW, y = Math.floor(k / NW); return ruido()[k] * 0.6 + Math.hypot(x / NW - 0.5, (y / NH - 0.5) * 1.2) * 0.75 - (u * 1.3 - 0.12); };
const TINTA: [number, number, number][] = [[W * 0.3, H * 0.35, 0], [W * 0.75, H * 0.55, 0.12], [W * 0.4, H * 0.8, 0.22], [W * 0.8, H * 0.18, 0.3]];
const tintaR = (c: [number, number, number], u: number) => Math.max(0, (u - c[2]) / (1 - c[2])) ** 1.3 * 1900;
const forma = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, s: number) => { ctx.moveTo(cx + r, cy); for (let a = 0; a <= 64; a++) { const t = (a / 64) * Math.PI * 2, w = 1 + 0.18 * Math.sin(t * 5 + s) + 0.1 * Math.sin(t * 11 + s * 2) + 0.06 * Math.sin(t * 19 + s * 3); ctx.lineTo(cx + Math.cos(t) * r * w, cy + Math.sin(t) * r * w); } };
/** máscara (blanco = se sigue viendo la escena anterior) para quemado y tinta, como imagen */
export function mascaraAB(tipo: string, u: number): string {
  const c = document.createElement("canvas");
  if (tipo === "quemado") { const m = document.createElement("canvas"); m.width = NW; m.height = NH; const mx = m.getContext("2d")!, im = mx.createImageData(NW, NH);
    for (let k = 0; k < NW * NH; k++) { const j = k * 4; im.data[j] = im.data[j + 1] = im.data[j + 2] = 255; im.data[j + 3] = quemaQ(k, u) >= 0.06 ? 255 : 0; } mx.putImageData(im, 0, 0);
    c.width = 540; c.height = 960; const x = c.getContext("2d")!; x.filter = "blur(2px)"; x.drawImage(m, 0, 0, 540, 960); return c.toDataURL(); }
  c.width = 540; c.height = 960; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, 540, 960); x.scale(0.5, 0.5); x.globalCompositeOperation = "destination-out";
  x.beginPath(); TINTA.forEach((t, k) => { const r = tintaR(t, u); if (r > 0) forma(x, t[0], t[1], r, k * 2); }); x.fill(); return c.toDataURL();
}
function trCanvas(ctx: CanvasRenderingContext2D, tr: string, u: number) {
  ctx.save();
  if (tr === "rasgado") { const pts = rasgadoPts(); for (const l of [-1, 1]) { const m = rasgadoMov(l, u); ctx.save(); ctx.translate(W / 2, H / 2); ctx.translate(m.dx, m.dy); ctx.rotate(m.rot); ctx.translate(-W / 2, -H / 2);
      ctx.strokeStyle = "#F4EBD8"; ctx.lineWidth = 18; ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0] + (rnd(k + 9) - 0.5) * 14, p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); } }
  else if (tr === "quemado") { const b = document.createElement("canvas"); b.width = NW; b.height = NH; const bx = b.getContext("2d")!, im = bx.createImageData(NW, NH);
    for (let k = 0; k < NW * NH; k++) { const q = quemaQ(k, u), j = k * 4; if (q >= 0 && q < 0.06) { if (q < 0.025) { im.data[j] = 255; im.data[j + 1] = 150 + q * 3000; im.data[j + 2] = 30; } else { im.data[j] = 45; im.data[j + 1] = 25; im.data[j + 2] = 12; } im.data[j + 3] = 255; } }
    bx.putImageData(im, 0, 0); ctx.filter = "blur(3px)"; ctx.drawImage(b, 0, 0, W, H); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6 * Math.sin(Math.PI * u); ctx.filter = "blur(24px)"; ctx.drawImage(b, 0, 0, W, H); }
  else if (tr === "tinta") { const t = document.createElement("canvas"); t.width = W; t.height = H; const x = t.getContext("2d")!;
    x.beginPath(); TINTA.forEach((c, k) => { const r = tintaR(c, u); if (r > 0) forma(x, c[0], c[1], r * 1.08 + 55, k * 2); }); x.fillStyle = INK; x.fill();
    x.globalCompositeOperation = "destination-out"; x.beginPath(); TINTA.forEach((c, k) => { const r = tintaR(c, u); if (r > 0) forma(x, c[0], c[1], r, k * 2); }); x.fill(); ctx.drawImage(t, 0, 0);
    for (let k = 0; k < 14; k++) { const c = TINTA[k % 4], r = tintaR(c, u); if (r <= 0) continue; const a = rnd(k) * 6.28, d = r * 1.15 + 40 + rnd(k + 5) * 120; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, 10 + rnd(k + 8) * 22, 0, 7); ctx.fill(); } }
  else if (tr === "humo") { const k = Math.sin(Math.PI * u);
    for (let n = 0; n < 46; n++) { const r = (180 + rnd(n + 90) * 260) * (0.4 + k), x = rnd(n) * W + (rnd(n + 7) - 0.5) * 300 * u, y = H * 0.15 + rnd(n + 50) * H * 0.8 - 200 * u, c = (200 + rnd(n + 3) * 40) | 0, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${c},${c},${c + 8},${0.95 * k})`); g.addColorStop(1, `rgba(${c},${c},${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  ctx.restore();
}
