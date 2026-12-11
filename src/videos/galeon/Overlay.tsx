import React from "react";
import { Textos, Titulo, Frase } from "../zona/Textos";
const TITLES: Titulo[] = [
  [0, 5.23, "El galeón San José", false], [5.23, 11.4, "1708", true], [11.4, 16.57, "¡Explotó la pólvora!", true],
  [16.57, 20.6, "Solo 11 se salvaron", true], [20.6, 23.73, "300 años buscándolo", true], [23.73, 28.63, "2015, a 600 metros", true],
  [28.63, 32.5, "España vs. Colombia", false], [32.5, 35.3, "¿De quién es el tesoro?", false], [35.3, 99, "Sígueme para más historias", false],
];
const PHRASES: Frase[] = [
  [0.02, 4.93, "si fuiste a cartagena, pasaste cerca de un tesoro de miles de millones"],
  [5.31, 11.26, "era un galeón lleno de oro, plata y esmeraldas, y de pronto lo atacaron barcos ingleses"],
  [11.46, 16.17, "en plena batalla, su pólvora explotó y el barco se fue al fondo"],
  [16.64, 20.09, "de unas 600 personas, solo 11 se salvaron"],
  [20.68, 23.44, "durante 300 años lo buscaron sin suerte"],
  [23.81, 28.33, "hasta que un robot de la armada de colombia lo halló a 600 metros de profundidad"],
  [28.72, 32.02, "y hoy españa y colombia todavía discuten de quién es"],
  [32.57, 34.98, "¿para ti, de quién debería ser ese tesoro?"],
  [35.36, 37.25, "sígueme para más historias"],
];
export const GaleonTexto: React.FC = () => <Textos titles={TITLES} phrases={PHRASES} />;
