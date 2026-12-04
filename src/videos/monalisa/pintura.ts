// La Mona Lisa pintada a mano en canvas (obra de dominio público), versión de dibujo animado.
export const PW = 600, PH = 880;
export const pintar = (g: CanvasRenderingContext2D) => {
  const E = (x: number, y: number, a: number, b: number, c: string, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const P = (d: string, c: string) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const L = (d: string, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(new Path2D(d)); };
  const sky = g.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, "#8fa596"); sky.addColorStop(1, "#c7b98a"); g.fillStyle = sky; g.fillRect(0, 0, PW, PH); g.filter = "brightness(1.08)";
  P("M0 300 Q70 210 130 290 Q180 240 240 330 L240 600 L0 600Z", "#6f8073");
  P("M380 280 Q440 180 500 260 Q550 220 600 270 L600 600 L380 600Z", "#71847a");
  P("M0 390 Q120 350 260 430 L260 880 L0 880Z", "#7d6a43"); P("M340 410 Q480 340 600 380 L600 880 L340 880Z", "#6e6141");
  L("M30 560 Q130 500 90 460 Q60 430 150 410", "#c9a865", 16); L("M600 470 Q500 470 520 430 Q540 400 450 390", "#8fa39a", 14);
  // pelo y velo
  P("M300 110 C175 110 165 240 170 340 C175 430 130 480 150 540 L450 540 C470 480 425 430 430 340 C435 240 425 110 300 110Z", "#3a2616");
  // vestido
  P("M90 880 C95 640 150 520 245 480 L355 480 C455 520 520 640 530 880Z", "#2b2418");
  P("M110 760 C150 650 230 700 330 750 L430 780 L420 860 L130 860Z", "#7a5a2c");
  // cuello y pecho
  P("M258 380 L342 380 L350 470 Q385 495 392 520 Q300 590 208 520 Q215 495 250 470Z", "#dcb377");
  L("M205 522 Q300 596 395 522", "#8a6a30", 9);
  // cara
  P("M300 150 C225 150 212 220 216 275 C220 345 260 415 303 418 C348 415 384 345 388 275 C392 220 375 150 300 150Z", "#e8c288");
  const sh = g.createLinearGradient(215, 0, 390, 0); sh.addColorStop(0, "rgba(120,70,30,0.0)"); sh.addColorStop(1, "rgba(120,70,30,0.35)");
  g.fillStyle = sh; g.beginPath(); g.ellipse(302, 285, 82, 128, 0, 0, 7); g.fill();
  L("M214 270 C215 180 250 150 300 148 C355 150 388 180 390 270", "#3a2616", 20);
  L("M224 190 Q300 165 380 190", "rgba(70,45,20,0.55)", 3);
  // ojos
  for (const x of [265, 338]) { E(x, 259, 20, 9.5, "#f1dfbd"); E(x + 4, 259, 8.5, 8.5, "#4a2c14"); E(x + 6, 256, 2.5, 2.5, "#fff6e0"); L(`M${x - 22} 257 Q${x} 243 ${x + 22} 256`, "#4a2c18", 5); L(`M${x - 17} 270 Q${x} 275 ${x + 17} 269`, "rgba(110,70,35,0.6)", 2.5); L(`M${x - 26} 237 Q${x} 224 ${x + 24} 235`, "rgba(130,90,45,0.35)", 5); }
  L("M305 262 Q297 305 292 322 Q300 331 316 326", "#a9743f", 4.5);
  // sonrisa
  L("M262 357 Q272 366 286 364 Q300 360 314 364 Q330 366 345 350", "#8c4a30", 7);
  L("M276 371 Q302 384 328 369", "#bd7a55", 7); L("M342 346 Q350 350 352 357", "#a8693f", 3.5);
  E(245, 322, 20, 14, "rgba(200,100,60,0.18)"); E(360, 318, 20, 14, "rgba(200,100,60,0.18)");
  // mechones
  L("M222 230 Q190 330 215 390 Q180 450 195 500", "#4c321c", 16); L("M383 230 Q415 330 388 390 Q425 450 408 500", "#4c321c", 16);
  // brazos y manos
  P("M110 880 C120 740 170 720 240 760 L330 800 L300 850Z", "#8a6630"); P("M520 880 C500 730 440 700 380 740 L300 790 L340 850Z", "#7c5a28");
  E(285, 795, 75, 30, "#e0b678", 0.22); E(340, 775, 70, 27, "#e8c288", -0.35);
  for (let i = 0; i < 3; i++) L(`M${250 + i * 8} ${800 + i * 11} l60 12`, "#a9743f", 3);
  // barniz viejo y viñeta
  const v = g.createRadialGradient(300, 300, 160, 300, 440, 600); v.addColorStop(0, "rgba(120,90,20,0.08)"); v.addColorStop(1, "rgba(30,20,0,0.35)"); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
};
let cache: HTMLCanvasElement | null = null;
export const lienzo = () => { if (!cache) { cache = document.createElement("canvas"); cache.width = PW; cache.height = PH; pintar(cache.getContext("2d")!); } return cache; };
