/** sombreado extra (opción 1) sobre un personaje ya dibujado, en coordenadas de diseño 600x1000 */
export const BODY_SHADE = (x: CanvasRenderingContext2D) => {
  x.save(); x.globalCompositeOperation = "source-atop";
  x.save(); x.beginPath(); x.arc(300, 300, 136, 0, 7); x.clip();
  let gr = x.createRadialGradient(240, 220, 10, 290, 290, 175);
  gr.addColorStop(0, "rgba(255,255,255,0.32)"); gr.addColorStop(0.35, "rgba(255,255,255,0)"); gr.addColorStop(0.75, "rgba(60,30,70,0.10)"); gr.addColorStop(1, "rgba(60,30,70,0.42)");
  x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
  x.save(); x.beginPath(); x.rect(150, 425, 300, 330); x.clip();
  gr = x.createLinearGradient(170, 0, 430, 0);
  gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(0.35, "rgba(255,255,255,0)"); gr.addColorStop(0.7, "rgba(40,20,60,0.12)"); gr.addColorStop(1, "rgba(40,20,60,0.45)");
  x.fillStyle = gr; x.fillRect(0, 0, 600, 1000);
  gr = x.createRadialGradient(300, 430, 10, 300, 430, 150); gr.addColorStop(0, "rgba(40,20,60,0.38)"); gr.addColorStop(1, "rgba(40,20,60,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
  x.save(); x.beginPath(); x.rect(150, 755, 300, 245); x.clip();
  gr = x.createLinearGradient(220, 0, 380, 0); gr.addColorStop(0, "rgba(255,255,255,0.15)"); gr.addColorStop(1, "rgba(40,20,60,0.35)");
  x.fillStyle = gr; x.fillRect(0, 0, 600, 1000); x.restore();
  x.restore();
};
