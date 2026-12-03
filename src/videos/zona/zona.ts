// Zona segura "para todas las apps" (Facebook, Instagram, TikTok y YouTube), solo para videos nuevos:
// libre 288 px arriba (15 %), 672 abajo (35 %), 120 a la izquierda (11 %) y 192 a la derecha (18 %). Centro en x = 504.
import type { PerspectiveCamera } from "three";

export const ZONA = { top: 288, bottom: 672, left: 120, right: 192 };
export const CX = 504; // 36 px a la izquierda del centro
export const PIES = 1118; // los pies llegan hasta aquí (los subtítulos empiezan en ~1160)
export const CABEZA = 530; // las cabezas empiezan de aquí para abajo (debajo de un título de 2 líneas)

/** [k, dy]: k aleja la cámara (1 = igual) y dy sube la imagen en px. El mundo entero se mueve junto, así que los pies siguen en el piso. */
export type Encuadre = [number, number];

/** Encuadre de una toma a partir de dónde están, SIN encuadre, la cabeza (o sombrero) más alta y los pies más bajos (px en 1080x1920). */
export function encuadreDe(cabeza: number, pies: number): Encuadre {
  const k = Math.min(1, (PIES - CABEZA) / (pies - cabeza));
  return [+k.toFixed(3), Math.round(960 + (pies - 960) * k - PIES)];
}

/** Llamar en world.update justo después de poner fov y updateProjectionMatrix de la cámara. Sin encuadre deja la cámara normal. */
export function encuadrar(cam: PerspectiveCamera, e?: Encuadre) {
  if (e) { cam.zoom = e[0]; cam.setViewOffset(1080, 1920, 540 - CX, e[1], 1080, 1920); }
  else { cam.zoom = 1; cam.clearViewOffset(); }
  cam.updateProjectionMatrix();
}
