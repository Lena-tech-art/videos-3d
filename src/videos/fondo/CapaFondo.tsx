// Capas encima del 3D (debajo de títulos): rayos de sol en exteriores de día, luz de ventana en interiores
// (nunca rayos adentro) y textura de papel suave siempre. Imágenes en public/fondo/.
import React from "react";
import { Img, staticFile } from "remotion";
import { PROF_ON } from "./profundidad";

const full: React.CSSProperties = { position: "absolute", width: "100%", height: "100%" };
export const CapaFondo: React.FC<{ f: number; luz: string; interior?: boolean }> = ({ f, luz, interior = false }) => {
  if (!PROF_ON) return null;
  return (<>
    {!interior && luz === "day" && <Img src={staticFile("fondo/rayos.png")} style={{ ...full, mixBlendMode: "screen", opacity: 0.55 + 0.08 * Math.sin(f / 23) }} />}
    {interior && luz !== "night" && <Img src={staticFile("fondo/ventana.png")} style={{ ...full, mixBlendMode: "screen", opacity: luz === "golden" ? 0.5 : 0.4 }} />}
    <Img src={staticFile("fondo/papel.png")} style={{ ...full, mixBlendMode: "soft-light", opacity: 0.45 }} />
  </>);
};
