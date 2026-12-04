import React from "react";
import { Textos, Titulo, Frase } from "../zona/Textos";
const TITLES: Titulo[] = [
  [0, 4.55, "Esa sonrisa que conoces", true], [4.55, 10.1, "Museo del Louvre, 1911", true], [10.1, 15.6, "Vincenzo Peruggia", true],
  [15.6, 18.98, "Una noche en un armario", true], [18.98, 23.4, "Descolgó el cuadro", true], [23.4, 27.27, "Y salió caminando", true],
  [27.27, 31.68, "Nadie se alarmó", true], [31.68, 36.04, "Noticia en el mundo entero", true], [36.04, 39.63, "Fila para ver un hueco", true],
  [39.63, 46.2, "Más de dos años después", true], [46.2, 50.25, "Volvió hecha una estrella", true], [50.25, 52.95, "Tú harías la fila?", true],
  [52.95, 99, "Sígueme para más historias", true],
];
const PHRASES: Frase[] = [
  [0.05, 4.3, "esa sonrisa que has visto mil veces no siempre fue tan famosa"], [4.55, 9.9, "en 1911, la mona lisa colgaba en el museo del louvre, en parís"],
  [10.1, 15.3, "vincenzo peruggia, un italiano que había trabajado allí, conocía bien el lugar"], [15.6, 18.73, "cuentan que pasó la noche escondido en un armario"],
  [18.98, 23.25, "por la mañana, con el museo cerrado y vestido de empleado, descolgó el cuadro,"], [23.45, 26.96, "lo envolvió en su bata y se fue caminando"],
  [27.27, 31.4, "al principio nadie se alarmó: creyeron que lo estaban fotografiando"], [31.68, 35.6, "cuando entendieron la verdad, fue noticia en el mundo entero"],
  [36.1, 39.29, "la gente hacía fila para mirar el hueco vacío en la pared"], [39.63, 44.84, "más de dos años después, peruggia quiso entregarlo en florencia a cambio de dinero,"],
  [45.1, 45.99, "y lo atraparon"], [46.2, 49.67, "la mona lisa volvió a parís convertida en estrella"],
  [50.25, 52.49, "tú harías fila para ver una pared vacía?"], [52.95, 54.9, "sígueme para más historias"],
];
export const MonaTexto: React.FC = () => <Textos titles={TITLES} phrases={PHRASES} />;
