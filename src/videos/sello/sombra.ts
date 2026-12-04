// Sombreado mejorado para el diseño nuevo: sigue la silueta de cada personaje (sin rectángulos ni cortes).
export const SOMBRA = (x: CanvasRenderingContext2D) => {
  const c = x.canvas, W = c.width, H = c.height, m = x.getTransform(), u = Math.hypot(m.a, m.b);
  const mk = () => { const t = document.createElement("canvas"); t.width = W; t.height = H; return t; };
  const sil = mk(); sil.getContext("2d")!.drawImage(c, 0, 0);
  // borde interior: silueta menos la misma silueta corrida (dx, dy), difuminado
  const borde = (dx: number, dy: number, blur: number, color: string) => {
    const t = mk(), g = t.getContext("2d")!;
    g.drawImage(sil, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-out"; g.filter = `blur(${blur * u}px)`; g.drawImage(sil, dx * u, dy * u);
    return t;
  };
  const sh = borde(-24, -14, 9, "#241238"), hl = borde(18, 14, 7, "#fff6df");
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop";
  x.globalAlpha = 0.4; x.drawImage(sh, 0, 0);
  x.globalAlpha = 0.15; x.drawImage(hl, 0, 0);
  x.globalAlpha = 1; x.setTransform(m);
  // sombra de la cabeza sobre el pecho, redonda y que se desvanece
  x.translate(300, 440); x.scale(1, 0.38);
  const r = x.createRadialGradient(0, 0, 0, 0, 0, 105);
  r.addColorStop(0, "rgba(36,18,56,0.2)"); r.addColorStop(0.6, "rgba(36,18,56,0.1)"); r.addColorStop(1, "rgba(36,18,56,0)");
  x.fillStyle = r; x.fillRect(-110, -110, 220, 220);
  x.restore();
};
