import React from "react";
import { Textos, Titulo, Frase } from "../zona/Textos";
const TITLES: Titulo[] = [
  [0, 5.57, "La cascada más alta del mundo", true], [5.57, 13.25, "Venezuela, 1933", true], [13.25, 20.25, "Auyantepui, 1937", true],
  [20.25, 25.63, "¡Atascados en el barro!", true], [25.63, 29.71, "11 días caminando", true], [29.71, 35.64, "El Salto Ángel", true],
  [35.64, 37.88, "¿Te habrías montado?", true], [37.88, 99, "Sígueme para más historias", true],
];
const PHRASES: Frase[] = [
  [0.02, 5.15, "¿sabías que la cascada más alta del mundo tiene el apellido de un piloto que buscaba oro?"],
  [5.6, 12.85, "jimmie angel volaba sobre venezuela en 1933 cuando la vio caer desde una montaña gigante"],
  [13.28, 19.95, "en 1937 volvió y aterrizó arriba del auyantepui, con su esposa y dos acompañantes"],
  [20.28, 25.25, "pero las ruedas se hundieron en el barro y la avioneta quedó clavada de nariz"],
  [25.66, 29.29, "tuvieron que bajar caminando por la selva durante once días"],
  [29.74, 35.18, "el oro nunca lo encontró, pero la cascada se quedó con su apellido: el salto ángel"],
  [35.67, 37.43, "¿tú te habrías montado en esa avioneta?"], [37.9, 39.65, "sígueme para más historias"],
];
export const AngelTexto: React.FC = () => <Textos titles={TITLES} phrases={PHRASES} />;
