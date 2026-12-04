// Personajes con el diseño aprobado (dic. 2026). Solo para videos nuevos.
import { conSello, EPOCA, Outfit, SKINS } from "../bridge/toon";

/** Granjero: gorra negra (cambiar `cap` según la historia), chaleco abierto, camisa crema. */
export const GRANJERO: Outfit = conSello({ jacket: "#3f6fb5", camisa: "#f3e6cf", manga: "#f3e6cf", pants: "#38363f", boots: "#5a3b2a",
  hat: "cap", cap: "#3a3742", moustache: "#6b4a2b", build: "stout", skin: "#f5c9a0" });
export const GRANJERO_CORTA: Outfit = { ...GRANJERO, corta: true };
export const REY: Outfit = conSello({ ...EPOCA.rey, real: true, skin: SKINS[1] });
