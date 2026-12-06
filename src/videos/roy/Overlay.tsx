import React from "react";
import { Textos, Titulo, Frase } from "../zona/Textos";
const TITLES: Titulo[] = [
  [0, 5.1, "Nunca cae dos veces", true], [5.1, 7.95, "A él le cayeron siete", true], [7.95, 11.5, "Roy Sullivan, guardabosques", true],
  [11.5, 17.8, "Rayo 1: 1942", true], [17.8, 22.65, "Rayo 2: la camioneta", true], [22.65, 24.8, "Rayo 3: el jardín", true],
  [24.8, 26.95, "Rayo 4: el pelo", true], [26.95, 33.15, "Rayo 5: la nube", true], [33.15, 35.3, "Agua a la cabeza", true],
  [35.3, 38.65, "Rayo 6: el bosque", true], [38.65, 43.75, "Rayo 7: 1977", true], [43.75, 49.4, "Y encima, un oso", true],
  [49.4, 53.7, "Récord Guinness", true], [53.7, 56.55, "¿Te pararías a su lado?", true], [56.55, 99, "Sígueme para más historias", true],
];
const PHRASES: Frase[] = [
  [0.02, 4.55, "seguro has oído que un rayo nunca cae dos veces en el mismo lugar"], [5.15, 7.6, "a este hombre le cayeron siete"],
  [7.98, 11.1, "era roy sullivan, guardabosques en virginia"], [11.54, 17.35, "en 1942, el primero le quemó la pierna y le hizo un hueco en el zapato"],
  [17.83, 22.1, "el segundo entró por la ventana de su camioneta y le quemó las cejas"], [22.7, 24.2, "otro le cayó en su jardín"],
  [24.83, 26.35, "otro le prendió el pelo"], [26.97, 29.7, "un día juró que una nube lo venía siguiendo"],
  [30.03, 32.93, "se bajó de la camioneta y, otra vez"], [33.18, 34.95, "se apagó la cabeza con agua"],
  [35.35, 38.4, "al sexto, la nube lo persiguió por el bosque"], [38.71, 43.4, "y en 1977, mientras pescaba, llegó el séptimo"],
  [43.79, 49.1, "con el pelo humeando, todavía espantó con una rama a un oso que quería sus truchas"],
  [49.43, 53.1, "sobrevivió a los siete y hoy tiene el récord guinness"], [53.73, 55.99, "¿tú te habrías parado a su lado en una tormenta?"],
  [56.61, 58.4, "sígueme para más historias"],
];
export const RoyTexto: React.FC = () => <Textos titles={TITLES} phrases={PHRASES} />;
