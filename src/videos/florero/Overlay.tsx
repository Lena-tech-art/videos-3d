import React from "react";
import { Textos, Titulo, Frase } from "../zona/Textos";
const TITLES: Titulo[] = [
  [0, 5.6, "Todo empezó por un florero", true], [5.6, 12.3, "Santafé, 1810", true], [12.3, 13.4, "¡Dijo que no!", true],
  [13.4, 18.35, "La plaza explotó", true], [18.35, 22.6, "Esa misma noche", true], [22.6, 25.45, "Todo era un plan", true],
  [25.45, 31.1, "El plan B: Caldas", true], [31.1, 33.25, "¿Tú se lo habrías prestado?", true], [33.25, 99, "Sígueme para más historias", true],
];
const PHRASES: Frase[] = [
  [0.02, 5.2, "ese festivo del 20 de julio que tú celebras empezó por un florero prestado"],
  [5.73, 11.8, "en 1810, en santafé, unos criollos se lo pidieron al comerciante español llorente"],
  [12.4, 13.15, "él dijo que no"], [13.52, 18.07, "ellos gritaron que los había insultado y la plaza de mercado explotó"],
  [18.44, 22.0, "esa noche, el virrey tuvo que aceptar un gobierno criollo"],
  [22.7, 25.13, "pero todo lo habían planeado la noche anterior"],
  [25.55, 30.39, "y si decía que sí, caldas pasaría a saludarlo y la pelea empezaba igual"],
  [31.19, 32.69, "¿tú le habrías prestado el florero?"], [33.36, 35.03, "sígueme para más historias"],
];
export const FloreroTexto: React.FC = () => <Textos titles={TITLES} phrases={PHRASES} />;
