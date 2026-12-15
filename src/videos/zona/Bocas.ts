// Boca que habla (14 dic. 2026): BOCAS = [[segundo, forma], ...] sacado con bocas_texto.py del repo videos-2d.
// En world.ts, al dibujar al personaje que habla: (globalThis as any).BOCA_HABLA = bocaEn(BOCAS, t); bodyFront(...); (globalThis as any).BOCA_HABLA = null;
// y poner la forma en la "key" del personaje para que el dibujo no se quede guardado con la boca vieja.
export type Bocas = [number, string][];
export const bocaEn = (L: Bocas, t: number) => { let v = "X"; for (const [a, f] of L) { if (a <= t) v = f; else break; } return v; };
